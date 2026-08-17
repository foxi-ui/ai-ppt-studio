import { exportPptx } from './src/lib/exportPptx.js'

const deck = {
  title: '冒烟测试演示',
  theme: 'ocean',
  slides: [
    { id: 'a', layout: 'title', title: '冒烟测试演示', subtitle: '导出验证', bullets: [], right: [], quote: '', author: '', notes: '封面备注', style: { titleSize: 60, titleColor: '#ffd700' } },
    { id: 'b', layout: 'content', title: '核心要点', subtitle: '', bullets: ['要点一', '要点二', '要点三'], right: [], quote: '', author: '', notes: '讲要点', style: { bodySize: 24, lineHeight: 1.8, bulletGap: 24, accent: '#ff5722' } },
    { id: 'c', layout: 'twoColumn', title: '新旧对比', subtitle: '', bullets: ['旧方式'], right: ['新方式'], quote: '', author: '', notes: '' },
    { id: 'd', layout: 'quote', title: '', subtitle: '', bullets: [], right: [], quote: '技术不会取代人', author: '某专家', notes: '', style: { bodyColor: '#bbdefb' } },
    { id: 'e', layout: 'closing', title: '谢谢观看', subtitle: '冒烟测试演示', bullets: [], right: [], quote: '', author: '', notes: '' },
  ],
}

const file = await exportPptx(deck, 'smoke-test.pptx')
console.log('生成文件:', file)
