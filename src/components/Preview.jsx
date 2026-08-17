// 大图预览舞台 + 缩略图胶片条
import SlideView from './SlideView.jsx'
import { useScale } from '../hooks/useScale.js'
import { CANVAS_W, CANVAS_H } from '../lib/themes.js'

export default function Preview({ deck, index, onChangeIndex }) {
  const [stageRef, scale] = useScale(CANVAS_W, CANVAS_H)
  const slides = deck.slides
  const total = slides.length

  const go = (d) => onChangeIndex((index + d + total) % total)

  return (
    <div className="preview">
      <div className="preview-stage" ref={stageRef}>
        {slides[index] ? (
          <div
            className="preview-scaled"
            style={{
              width: CANVAS_W,
              height: CANVAS_H,
              transform: `translate(-50%, -50%) scale(${scale})`,
            }}
          >
            <SlideView slide={slides[index]} themeId={deck.theme} index={index + 1} total={total} />
          </div>
        ) : (
          <div className="preview-empty">暂无幻灯片</div>
        )}
        {total > 1 && (
          <>
            <button className="stage-nav stage-nav--prev" onClick={() => go(-1)} aria-label="上一页">‹</button>
            <button className="stage-nav stage-nav--next" onClick={() => go(1)} aria-label="下一页">›</button>
          </>
        )}
        <div className="stage-counter">
          {index + 1} / {total}
        </div>
      </div>

      {total > 1 && (
        <div className="filmstrip">
          {slides.map((s, i) => (
            <button
              key={s.id}
              className={`filmstrip-item ${i === index ? 'is-active' : ''}`}
              onClick={() => onChangeIndex(i)}
              title={s.title}
            >
              <Thumb slide={s} themeId={deck.theme} />
              <span>{i + 1}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function Thumb({ slide, themeId }) {
  const W = 160
  const H = 90
  return (
    <div className="thumb-box" style={{ width: W, height: H }}>
      <div
        style={{
          width: CANVAS_W,
          height: CANVAS_H,
          transform: `scale(${W / CANVAS_W})`,
          transformOrigin: 'top left',
        }}
      >
        <SlideView slide={slide} themeId={themeId} />
      </div>
    </div>
  )
}
