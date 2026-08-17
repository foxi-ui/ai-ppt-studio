// AI 接口配置弹框：预设主流服务商，选一个自动填好 Base URL 与模型，用户只需填「备注 + Key」
// 支持保存多个配置、切换启用、连接测试；列表里没有的服务商用「自定义接口」手动修改
import { useState } from 'react'
import { PROVIDERS, getProvider } from '../lib/providers.js'
import { makeConfig, maskKey } from '../lib/settings.js'

export default function SettingsModal({ settings, onChange, onClose, onTest, testState, testBusy }) {
  const [configs, setConfigs] = useState(() => settings.configs.map((c) => ({ ...c })))
  const [activeId, setActiveId] = useState(settings.activeId)
  const [editingId, setEditingId] = useState(
    settings.configs.some((c) => c.id === settings.activeId) ? settings.activeId : settings.configs[0]?.id,
  )

  const editing = configs.find((c) => c.id === editingId) || configs[0]
  const provider = getProvider(editing?.provider)

  const patchConfig = (id, patch) =>
    setConfigs((list) => list.map((c) => (c.id === id ? { ...c, ...patch } : c)))

  const applyProvider = (pid) => {
    const p = getProvider(pid)
    patchConfig(editing.id, {
      provider: pid,
      apiBase: pid === 'custom' ? '' : p.base,
      model: pid === 'custom' ? '' : p.defaultModel,
    })
  }

  const newConfig = () => {
    const cfg = makeConfig()
    setConfigs((list) => [...list, cfg])
    setEditingId(cfg.id)
    setActiveId(cfg.id)
  }

  const deleteConfig = (id) => {
    setConfigs((list) => {
      const rest = list.filter((c) => c.id !== id)
      if (!rest.length) {
        const fresh = makeConfig({ name: '默认配置' })
        setEditingId(fresh.id)
        setActiveId(fresh.id)
        return [fresh]
      }
      if (id === activeId) setActiveId(rest[0].id)
      if (id === editingId) setEditingId(rest[0].id)
      return rest
    })
  }

  const save = () => onChange({ activeId, configs })

  return (
    <div className="modal-mask" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <header className="modal-head">
          <h3>🤖 AI 接口配置</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </header>

        <div className="modal-body">
          {/* 左：已保存配置列表 */}
          <div className="cfg-list">
            <div className="cfg-list-title">
              <span>已保存配置</span>
              <button className="btn btn-ghost btn-sm" onClick={newConfig}>＋ 新建</button>
            </div>
            <div className="cfg-items">
              {configs.map((c) => (
                <div key={c.id} className={`cfg-item ${c.id === editingId ? 'is-editing' : ''}`}>
                  <label className="cfg-radio" title="设为当前使用的配置">
                    <input
                      type="radio"
                      name="active-config"
                      checked={c.id === activeId}
                      onChange={() => setActiveId(c.id)}
                    />
                  </label>
                  <button className="cfg-item-main" onClick={() => setEditingId(c.id)}>
                    <strong>{c.name || '未命名'}</strong>
                    <span>{getProvider(c.provider).name} · {maskKey(c.apiKey)}</span>
                  </button>
                  <button className="cfg-del" onClick={() => deleteConfig(c.id)} title="删除该配置">🗑</button>
                </div>
              ))}
            </div>
            <p className="cfg-tip">勾选 ☑ 表示生成时使用的配置；点击条目可编辑。</p>
          </div>

          {/* 右：编辑表单 */}
          <div className="cfg-form">
            {editing ? (
              <>
                <div className="cfg-providers">
                  <div className="cfg-section-label">选择服务商（自动填充接口与模型）</div>
                  <div className="provider-grid">
                    {PROVIDERS.map((p) => (
                      <button
                        key={p.id}
                        className={`provider-pill ${editing.provider === p.id ? 'is-active' : ''}`}
                        onClick={() => applyProvider(p.id)}
                        title={p.note}
                      >
                        {p.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="cfg-fields">
                  <label className="field">
                    <span className="field-label">备注名称</span>
                    <input
                      value={editing.name}
                      onChange={(e) => patchConfig(editing.id, { name: e.target.value })}
                      placeholder="例如：DeepSeek 主账号"
                    />
                  </label>
                  <label className="field">
                    <span className="field-label">API Key</span>
                    <input
                      type="password"
                      value={editing.apiKey}
                      onChange={(e) => patchConfig(editing.id, { apiKey: e.target.value.trim() })}
                      placeholder={editing.apiKey ? `已填写：${maskKey(editing.apiKey)}` : 'sk-...'}
                      autoComplete="off"
                    />
                  </label>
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
              </>
            ) : (
              <div className="cfg-empty">请新建或选择一条配置</div>
            )}
          </div>
        </div>

        <footer className="modal-foot">
          <div className="test-area">
            <button
              className="btn btn-ghost"
              onClick={() => onTest(editing)}
              disabled={!editing || testBusy}
            >
              {testBusy ? '测试中…' : '🔌 连接测试'}
            </button>
            <span className={`test-result ${testState?.ok ? 'ok' : testState?.ok === false ? 'bad' : ''}`}>
              {testState?.msg || ''}
            </span>
          </div>
          <div className="modal-actions">
            <button className="btn btn-ghost" onClick={onClose}>取消</button>
            <button className="btn btn-primary" onClick={save}>✓ 保存配置</button>
          </div>
        </footer>
      </div>
    </div>
  )
}
