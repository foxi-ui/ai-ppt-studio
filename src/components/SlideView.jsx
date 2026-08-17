// 单页幻灯片渲染器：以 960x540 固定坐标空间渲染，由外层按需缩放
import { CANVAS_W, CANVAS_H, getTheme } from '../lib/themes.js'

export default function SlideView({ slide, themeId, index, total }) {
  const theme = getTheme(themeId)
  const C = theme.colors
  const vars = {
    '--ppt-bg': C.bg,
    '--ppt-panel': C.panel,
    '--ppt-fg': C.fg,
    '--ppt-muted': C.muted,
    '--ppt-accent': C.accent,
    '--ppt-accent2': C.accent2,
    '--ppt-line': C.line,
  }

  return (
    <div className="slide-view" style={{ width: CANVAS_W, height: CANVAS_H, ...vars, background: 'var(--ppt-bg)', color: 'var(--ppt-fg)' }}>
      {renderBody(slide)}
      <div className="slide-footer">
        <span>{slide.notes ? '📝 有备注' : ''}</span>
        <span>{total ? `${index} / ${total}` : ''}</span>
      </div>
    </div>
  )
}

function renderBody(slide) {
  switch (slide.layout) {
    case 'title':
      return <TitleSlide slide={slide} />
    case 'section':
      return <SectionSlide slide={slide} />
    case 'twoColumn':
      return <TwoColumnSlide slide={slide} />
    case 'quote':
      return <QuoteSlide slide={slide} />
    case 'closing':
      return <ClosingSlide slide={slide} />
    default:
      return <ContentSlide slide={slide} />
  }
}

function Decoration({ kind = 'circle' }) {
  return (
    <div className="ppt-deco" data-kind={kind}>
      <i style={{ background: 'var(--ppt-accent)' }} />
      <i style={{ background: 'var(--ppt-accent2)' }} />
    </div>
  )
}

function Bullets({ items, accent }) {
  if (!items || !items.length) return null
  return (
    <ul className="ppt-bullets" style={{ ['--bullet-accent']: accent }}>
      {items.map((b, i) => (
        <li key={i}>{b}</li>
      ))}
    </ul>
  )
}

function TitleSlide({ slide }) {
  return (
    <div className="ppt-slide-content ppt-center">
      <Decoration />
      <h1 className="ppt-hero">{slide.title || '演示文稿'}</h1>
      {slide.subtitle && <p className="ppt-sub">{slide.subtitle}</p>}
      <div className="ppt-hero-line" />
      <div className="ppt-brand">AI PPT Studio</div>
    </div>
  )
}

function ContentSlide({ slide }) {
  return (
    <div className="ppt-slide-content">
      <div className="ppt-header">
        <span className="ppt-header-mark" />
        <h2>{slide.title}</h2>
      </div>
      {slide.subtitle && <p className="ppt-kicker">{slide.subtitle}</p>}
      <div className="ppt-body">
        <Bullets items={slide.bullets} accent="var(--ppt-accent)" />
      </div>
    </div>
  )
}

function SectionSlide({ slide }) {
  return (
    <div className="ppt-slide-content ppt-center">
      <span className="ppt-section-bar" />
      <h1 className="ppt-section-title">{slide.title}</h1>
      <div className="ppt-hero-line ppt-hero-line--accent2" />
      {slide.subtitle && <p className="ppt-sub">{slide.subtitle}</p>}
    </div>
  )
}

function TwoColumnSlide({ slide }) {
  return (
    <div className="ppt-slide-content">
      <div className="ppt-header">
        <span className="ppt-header-mark" />
        <h2>{slide.title}</h2>
      </div>
      <div className="ppt-cols">
        <div className="ppt-col">
          <div className="ppt-col-label" style={{ color: 'var(--ppt-accent)' }}>要点</div>
          <Bullets items={slide.bullets} accent="var(--ppt-accent)" />
        </div>
        <div className="ppt-col">
          <div className="ppt-col-label" style={{ color: 'var(--ppt-accent2)' }}>对比</div>
          <Bullets items={slide.right} accent="var(--ppt-accent2)" />
        </div>
      </div>
    </div>
  )
}

function QuoteSlide({ slide }) {
  return (
    <div className="ppt-slide-content ppt-center">
      <Decoration />
      <div className="ppt-quote-mark">“</div>
      <blockquote className="ppt-quote">{slide.quote || slide.title}</blockquote>
      {slide.author && <div className="ppt-quote-author">—— {slide.author}</div>}
    </div>
  )
}

function ClosingSlide({ slide }) {
  return (
    <div className="ppt-slide-content ppt-center">
      <Decoration kind="blob" />
      <h1 className="ppt-hero">{slide.title || '谢谢观看'}</h1>
      {slide.subtitle && <p className="ppt-sub">{slide.subtitle}</p>}
    </div>
  )
}
