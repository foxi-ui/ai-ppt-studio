// AI 接口配置弹框 —— 快捷配置流：选服务商（自动填全部字段）→ 粘贴 Key → 回车即保存并启用
// 支持保存多个配置、切换启用、连接测试、一键粘贴 Key；没有的服务商用「自定义接口」手动改
import { useEffect, useRef, useState } from 'react'
import { PROVIDERS, getProvider } from '../lib/providers.js'
import { makeConfig, maskKey } from '../lib/settings.js'

export default function SettingsModal({ settings, onChange, onClose, onTest, testState, testBusy, presetProvider }) {
  const [configs, setConfigs] = useState(() => settings.configs.map((c) => ({ ...c })))
  const [activeId, setActiveId] = useState(settings.activeId)
  const [advanced, setAdvanced] = useState(false)
  const [flash, setFlash] = useState('')
  const keyRef = useRef(null)

  // 初始编辑目标：优先 presetProvider 对应的配置；其次当前启用配置
  const [editingId, setEditingId] = useState(() => {
    if (presetProvider) {
      const hit = settings.configs.find((c) => c.provider === presetProvider)
      if (hit) return hit.id
    }
    return settings.configs.some((c) => c.id === settings.activeId)
      ? settings.activeId
      : settings.configs[0]?.id
  })

  const editing = configs.find((c) => c.id === editingId) || configs[0]
  const provider = getProvider(editing?.provider)

  useEffect(() => {
    // 打开时若已带 Key 则聚焦备注，否则聚焦 Key（快捷路径：直接粘贴回车）
    keyRef.current?.focus()
  }, [editingId, presetProvider])

  const patchConfig = (id, patch) =>
    setConfigs((list) => list.map((c) => (c.id === id ? { ...c, ...patch } : c)))

  // 选择服务商：已有该服务商配置则直接编辑，否则新建草稿并自动填好一切
  const applyProvider = (pid) => {
    const p = getProvider(pid)
    const existing = configs.find((c) => c.provider === pid)
    if (existing) {
      setEditingId(existing.id)
      return
    }
    const cfg = makeConfig({
      name: p.name,
      provider: pid,
      apiBase: pid === 'custom' ? '' : p.base,
      model: pid === 'custom' ? '' : p.defaultModel,
    })
    setConfigs((list) => [...list, cfg])
    setEditingId(cfg.id)
  }

  const newConfig = () => {
    const cfg = makeConfig()
    setConfigs((list) => [...list, cfg])
    setEditingId(cfg.id)
  }

  const deleteConfig = (id) => {
    setConfigs((list) => {
      const rest = list.filter((c) => c.id !== id)
      if (!rest.length) {
        const fresh = makeConfig({ name: '默认配置', provider: 'custom' })
        setEditingId(fresh.id)
        setActiveId(fresh.id)
        return [fresh]
      }
      if (id === activeId) setActiveId(rest[0].id)
      if (id === editingId) setEditingId(rest[0].id)
      return rest
    })
  }

  // 保存并启用：编辑中的配置设为当前使用，立即提交并关闭
  const save = () => {
    if (!editing) return
    const target = editing.id
    onChange({ activeId: target, configs })
    setFlash('')
    onClose()
  }

  // 快速启用已有配置（不关闭弹框）
  const quickActivate = (id) => {
    setActiveId(id)
    onChange({ activeId: id, configs })
    setFlash(`已切换到「${configs.find((c) => c.id === id)?.name || ''}」`)
    setTimeout(() => setFlash(''), 1800)
  }

  const pasteKey = async () => {
    if (!editing) return
    try {
      const t = await navigator.clipboard.readText()
      if (t) patchConfig(editing.id, { apiKey: t.trim() })
    } catch {
      setFlash('浏览器未授权读取剪贴板，请手动粘贴')
      setTimeout(() => setFlash(''), 1800)
    }
  }

  const hasAnyKey = configs.some((c) => c.apiKey)

  return (
    <div className="modal-mask" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <header className="modal-head">
          <div>
            <h3>🤖 AI 接口配置</h3>
            <p className="modal-sub">最快 10 秒：选服务商 → 粘贴 Key → 回车保存</p>
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </header>

        <div className="modal-body">
          <div className="cfg-quick">
            <div className="cfg-section-label">① 选择服务商（接口地址与模型自动填好）</div>
            <div className="provider-grid">
              {PROVIDERS.map((p) => (
                <button
                  key={p.id}
                  className={`provider-pill ${editing?.provider === p.id ? 'is-active' : ''}`}
                  onClick={() => applyProvider(p.id)}
                  title={p.note}
                >
                  {p.name}
                </button>
              ))}
            </div>

            {editing && (
              <div className="cfg-quick-form">
                <div className="cfg-quick-row">
                  <label className="field">
                    <span className="field-label">备注名称（默认已填好）</span>
                    <input
                      value={editing.name}
                      onChange={(e) => patchConfig(editing.id, { name: e.target.value })}
                      placeholder="例如：DeepSeek 主账号"
                    />
                  </label>
                  <label className="field cfg-key-field">
                    <span className="field-label">API Key（粘贴后按回车即保存并启用）</span>
                    <div className="key-input-row">
                      <input
                        ref={keyRef}
                        type="password"
                        value={editing.apiKey}
                        onChange={(e) => patchConfig(editing.id, { apiKey: e.target.value.trim() })}
                        onKeyDown={(e) => e.key === 'Enter' && save()}
                        placeholder={editing.apiKey ? `已填写：${maskKey(editing.apiKey)}` : 'sk-...'}
                        autoComplete="off"
                      />
                      <button type="button" className="btn btn-secondary" onClick={pasteKey} title="从剪贴板粘贴">📋 粘贴</button>
                    </div>
                  </label>
                </div>

                <div className="cfg-quick-actions">
                  <button className="btn btn-primary" onClick={save} title="回车也可保存">
                    ✓ 保存并启用
                  </button>
                  <button className="btn btn-ghost" onClick={() => onTest(editing)} disabled={testBusy}>
                    {testBusy ? '测试中…' : '🔌 连接测试'}
                  </button>
                  <span className={`test-result ${testState?.ok ? 'ok' : testState?.ok === false ? 'bad' : ''}`}>
                    {testState?.msg || ''}
                  </span>
                </div>

                <button className="advanced-toggle" onClick={() => setAdvanced(!advanced)}>
                  {advanced ? '▾ 收起高级选项（接口地址 / 模型 / 温度）' : '▸ 高级选项（默认已按服务商填好）'}
                </button>
                {advanced && (
                  <div className="cfg-advanced">
                    <label className="field">
                      <span className="field-label">接口地址 Base URL</span>
                      <input
                        value={editing.apiBase}
                        onChange={(e) => patchConfig(editing.id, { apiBase: e.target.value })}
                        placeholder="https://api.example.com/v1"
                      />
                    </label>
                    <label className="field">
                      <span className="field-label">模型名称</span>
                      <input
                        value={editing.model}
                        onChange={(e) => patchConfig(editing.id, { model: e.target.value })}
                        list="model-options"
                        placeholder={provider.defaultModel || '模型名称'}
                      />
                      <datalist id="model-options">
                        {provider.models.map((m) => (
                          <option key={m} value={m} />
                        ))}
                      </datalist>
                    </label>
                    <label className="field">
                      <span className="field-label">创造力 temperature：{Number(editing.temperature).toFixed(1)}</span>
                      <input
                        type="range" min="0" max="1.5" step="0.1"
                        value={editing.temperature}
                        onChange={(e) => patchConfig(editing.id, { temperature: Number(e.target.value) })}
                      />
                    </label>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="cfg-list">
            <div className="cfg-list-title">
              <span>已保存配置</span>
              <button className="btn btn-ghost btn-sm" onClick={newConfig}>＋ 新建</button>
            </div>
            <div className="cfg-items">
              {configs.map((c) => (
                <div key={c.id} className={`cfg-item ${c.id === editingId ? 'is-editing' : ''}`}>
                  <span className="cfg-active-badge" title={c.id === activeId ? '当前使用中' : '点击启用'}>
                    {c.id === activeId ? '✓' : ''}
                  </span>
                  <button className="cfg-item-main" onClick={() => setEditingId(c.id)}>
                    <strong>{c.name || '未命名'}</strong>
                    <span>{getProvider(c.provider).name} · {maskKey(c.apiKey)}</span>
                  </button>
                  <button className="cfg-enable" onClick={() => quickActivate(c.id)} title="切换为当前使用" disabled={c.id === activeId}>启用</button>
                  <button className="cfg-del" onClick={() => deleteConfig(c.id)} title="删除该配置">🗑</button>
                </div>
              ))}
            </div>
            {hasAnyKey && <p className="cfg-tip">「启用」切换当前使用的配置；点击条目可编辑。</p>}
          </div>
        </div>

        <footer className="modal-foot">
          <span className={`modal-flash ${flash ? 'show' : ''}`}>{flash}</span>
          <div className="modal-actions">
            <button className="btn btn-ghost" onClick={onClose}>取消</button>
            <button className="btn btn-primary" onClick={save}>✓ 保存并启用</button>
          </div>
        </footer>
      </div>
    </div>
  )
}
