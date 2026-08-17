// 单页幻灯片渲染器：以 960x540 固定坐标空间渲染，由外层按需缩放
import { CANVAS_W, CANVAS_H, getTheme } from '../lib/themes.js'
import { effectiveStyle } from '../lib/styles.js'

export default function SlideView({ slide, themeId, index, total }) {
  const theme = getTheme(themeId)
  const C = theme.colors
  const st = effectiveStyle(slide)

  const vars = {
    '--ppt-bg': C.bg,
    '--ppt-panel': C.panel,
    '--ppt-fg': C.fg,
    '--ppt-muted': C.muted,
    '--ppt-accent': st.accent || C.accent,
    '--ppt-accent2': C.accent2,
    '--ppt-line': C.line,
  }

  return (
    <div className="slide-view" style={{ width: CANVAS_W, height: CANVAS_H, ...vars, background: 'var(--ppt-bg)', color: 'var(--ppt-fg)' }}>
      {renderBody(slide, st)}
      <div className="slide-footer">
        <span>{slide.notes ? '📝 有备注' : ''}</span>
        <span>{total ? `${index} / ${total}` : ''}</span>
      </div>
    </div>
  )
}

function renderBody(slide, st) {
  switch (slide.layout) {
    case 'title':
      return <TitleSlide slide={slide} st={st} />
    case 'section':
      return <SectionSlide slide={slide} st={st} />
    case 'twoColumn':
      return <TwoColumnSlide slide={slide} st={st} />
    case 'quote':
      return <QuoteSlide slide={slide} st={st} />
    case 'closing':
      return <ClosingSlide slide={slide} st={st} />
    default:
      return <ContentSlide slide={slide} st={st} />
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

function Bullets({ items, accent, fontSize, lineHeight, gap, color }) {
  if (!items || !items.length) return null
  return (
    <ul className="ppt-bullets" style={{ ['--bullet-accent']: accent, gap, color }}>
      {items.map((b, i) => (
        <li key={i} style={{ fontSize, lineHeight }}>{b}</li>
      ))}
    </ul>
  )
}

function TitleSlide({ slide, st }) {
  return (
    <div className="ppt-slide-content ppt-center">
      <Decoration />
      <h1 className="ppt-hero" style={{ fontSize: st.titleSize, color: st.titleColor || undefined }}>
        {slide.title || '演示文稿'}
      </h1>
      {slide.subtitle && (
        <p className="ppt-sub" style={{ color: st.bodyColor || undefined }}>{slide.subtitle}</p>
      )}
      <div className="ppt-hero-line" />
      <div className="ppt-brand">AI PPT Studio</div>
    </div>
  )
}

function ContentSlide({ slide, st }) {
  return (
    <div className="ppt-slide-content">
      <div className="ppt-header">
        <span className="ppt-header-mark" />
        <h2 style={{ fontSize: st.titleSize, color: st.titleColor || undefined }}>{slide.title}</h2>
      </div>
      {slide.subtitle && <p className="ppt-kicker" style={{ color: st.bodyColor || undefined }}>{slide.subtitle}</p>}
      <div className="ppt-body">
        <Bullets
          items={slide.bullets}
          accent="var(--ppt-accent)"
          fontSize={st.bodySize}
          lineHeight={st.lineHeight}
          gap={st.bulletGap}
          color={st.bodyColor || undefined}
        />
      </div>
    </div>
  )
}

function SectionSlide({ slide, st }) {
  return (
    <div className="ppt-slide-content ppt-center">
      <span className="ppt-section-bar" />
      <h1 className="ppt-section-title" style={{ fontSize: st.titleSize, color: st.titleColor || undefined }}>
        {slide.title}
      </h1>
      <div className="ppt-hero-line ppt-hero-line--accent2" />
      {slide.subtitle && (
        <p className="ppt-sub" style={{ color: st.bodyColor || undefined }}>{slide.subtitle}</p>
      )}
    </div>
  )
}

function TwoColumnSlide({ slide, st }) {
  return (
    <div className="ppt-slide-content">
      <div className="ppt-header">
        <span className="ppt-header-mark" />
        <h2 style={{ fontSize: st.titleSize, color: st.titleColor || undefined }}>{slide.title}</h2>
      </div>
      <div className="ppt-cols">
        <div className="ppt-col">
          <div className="ppt-col-label" style={{ color: 'var(--ppt-accent)' }}>要点</div>
          <Bullets
            items={slide.bullets}
            accent="var(--ppt-accent)"
            fontSize={st.bodySize}
            lineHeight={st.lineHeight}
            gap={st.bulletGap}
            color={st.bodyColor || undefined}
          />
        </div>
        <div className="ppt-col">
          <div className="ppt-col-label" style={{ color: 'var(--ppt-accent2)' }}>对比</div>
          <Bullets
            items={slide.right}
            accent="var(--ppt-accent2)"
            fontSize={st.bodySize}
            lineHeight={st.lineHeight}
            gap={st.bulletGap}
            color={st.bodyColor || undefined}
          />
        </div>
      </div>
    </div>
  )
}

function QuoteSlide({ slide, st }) {
  return (
    <div className="ppt-slide-content ppt-center">
      <Decoration />
      <div className="ppt-quote-mark">“</div>
      <blockquote
        className="ppt-quote"
        style={{ fontSize: st.bodySize, lineHeight: st.lineHeight, color: st.bodyColor || undefined }}
      >
        {slide.quote || slide.title}
      </blockquote>
      {slide.author && (
        <div className="ppt-quote-author" style={{ color: st.bodyColor || undefined }}>—— {slide.author}</div>
      )}
    </div>
  )
}

function ClosingSlide({ slide, st }) {
  return (
    <div className="ppt-slide-content ppt-center">
      <Decoration kind="blob" />
      <h1 className="ppt-hero" style={{ fontSize: st.titleSize, color: st.titleColor || undefined }}>
        {slide.title || '谢谢观看'}
      </h1>
      {slide.subtitle && (
        <p className="ppt-sub" style={{ color: st.bodyColor || undefined }}>{slide.subtitle}</p>
      )}
    </div>
  )
}
