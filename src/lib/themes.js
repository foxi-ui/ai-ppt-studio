// 主题定义：同时用于网页预览（CSS 变量）与 PPTX 导出（十六进制色值）

export const THEMES = [
  {
    id: 'ocean',
    name: '深海蓝',
    dark: true,
    colors: {
      bg: '#0B1F3A',
      panel: '#122B4F',
      fg: '#EEF5FF',
      muted: '#9DB4D6',
      accent: '#38BDF8',
      accent2: '#818CF8',
      line: 'rgba(255,255,255,0.14)',
    },
  },
  {
    id: 'clean',
    name: '极简白',
    dark: false,
    colors: {
      bg: '#FFFFFF',
      panel: '#F3F5F9',
      fg: '#1A2332',
      muted: '#6B7A90',
      accent: '#2563EB',
      accent2: '#7C3AED',
      line: 'rgba(26,35,50,0.12)',
    },
  },
  {
    id: 'forest',
    name: '自然绿',
    dark: false,
    colors: {
      bg: '#F6FAF4',
      panel: '#EAF3E6',
      fg: '#17301F',
      muted: '#5E7A68',
      accent: '#16A34A',
      accent2: '#65A30D',
      line: 'rgba(23,48,31,0.12)',
    },
  },
  {
    id: 'sunset',
    name: '暖阳橙',
    dark: false,
    colors: {
      bg: '#FFF7ED',
      panel: '#FFEDD5',
      fg: '#431407',
      muted: '#9A6B4F',
      accent: '#EA580C',
      accent2: '#F59E0B',
      line: 'rgba(67,20,7,0.12)',
    },
  },
  {
    id: 'ink',
    name: '墨黑',
    dark: true,
    colors: {
      bg: '#0E0E10',
      panel: '#1B1B1F',
      fg: '#F5F5F4',
      muted: '#A1A1AA',
      accent: '#FACC15',
      accent2: '#A3E635',
      line: 'rgba(255,255,255,0.14)',
    },
  },
  {
    id: 'vivid',
    name: '幻紫',
    dark: true,
    colors: {
      bg: '#1E1140',
      panel: '#2B1A5E',
      fg: '#F6F1FF',
      muted: '#B7A8E8',
      accent: '#A78BFA',
      accent2: '#F472B6',
      line: 'rgba(255,255,255,0.16)',
    },
  },
]

export function getTheme(id) {
  return THEMES.find((t) => t.id === id) || THEMES[0]
}

export const LAYOUTS = [
  { id: 'title', name: '封面' },
  { id: 'content', name: '内容要点' },
  { id: 'section', name: '章节页' },
  { id: 'twoColumn', name: '双栏对比' },
  { id: 'quote', name: '金句引用' },
  { id: 'closing', name: '结尾页' },
]

export function getLayout(id) {
  return LAYOUTS.find((l) => l.id === id) || LAYOUTS[1]
}

// PPTX 导出与预览的坐标空间（16:9）
export const CANVAS_W = 960
export const CANVAS_H = 540

export function hex(c) {
  return (c || '#000000').replace('#', '').toUpperCase()
}
