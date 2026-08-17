// 逐页排版样式模型：字号 / 行距 / 要点间距 / 颜色（对齐微软 PowerPoint 的格式工具栏体验）
// 画布 960x540，导出 PPTX 为 13.333in x 7.5in，因此 1 画布 px == 1 pt，预览与导出天然同尺寸

// 各布局的默认排版（画布 px）
export const STYLE_DEFAULTS = {
  title:     { titleSize: 54, bodySize: 20, lineHeight: 1.5, bulletGap: 16 },
  content:   { titleSize: 32, bodySize: 20, lineHeight: 1.5, bulletGap: 16 },
  section:   { titleSize: 48, bodySize: 20, lineHeight: 1.5, bulletGap: 16 },
  twoColumn: { titleSize: 32, bodySize: 17, lineHeight: 1.5, bulletGap: 10 },
  quote:     { titleSize: 28, bodySize: 24, lineHeight: 1.5, bulletGap: 16 },
  closing:   { titleSize: 54, bodySize: 20, lineHeight: 1.5, bulletGap: 16 },
}

// 工具栏可选档位
export const TITLE_SIZES = [24, 28, 30, 32, 36, 40, 44, 48, 52, 54, 60, 72, 84]
export const BODY_SIZES = [13, 14, 15, 16, 17, 18, 20, 22, 24, 26, 28, 32]
export const LINE_HEIGHTS = [1.0, 1.2, 1.4, 1.5, 1.6, 1.8, 2.0, 2.2]
export const GAPS = [6, 8, 10, 12, 14, 16, 20, 24, 32]

// 合并 slide.style 覆盖项与布局默认值
export function effectiveStyle(slide) {
  const d = STYLE_DEFAULTS[slide?.layout] || STYLE_DEFAULTS.content
  const s = slide?.style || {}
  return {
    titleSize: num(s.titleSize, d.titleSize, 14, 120),
    bodySize: num(s.bodySize, d.bodySize, 10, 60),
    lineHeight: num(s.lineHeight, d.lineHeight, 0.8, 3),
    bulletGap: num(s.bulletGap, d.bulletGap, 0, 60),
    titleColor: hexColor(s.titleColor),
    bodyColor: hexColor(s.bodyColor),
    accent: hexColor(s.accent),
  }
}

// 校验/清洗外部（如 AI 输出）带来的 style 字段
export function sanitizeStyle(raw) {
  if (!raw || typeof raw !== 'object') return {}
  const out = {}
  const num = (k, min, max) => {
    const v = Number(raw[k])
    if (Number.isFinite(v) && v >= min && v <= max) out[k] = Math.round(v * 10) / 10
  }
  num('titleSize', 14, 120)
  num('bodySize', 10, 60)
  num('lineHeight', 0.8, 3)
  num('bulletGap', 0, 60)
  for (const k of ['titleColor', 'bodyColor', 'accent']) {
    if (typeof raw[k] === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw[k])) out[k] = raw[k].toLowerCase()
  }
  return out
}

function num(v, d, min, max) {
  const n = Number(v)
  if (Number.isFinite(n) && n >= min && n <= max) return n
  return d
}

function hexColor(v) {
  return typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v) ? v.toLowerCase() : null
}
