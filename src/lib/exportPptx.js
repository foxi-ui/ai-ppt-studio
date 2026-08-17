// 使用 pptxgenjs 在浏览器端生成 .pptx 文件
// 排版与预览一致：画布 960x540 px == PPTX 13.333in x 7.5in，1px == 1pt，读取 effectiveStyle 覆盖
import pptxgen from 'pptxgenjs'
import { getTheme, hex, CANVAS_W, CANVAS_H } from './themes.js'
import { effectiveStyle } from './styles.js'

const W = 13.333 // 16:9 英寸
const H = 7.5

export async function exportPptx(deck, fileName = 'presentation.pptx') {
  const pptx = new pptxgen()
  pptx.defineLayout({ name: 'WIDE', width: W, height: H })
  pptx.layout = 'WIDE'
  pptx.author = 'AI PPT Studio'
  pptx.company = 'AI PPT Studio'
  pptx.title = deck.title || '演示文稿'

  const theme = getTheme(deck.theme)
  const C = theme.colors

  // 圆角卡片工具函数
  const card = (slide, x, y, w, h, fill, radius = 0.12) => {
    slide.addShape(pptx.ShapeType.roundRect, {
      x, y, w, h, fill: { color: hex(fill) }, radius, line: { color: hex(fill), transparency: 100 },
    })
  }

  // 每页统一绘制页脚（页码 + 装饰线）
  const footer = (slide, index, total, accent) => {
    slide.addText(`${deck.title || ''}  ·  ${index} / ${total}`, {
      x: 0.5, y: H - 0.45, w: 8, h: 0.3, fontSize: 9, color: hex(C.muted), align: 'left',
    })
    slide.addShape(pptx.ShapeType.rect, { x: W - 1.1, y: H - 0.55, w: 0.6, h: 0.06, fill: { color: accent } })
  }

  const header = (slide, title, st) => {
    slide.addShape(pptx.ShapeType.rect, { x: 0.5, y: 0.55, w: 0.14, h: 0.5, fill: { color: hex(st.accent || C.accent) } })
    slide.addText(title, {
      x: 0.8, y: 0.4, w: W - 1.6, h: 0.85, fontSize: st.titleSize, bold: true, color: hex(st.titleColor || C.fg),
      fontFace: 'Microsoft YaHei', valign: 'middle',
    })
  }

  const bulletsText = (slide, bullets, x, y, w, h, st, opts = {}) => {
    slide.addText(
      bullets.map((b) => ({ text: b, options: { bullet: { code: '2022' }, breakLine: true } })),
      {
        x, y, w, h, fontSize: st.bodySize, color: hex(st.bodyColor || C.fg), valign: 'top',
        lineSpacingMultiple: st.lineHeight, paraSpaceAfter: st.bulletGap, fontFace: 'Microsoft YaHei', ...opts,
      },
    )
  }

  const notes = (slide, text) => {
    if (text) slide.addNotes(text)
  }

  const total = deck.slides.length
  deck.slides.forEach((s, i) => {
    const slide = pptx.addSlide()
    slide.background = { color: hex(C.bg) }
    const st = effectiveStyle(s)
    const accent = hex(st.accent || C.accent)
    const titleColor = hex(st.titleColor || C.fg)
    const bodyColor = hex(st.bodyColor || C.fg)

    switch (s.layout) {
      case 'title': {
        slide.addShape(pptx.ShapeType.ellipse, { x: W - 3.2, y: -1.6, w: 5, h: 5, fill: { color: accent, transparency: 78 } })
        slide.addShape(pptx.ShapeType.ellipse, { x: -1.4, y: H - 3.4, w: 3.6, h: 3.6, fill: { color: hex(C.accent2), transparency: 82 } })
        slide.addText(s.title || '演示文稿', {
          x: 1, y: 2.0, w: W - 2, h: 1.6, fontSize: st.titleSize, bold: true, color: titleColor,
          fontFace: 'Microsoft YaHei', align: 'center', valign: 'middle',
        })
        if (s.subtitle) {
          slide.addText(s.subtitle, {
            x: 2, y: 3.7, w: W - 4, h: 0.6, fontSize: 18, color: hex(st.bodyColor || C.muted), align: 'center',
            fontFace: 'Microsoft YaHei',
          })
        }
        slide.addShape(pptx.ShapeType.rect, { x: W / 2 - 0.6, y: 3.55, w: 1.2, h: 0.07, fill: { color: accent } })
        slide.addText('AI PPT Studio', {
          x: 0, y: H - 0.8, w: W, h: 0.4, fontSize: 12, color: hex(C.muted), align: 'center',
        })
        break
      }
      case 'section': {
        slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 0.25, h: H, fill: { color: accent } })
        slide.addText(s.title, {
          x: 1.6, y: 2.6, w: W - 3.2, h: 1.4, fontSize: st.titleSize, bold: true, color: titleColor,
          fontFace: 'Microsoft YaHei', align: 'center', valign: 'middle',
        })
        slide.addShape(pptx.ShapeType.rect, { x: W / 2 - 0.8, y: 4.1, w: 1.6, h: 0.08, fill: { color: hex(C.accent2) } })
        if (s.subtitle) {
          slide.addText(s.subtitle, {
            x: 2, y: 4.4, w: W - 4, h: 0.6, fontSize: 16, color: hex(st.bodyColor || C.muted), align: 'center',
          })
        }
        break
      }
      case 'twoColumn': {
        header(slide, s.title, st)
        card(slide, 0.5, 1.6, (W - 1.5) / 2, H - 2.6, C.panel)
        slide.addText('要点', { x: 0.8, y: 1.85, w: 4, h: 0.4, fontSize: 13, bold: true, color: accent })
        bulletsText(slide, s.bullets, 0.8, 2.35, (W - 1.5) / 2 - 0.6, H - 3.6, st)
        card(slide, 1.05 + (W - 1.5) / 2, 1.6, (W - 1.5) / 2, H - 2.6, C.panel)
        slide.addText('对比', { x: 1.35 + (W - 1.5) / 2, y: 1.85, w: 4, h: 0.4, fontSize: 13, bold: true, color: hex(C.accent2) })
        bulletsText(slide, s.right, 1.35 + (W - 1.5) / 2, 2.35, (W - 1.5) / 2 - 0.6, H - 3.6, st)
        break
      }
      case 'quote': {
        slide.addShape(pptx.ShapeType.ellipse, { x: W - 2.6, y: -1.3, w: 4.4, h: 4.4, fill: { color: accent, transparency: 80 } })
        slide.addText('“', { x: 1, y: 1.2, w: 1.5, h: 1.6, fontSize: 90, bold: true, color: accent })
        slide.addText(s.quote || s.title, {
          x: 1.6, y: 2.3, w: W - 3.2, h: 2.4, fontSize: st.bodySize, italic: true, color: bodyColor,
          fontFace: 'Microsoft YaHei', align: 'center', valign: 'middle', lineSpacingMultiple: st.lineHeight,
        })
        if (s.author) {
          slide.addText(`—— ${s.author}`, {
            x: 2, y: 4.9, w: W - 4, h: 0.5, fontSize: 14, color: hex(C.muted), align: 'center',
          })
        }
        break
      }
      case 'closing': {
        slide.addShape(pptx.ShapeType.ellipse, { x: -2.2, y: H - 3.4, w: 4.6, h: 4.6, fill: { color: hex(C.accent2), transparency: 80 } })
        slide.addText(s.title || '谢谢观看', {
          x: 1, y: 2.5, w: W - 2, h: 1.4, fontSize: st.titleSize, bold: true, color: titleColor,
          fontFace: 'Microsoft YaHei', align: 'center', valign: 'middle',
        })
        if (s.subtitle) {
          slide.addText(s.subtitle, {
            x: 2, y: 4.0, w: W - 4, h: 0.6, fontSize: 16, color: hex(st.bodyColor || C.muted), align: 'center',
          })
        }
        break
      }
      default: {
        header(slide, s.title, st)
        if (s.subtitle) {
          slide.addText(s.subtitle, {
            x: 0.8, y: 1.25, w: W - 1.6, h: 0.45, fontSize: 13, italic: true, color: hex(C.muted),
          })
        }
        bulletsText(slide, s.bullets, 0.9, 1.9, W - 1.8, H - 2.9, st)
        break
      }
    }

    notes(slide, s.notes)
    footer(slide, i + 1, total, accent)
  })

  await pptx.writeFile({ fileName })
  return fileName
}

export { CANVAS_W, CANVAS_H }
