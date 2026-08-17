// 本地规则引擎：不依赖任何 API，直接对文字/Markdown 做结构化拆分
// 支持：## / ### / # 标题行、- 列表项、自然段、冒号分句

import { normalizeDeck } from './ai.js'

export function generateLocally(text) {
  const lines = String(text || '')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0)

  if (!lines.length) throw new Error('输入内容为空')

  // 解析出行类型
  const parsed = lines.map((line) => {
    if (/^#{1,3}\s+/.test(line)) return { kind: 'heading', level: line.match(/^#+/)[0].length, text: line.replace(/^#+\s*/, '') }
    if (/^[-*•]\s+/.test(line)) return { kind: 'bullet', text: line.replace(/^[-*•]\s*/, '') }
    if (/^\d+[.、)]\s+/.test(line)) return { kind: 'bullet', text: line.replace(/^\d+[.、)]\s*/, '') }
    if (/^[>「『"“]/.test(line)) return { kind: 'quote', text: line.replace(/^[>「『"“]+|["”」』]+$/g, '') }
    return { kind: 'para', text: line }
  })

  // 生成幻灯片
  const slides = []
  let current = null
  let coverTitle = ''
  const quotes = []

  const flush = () => {
    if (current) {
      if (current.bullets.length === 0 && current.title && current.isHeading) {
        current.layout = 'section'
      } else if (current.bullets.length > 4) {
        current.layout = 'content'
      }
      slides.push(current)
    }
    current = null
  }

  for (const p of parsed) {
    if (p.kind === 'quote') {
      quotes.push(p.text)
      continue
    }
    if (p.kind === 'heading' && p.level <= 2) {
      flush()
      if (!coverTitle) coverTitle = p.text
      current = {
        layout: 'content',
        title: p.text,
        subtitle: '',
        bullets: [],
        right: [],
        quote: '',
        author: '',
        notes: '',
        isHeading: true,
      }
      continue
    }
    if (p.kind === 'bullet') {
      if (!current) {
        current = { layout: 'content', title: '要点', subtitle: '', bullets: [], right: [], quote: '', author: '', notes: '', isHeading: false }
      }
      if (current.bullets.length < 6) current.bullets.push(p.text)
      continue
    }
    // 普通段落
    if (p.kind === 'para') {
      const sentences = splitSentences(p.text)
      if (!current) {
        if (!coverTitle) coverTitle = sentences[0] || p.text
        current = { layout: 'content', title: sentences[0] || p.text, subtitle: '', bullets: [], right: [], quote: '', author: '', notes: '', isHeading: false }
        sentences.slice(1).forEach((s) => current.bullets.length < 6 && current.bullets.push(s))
      } else {
        if (sentences.length >= 2) {
          flush()
          current = { layout: 'content', title: sentences[0], subtitle: '', bullets: sentences.slice(1, 7), right: [], quote: '', author: '', notes: '', isHeading: false }
        } else if (current.bullets.length < 6) {
          current.bullets.push(p.text)
        }
      }
    }
  }
  flush()

  if (!slides.length) throw new Error('无法从输入中解析出任何内容')

  // 组装
  const deck = { slides: [] }
  deck.slides.push({ layout: 'title', title: coverTitle, subtitle: 'AI PPT Studio 自动生成', bullets: [], right: [], quote: '', author: '', notes: '' })
  slides.forEach((s) => {
    const { isHeading, ...rest } = s
    deck.slides.push(rest)
  })
  quotes.slice(0, 2).forEach((q) => {
    deck.slides.push({ layout: 'quote', title: '金句', subtitle: '', bullets: [], right: [], quote: q, author: '', notes: '' })
  })
  deck.slides.push({ layout: 'closing', title: '谢谢观看', subtitle: coverTitle, bullets: [], right: [], quote: '', author: '', notes: '' })

  return normalizeDeck(deck)
}

function splitSentences(text) {
  // 按中文句号/分号/换行切分，尽量保持语义完整
  return text
    .split(/(?<=[。；;!?！？])\s*/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
}
