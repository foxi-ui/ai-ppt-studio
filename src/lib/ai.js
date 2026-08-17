// OpenAI 兼容 Chat Completions 客户端
// 支持任意兼容端点（OpenAI / DeepSeek / Moonshot / 智谱 / Ollama / 本地 vLLM 等）

const SYSTEM_PROMPT = `你是一名专业的演示文稿策划师。请把用户提供的文字内容整理成一份结构清晰、重点突出的 PPT。

要求：
1. 输出必须是【严格合法的 JSON】，不要输出任何其他文字、注释或 Markdown 代码块。
2. 顶层是一个对象：{"title": "演示总标题", "slides": [...]}
3. slides 是幻灯片数组，每张幻灯片格式如下：
{
  "layout": "title | content | section | twoColumn | quote | closing",
  "title": "幻灯片标题",
  "subtitle": "副标题（封面/结尾页用）",
  "bullets": ["要点1", "要点2", "要点3"],
  "right": ["右栏要点1", "右栏要点2"],   // 仅 layout=twoColumn 时使用，右栏对比内容
  "quote": "引用或金句原文",              // 仅 layout=quote 时使用
  "author": "引用出处",                   // 仅 layout=quote 时使用
  "notes": "演讲者备注（一句话说明本页讲解要点）"
}
4. 排版规则：
   - 第一张用 layout=title 作为封面；最后一张用 layout=closing 作为结尾。
   - 内容页优先用 layout=content，要点 3~5 条，每条不超过 25 个字。
   - 结构允许时插入 1~2 张 layout=section 章节分隔页。
   - 有对比/正反内容时用 twoColumn。
   - 有适合引用的原句时用 quote。
   - 总页数控制在 6~12 张。
5. 语言与原文保持一致。`

export async function generateSlidesFromText({
  apiBase,
  apiKey,
  model,
  text,
  temperature = 0.7,
  onStatus = () => {},
  signal,
}) {
  const base = (apiBase || '').trim().replace(/\/+$/, '')
  if (!base) throw new Error('请先在“AI 设置”中填写 API 接口地址')
  if (!apiKey) throw new Error('请先在“AI 设置”中填写 API Key')
  if (!model) throw new Error('请填写模型名称，例如 deepseek-chat 或 gpt-4o-mini')
  if (!text.trim()) throw new Error('请先输入要生成 PPT 的文字内容')

  onStatus('正在连接模型服务…')

  const userPrompt = `【用户原始内容】\n${text}\n\n请基于以上内容生成 PPT 大纲 JSON。`

  let res
  try {
    res = await fetch(`${base}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userPrompt },
        ],
      }),
      signal,
    })
  } catch (err) {
    if (err.name === 'AbortError') throw err
    throw new Error(
      `无法连接到 ${base}（网络错误或跨域被拦截）。请检查地址是否正确、服务是否允许浏览器跨域访问。原始错误：${err.message}`,
    )
  }

  if (!res.ok) {
    let detail = ''
    try {
      const data = await res.json()
      detail = data?.error?.message || data?.message || JSON.stringify(data).slice(0, 300)
    } catch {
      detail = await res.text().catch(() => '')
    }
    const map = {
      401: 'API Key 无效或未授权（401）',
      403: '无访问权限（403），请检查 Key 或套餐',
      404: '接口地址或模型名称不存在（404）',
      429: '请求过于频繁或额度用尽（429）',
    }
    throw new Error(`${map[res.status] || `请求失败（HTTP ${res.status}）`}${detail ? `：${detail}` : ''}`)
  }

  onStatus('模型已响应，正在解析大纲…')
  const data = await res.json()
  const content = data?.choices?.[0]?.message?.content || ''
  if (!content) throw new Error('模型返回内容为空，请重试或换一个模型')

  return parseOutlineJson(content)
}

// 鲁棒地从一个模型回复文本中提取 JSON 对象/数组
export function parseOutlineJson(content) {
  let text = String(content).trim()

  // 去掉 ```json ... ``` 围栏
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/)
  if (fence) text = fence[1].trim()

  // 依次尝试：整体 JSON.parse -> 提取第一个 { ... } -> 提取第一个 [ ... ]
  const candidates = [text]
  const brace = text.match(/\{[\s\S]*\}/)
  if (brace) candidates.push(brace[0])
  const bracket = text.match(/\[[\s\S]*\]/)
  if (bracket) candidates.push(`{"slides": ${bracket[0]}}`)

  for (const c of candidates) {
    try {
      const obj = JSON.parse(c)
      if (Array.isArray(obj) && obj.length) return normalizeDeck({ slides: obj })
      if (obj && Array.isArray(obj.slides)) return normalizeDeck(obj)
    } catch {
      // 继续尝试下一个候选
    }
  }
  throw new Error('无法解析模型返回的 JSON 大纲，请降低温度后重试，或改用“本地智能生成”模式')
}

// 将任意结构的 AI 输出规整为内部数据模型
import { sanitizeStyle } from './styles.js'

export function normalizeDeck(raw) {
  const slides = (Array.isArray(raw.slides) ? raw.slides : []).map((s, i) => {
    const layout = ['title', 'content', 'section', 'twoColumn', 'quote', 'closing'].includes(s?.layout)
      ? s.layout
      : 'content'
    return {
      id: `s${Date.now()}_${i}`,
      layout,
      title: str(s?.title) || `第 ${i + 1} 页`,
      subtitle: str(s?.subtitle),
      bullets: toList(s?.bullets),
      right: toList(s?.right),
      quote: str(s?.quote),
      author: str(s?.author),
      notes: str(s?.notes),
      style: sanitizeStyle(s?.style),
    }
  })

  if (!slides.length) throw new Error('模型未返回任何幻灯片，请换一段内容重试')

  // 保证首尾页类型
  if (slides[0].layout !== 'title') slides.unshift(makeSlide('title', '封面', slides[0].title))
  if (slides[slides.length - 1].layout !== 'closing') {
    slides.push(makeSlide('closing', '谢谢观看', raw.title || '谢谢观看'))
  }
  if (!raw.title && slides[0]) slides[0].title = slides[0].title || '演示文稿'

  return {
    title: str(raw.title) || slides[0].title || '演示文稿',
    slides,
  }
}

function makeSlide(layout, title, subtitle) {
  return {
    id: `auto_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    layout,
    title,
    subtitle: subtitle && subtitle !== title ? subtitle : '',
    bullets: [],
    right: [],
    quote: '',
    author: '',
    notes: '',
  }
}

function str(v) {
  if (v == null) return ''
  return String(v).trim()
}

function toList(v) {
  if (Array.isArray(v)) {
    return v.map((x) => String(x).trim()).filter(Boolean).slice(0, 8)
  }
  if (typeof v === 'string') {
    return v
      .split(/[\n;；]+/)
      .map((x) => x.replace(/^[-*•\d.\s]+/, '').trim())
      .filter(Boolean)
      .slice(0, 8)
  }
  return []
}
