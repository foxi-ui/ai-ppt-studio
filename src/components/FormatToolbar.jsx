// 排版工具栏：参考微软 PowerPoint 的格式栏，调整当前页的字号 / 行距 / 要点间距 / 颜色
import { getTheme } from '../lib/themes.js'
import { effectiveStyle, TITLE_SIZES, BODY_SIZES, LINE_HEIGHTS, GAPS } from '../lib/styles.js'

export default function FormatToolbar({ slide, themeId, onChange, onApplyAll, onReset }) {
  if (!slide) return null
  const st = effectiveStyle(slide)
  const theme = getTheme(themeId)
  const C = theme.colors

  const pick = (label, value, options, onPick) => (
    <label className="fmt-group">
      <span className="fmt-label">{label}</span>
      <select value={value} onChange={(e) => onPick(Number(e.target.value))}>
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </label>
  )

  return (
    <div className="fmt-toolbar">
      <div className="fmt-row">
        {pick('标题字号', st.titleSize, TITLE_SIZES, (v) => onChange({ titleSize: v }))}
        {pick('正文字号', st.bodySize, BODY_SIZES, (v) => onChange({ bodySize: v }))}
        {pick('行距', st.lineHeight, LINE_HEIGHTS, (v) => onChange({ lineHeight: v }))}
        {pick('要点间距', st.bulletGap, GAPS, (v) => onChange({ bulletGap: v }))}
        <button className="btn btn-ghost btn-sm" onClick={onReset} title="恢复本页默认排版">↺ 重置</button>
        <button className="btn btn-ghost btn-sm" onClick={onApplyAll} title="把当前排版应用到所有页">⤢ 应用到全部</button>
      </div>
      <div className="fmt-row fmt-colors">
        <span className="fmt-label">颜色</span>
        <ColorPick label="标题" value={st.titleColor || C.fg} onChange={(v) => onChange({ titleColor: v })} />
        <ColorPick label="正文" value={st.bodyColor || C.fg} onChange={(v) => onChange({ bodyColor: v })} />
        <ColorPick label="强调" value={st.accent || C.accent} onChange={(v) => onChange({ accent: v })} />
      </div>
    </div>
  )
}

function ColorPick({ label, value, onChange }) {
  return (
    <label className="fmt-color">
      <input type="color" value={value} onChange={(e) => onChange(e.target.value)} />
      <span>{label}</span>
    </label>
  )
}
