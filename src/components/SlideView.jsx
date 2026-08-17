// 单页幻灯片渲染器：以 960x540 固定坐标空间渲染，由外层按需缩放
// interactive 模式：单击选中文字元素、双击就地编辑（PowerPoint 风格）
import { useEffect, useRef } from 'react'
import { CANVAS_W, CANVAS_H, getTheme } from '../lib/themes.js'
import { effectiveStyle } from '../lib/styles.js'

export default function SlideView({
  slide, themeId, index, total,
  interactive = false, selectedPath = null, editingPath = null,
  onSelect, onStartEdit, onCommitEdit, onCancelEdit,
}) {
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

  const el = {
    interactive, selectedPath, editingPath, onSelect, onStartEdit, onCommitEdit, onCancelEdit,
  }

  return (
    <div className="slide-view" style={{ width: CANVAS_W, height: CANVAS_H, ...vars, background: 'var(--ppt-bg)', color: 'var(--ppt-fg)' }}>
      {renderBody(slide, st, el)}
      <div className="slide-footer">
        <span>{slide.notes ? '📝 有备注' : ''}</span>
        <span>{total ? `${index} / ${total}` : ''}</span>
      </div>
    </div>
  )
}

function renderBody(slide, st, el) {
  switch (slide.layout) {
    case 'title':
      return <TitleSlide slide={slide} st={st} el={el} />
    case 'section':
      return <SectionSlide slide={slide} st={st} el={el} />
    case 'twoColumn':
      return <TwoColumnSlide slide={slide} st={st} el={el} />
    case 'quote':
      return <QuoteSlide slide={slide} st={st} el={el} />
    case 'closing':
      return <ClosingSlide slide={slide} st={st} el={el} />
    default:
      return <ContentSlide slide={slide} st={st} el={el} />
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

// 就地编辑输入框（非受控：挂载时初始化，失焦/回车提交，Esc 取消）
function EditableInput({ value, onCommit, onCancel }) {
  const ref = useRef(null)
  const cancelled = useRef(false)

  useEffect(() => {
    const el = ref.current
    el.textContent = value
    el.focus()
    try {
      const range = document.createRange()
      range.selectNodeContents(el)
      const sel = window.getSelection()
      sel.removeAllRanges()
      sel.addRange(range)
    } catch {}
  }, [])

  const commit = () => {
    if (!cancelled.current) onCommit((ref.current?.textContent || '').trim())
  }

  return (
    <span
      ref={ref}
      contentEditable
      suppressContentEditableWarning
      className="ppt-editable-input"
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') { e.preventDefault(); ref.current.blur() }
        else if (e.key === 'Escape') { cancelled.current = true; onCancel() }
      }}
    />
  )
}

// 可交互的文字元素：单击选中、双击就地编辑
function EditableText({ path, value, tag: Tag = 'span', className, style, el }) {
  const editing = el.editingPath === path
  return (
    <Tag
      className={`${className || ''} ${el.interactive ? 'ppt-editable' : ''} ${el.interactive && el.selectedPath === path ? 'ppt-selected' : ''}`}
      style={style}
      onClick={el.interactive ? (e) => { e.stopPropagation(); el.onSelect(path) } : undefined}
      onDoubleClick={el.interactive ? (e) => { e.stopPropagation(); el.onStartEdit(path) } : undefined}
      title={el.interactive ? '单击选中 · 双击编辑' : undefined}
    >
      {editing ? <EditableInput value={value} onCommit={(v) => el.onCommitEdit(path, v)} onCancel={el.onCancelEdit} /> : value}
    </Tag>
  )
}

function Bullets({ items, pathPrefix, accent, fontSize, lineHeight, gap, color, el }) {
  if (!items || !items.length) return null
  return (
    <ul className="ppt-bullets" style={{ ['--bullet-accent']: accent, gap, color }}>
      {items.map((b, i) => {
        const path = `${pathPrefix}.${i}`
        const editing = el.editingPath === path
        return (
          <li
            key={i}
            style={{ fontSize, lineHeight }}
            className={`${el.interactive ? 'ppt-editable' : ''} ${el.interactive && el.selectedPath === path ? 'ppt-selected' : ''}`}
            onClick={el.interactive ? (e) => { e.stopPropagation(); el.onSelect(path) } : undefined}
            onDoubleClick={el.interactive ? (e) => { e.stopPropagation(); el.onStartEdit(path) } : undefined}
            title={el.interactive ? '单击选中 · 双击编辑 · Delete 删除' : undefined}
          >
            {editing ? <EditableInput value={b} onCommit={(v) => el.onCommitEdit(path, v)} onCancel={el.onCancelEdit} /> : b}
          </li>
        )
      })}
    </ul>
  )
}

function TitleSlide({ slide, st, el }) {
  return (
    <div className="ppt-slide-content ppt-center">
      <Decoration />
      <EditableText
        path="title" value={slide.title || '演示文稿'} tag="h1" className="ppt-hero" el={el}
        style={{ fontSize: st.titleSize, color: st.titleColor || undefined }}
      />
      {slide.subtitle && (
        <EditableText
          path="subtitle" value={slide.subtitle} tag="p" className="ppt-sub" el={el}
          style={{ color: st.bodyColor || undefined }}
        />
      )}
      <div className="ppt-hero-line" />
      <div className="ppt-brand">AI PPT Studio</div>
    </div>
  )
}

function ContentSlide({ slide, st, el }) {
  return (
    <div className="ppt-slide-content">
      <div className="ppt-header">
        <span className="ppt-header-mark" />
        <EditableText
          path="title" value={slide.title} tag="h2" el={el}
          style={{ fontSize: st.titleSize, color: st.titleColor || undefined }}
        />
      </div>
      {slide.subtitle && (
        <EditableText
          path="subtitle" value={slide.subtitle} tag="p" className="ppt-kicker" el={el}
          style={{ color: st.bodyColor || undefined }}
        />
      )}
      <div className="ppt-body">
        <Bullets
          items={slide.bullets} pathPrefix="bullets" accent="var(--ppt-accent)" el={el}
          fontSize={st.bodySize} lineHeight={st.lineHeight} gap={st.bulletGap} color={st.bodyColor || undefined}
        />
      </div>
    </div>
  )
}

function SectionSlide({ slide, st, el }) {
  return (
    <div className="ppt-slide-content ppt-center">
      <span className="ppt-section-bar" />
      <EditableText
        path="title" value={slide.title} tag="h1" className="ppt-section-title" el={el}
        style={{ fontSize: st.titleSize, color: st.titleColor || undefined }}
      />
      <div className="ppt-hero-line ppt-hero-line--accent2" />
      {slide.subtitle && (
        <EditableText
          path="subtitle" value={slide.subtitle} tag="p" className="ppt-sub" el={el}
          style={{ color: st.bodyColor || undefined }}
        />
      )}
    </div>
  )
}

function TwoColumnSlide({ slide, st, el }) {
  return (
    <div className="ppt-slide-content">
      <div className="ppt-header">
        <span className="ppt-header-mark" />
        <EditableText
          path="title" value={slide.title} tag="h2" el={el}
          style={{ fontSize: st.titleSize, color: st.titleColor || undefined }}
        />
      </div>
      <div className="ppt-cols">
        <div className="ppt-col">
          <div className="ppt-col-label" style={{ color: 'var(--ppt-accent)' }}>要点</div>
          <Bullets
            items={slide.bullets} pathPrefix="bullets" accent="var(--ppt-accent)" el={el}
            fontSize={st.bodySize} lineHeight={st.lineHeight} gap={st.bulletGap} color={st.bodyColor || undefined}
          />
        </div>
        <div className="ppt-col">
          <div className="ppt-col-label" style={{ color: 'var(--ppt-accent2)' }}>对比</div>
          <Bullets
            items={slide.right} pathPrefix="right" accent="var(--ppt-accent2)" el={el}
            fontSize={st.bodySize} lineHeight={st.lineHeight} gap={st.bulletGap} color={st.bodyColor || undefined}
          />
        </div>
      </div>
    </div>
  )
}

function QuoteSlide({ slide, st, el }) {
  return (
    <div className="ppt-slide-content ppt-center">
      <Decoration />
      <div className="ppt-quote-mark">“</div>
      <EditableText
        path="quote" value={slide.quote || slide.title} tag="blockquote" className="ppt-quote" el={el}
        style={{ fontSize: st.bodySize, lineHeight: st.lineHeight, color: st.bodyColor || undefined }}
      />
      {slide.author && (
        <EditableText
          path="author" value={slide.author} tag="div" className="ppt-quote-author" el={el}
          style={{ color: st.bodyColor || undefined }}
        />
      )}
    </div>
  )
}

function ClosingSlide({ slide, st, el }) {
  return (
    <div className="ppt-slide-content ppt-center">
      <Decoration kind="blob" />
      <EditableText
        path="title" value={slide.title || '谢谢观看'} tag="h1" className="ppt-hero" el={el}
        style={{ fontSize: st.titleSize, color: st.titleColor || undefined }}
      />
      {slide.subtitle && (
        <EditableText
          path="subtitle" value={slide.subtitle} tag="p" className="ppt-sub" el={el}
          style={{ color: st.bodyColor || undefined }}
        />
      )}
    </div>
  )
}
