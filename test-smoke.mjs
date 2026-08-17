import { parseOutlineJson } from './src/lib/ai.js'

const mock = `\`\`\`json
{"title":"AI 办公","slides":[{"layout":"title","title":"AI 办公新纪元","subtitle":"2025 趋势报告"},{"layout":"content","title":"三大趋势","bullets":["趋势一","趋势二","趋势三"]},{"layout":"twoColumn","title":"对比","bullets":["旧方式"],"right":["新方式"]},{"layout":"closing","title":"谢谢"}]}
\`\`\``

const parsed = parseOutlineJson(mock)
console.log('AI 解析页数:', parsed.slides.length)
console.log('标题:', parsed.title)
console.log('布局序列:', parsed.slides.map((s) => s.layout).join(','))
console.log('双栏右列:', JSON.stringify(parsed.slides[2].right))
console.log('OK')
