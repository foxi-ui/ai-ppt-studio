import { effectiveStyle, sanitizeStyle, STYLE_DEFAULTS } from './src/lib/styles.js'

// 默认值
const plain = effectiveStyle({ layout: 'content', style: {} })
console.log('content 默认:', JSON.stringify(plain))
if (plain.titleSize !== 32 || plain.bodySize !== 20 || plain.lineHeight !== 1.5 || plain.bulletGap !== 16)
  throw new Error('content 默认值错误')

// 覆盖
const over = effectiveStyle({ layout: 'content', style: { titleSize: 44, bodySize: 18, lineHeight: 1.8, bulletGap: 24, titleColor: '#ff0000' } })
console.log('覆盖后:', JSON.stringify(over))
if (over.titleSize !== 44 || over.titleColor !== '#ff0000' || over.accent !== null) throw new Error('覆盖错误')

// 非法值回退
const bad = effectiveStyle({ layout: 'content', style: { titleSize: 9999, lineHeight: -1, accent: 'red' } })
if (bad.titleSize !== 32 || bad.lineHeight !== 1.5 || bad.accent !== null) throw new Error('非法值未回退')

// sanitize（AI 输出带 style）
const s = sanitizeStyle({ titleSize: '40', bodySize: 99, accent: '#AABBCC', junk: 'x', titleColor: '#GGGGGG' })
console.log('sanitize:', JSON.stringify(s))
if (s.titleSize !== 40 || s.bodySize !== undefined || s.accent !== '#aabbcc' || s.titleColor !== undefined) throw new Error('sanitize 错误')

// 每种布局都有默认
for (const l of Object.keys(STYLE_DEFAULTS)) {
  const st = effectiveStyle({ layout: l, style: {} })
  if (!(st.titleSize > 0 && st.bodySize > 0 && st.lineHeight > 0)) throw new Error('布局缺默认: ' + l)
}
console.log('✅ styles 逻辑全部通过')
