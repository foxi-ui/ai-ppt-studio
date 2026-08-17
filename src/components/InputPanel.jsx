// 文字输入面板：粘贴文字 -> 一键生成 PPT
import { useRef } from 'react'
import { maskKey, providerLabel } from '../lib/settings.js'
import { QUICK_PROVIDERS, getProvider } from '../lib/providers.js'

export const SAMPLE_TEXT = `# AI 正在重塑办公方式

## 现状与挑战
- 信息爆炸：每人每天要处理 200+ 封邮件与消息
- 重复劳动：会议纪要和周报占去大量工作时间
- 知识分散：文档散落在多个系统，检索困难

## 核心机会
- AI 能自动完成信息整理与摘要
- 大模型理解自然语言，降低使用门槛
- 智能体可以串联多个办公工具，端到端执行任务

## 落地方案
- 第一阶段：AI 写作与会议纪要助手
- 第二阶段：知识库问答与智能检索
- 第三阶段：跨系统自动化工作流

## 价值与展望
- 平均节省 30% 的事务性工作时间
- 让员工聚焦创造性与决策性工作
- 未来：AI 将成为每个人的数字同事

"技术本身不会取代人，但会用 AI 的人将取代不用 AI 的人。"`

export default function InputPanel({
  text, onTextChange,
  activeConfig, onOpenSettings, onQuickConfig,
  onGenerateAI, onGenerateLocal,
  busy, status, hasDeck,
}) {
  const taRef = useRef(null)

  const insertSample = () => {
    onTextChange(SAMPLE_TEXT)
    taRef.current?.focus()
  }

  return (
    <div className="input-panel">
      <button type="button" className="api-trigger" onClick={() => onOpenSettings(null)}>
        <span className="api-trigger-icon">🤖</span>
        <span className="api-trigger-text">
          <strong>AI 接口配置</strong>
          <small>
            {activeConfig?.apiKey
              ? `${providerLabel(activeConfig)} · ${activeConfig.name || '未命名'} · ${maskKey(activeConfig.apiKey)}`
              : '未配置 API Key，可先用「本地生成」'}
          </small>
        </span>
        <span className="api-trigger-arrow">⚙</span>
      </button>

      <div className="quick-config">
        <span className="quick-config-label">⚡ 快速接入：</span>
        <div className="quick-config-chips">
          {QUICK_PROVIDERS.map((pid) => (
            <button
              key={pid}
              type="button"
              className={`quick-chip ${activeConfig?.provider === pid ? 'is-active' : ''}`}
              onClick={() => onQuickConfig(pid)}
              title={getProvider(pid).note}
            >
              {getProvider(pid).name}
            </button>
          ))}
        </div>
        <p className="quick-config-hint">点一下服务商 → 粘贴 Key → 回车即保存，全程不到 10 秒</p>
      </div>

      <div className="input-head">
        <span>📝 输入文字内容</span>
        <button type="button" className="btn btn-ghost btn-sm" onClick={insertSample}>载入示例</button>
      </div>
      <textarea
        ref={taRef}
        className="input-textarea"
        value={text}
        onChange={(e) => onTextChange(e.target.value)}
        placeholder={'在此粘贴你的文字、Markdown 大纲或会议纪要…\n\n支持：# 标题、- 列表项、普通段落。\n也可以直接粘贴一段纯文字，AI 会帮你组织成 PPT。'}
        disabled={busy}
      />

      <div className="generate-actions">
        <button type="button" className="btn btn-primary" onClick={onGenerateAI} disabled={busy || !text.trim()}>
          {busy ? '⏳ 生成中…' : '✨ AI 生成 PPT'}
        </button>
        <button type="button" className="btn btn-secondary" onClick={onGenerateLocal} disabled={busy || !text.trim()} title="不调用 API，本地规则拆分">
          本地生成（无需 API）
        </button>
      </div>

      {status && <div className="gen-status">{status}</div>}
      {hasDeck && (
        <div className="gen-done">
          ✅ 已生成。你可以在右侧预览，在「编辑」标签调整每一页内容，然后点击右上角「导出 PPTX」下载文件。
        </div>
      )}
    </div>
  )
}
