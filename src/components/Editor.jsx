// 单页编辑器：排版工具栏 + 内容编辑（画布选中的元素会联动高亮对应字段）
import { LAYOUTS } from '../lib/themes.js'
import FormatToolbar from './FormatToolbar.jsx'

const fieldActive = (selectedPath, key) => {
  if (!selectedPath) return false
  if (selectedPath === key) return true
  return key === 'bullets' ? selectedPath.startsWith('bullets.') : key === 'right' ? selectedPath.startsWith('right.') : false
}

export default function Editor({ slide, themeId, onChange, onDelete, onDuplicate, onMove, canMove, onApplyAll, selectedPath }) {
  if (!slide) return <div className="editor-empty">请选择左侧缩略图或上方胶片条中的一页进行编辑</div>

  const set = (patch) => onChange(slide.id, patch)
  const setStyle = (patch) => set({ style: { ...(slide.style || {}), ...patch } })

  return (
    <div className="editor">
      <FormatToolbar
        slide={slide}
        themeId={themeId}
        onChange={setStyle}
        onApplyAll={() => onApplyAll && onApplyAll(slide.style || {})}
        onReset={() => set({ style: {} })}
      />

      <div className="editor-head">
        <select value={slide.layout} onChange={(e) => set({ layout: e.target.value })}>
          {LAYOUTS.map((l) => (
            <option key={l.id} value={l.id}>{l.name}</option>
          ))}
        </select>
        <div className="editor-actions">
          {canMove?.up && <button className="btn btn-ghost" onClick={() => onMove(slide.id, -1)} title="上移">↑</button>}
          {canMove?.down && <button className="btn btn-ghost" onClick={() => onMove(slide.id, 1)} title="下移">↓</button>}
          <button className="btn btn-ghost" onClick={() => onDuplicate(slide.id)} title="复制本页">⧉</button>
          <button className="btn btn-danger" onClick={() => onDelete(slide.id)} title="删除本页">🗑</button>
        </div>
      </div>

      <Field label="标题" active={fieldActive(selectedPath, 'title')}>
        <input value={slide.title} onChange={(e) => set({ title: e.target.value })} placeholder="幻灯片标题" />
      </Field>

      {slide.layout !== 'quote' && (
        <Field label="副标题（封面 / 章节 / 结尾页展示）" active={fieldActive(selectedPath, 'subtitle')}>
          <input value={slide.subtitle} onChange={(e) => set({ subtitle: e.target.value })} placeholder="可选" />
        </Field>
      )}

      {(slide.layout === 'content' || slide.layout === 'twoColumn' || slide.layout === 'section') && (
        <Field label="要点内容（每行一条）" active={fieldActive(selectedPath, 'bullets')}>
          <textarea
            rows={6}
            value={(slide.bullets || []).join('\n')}
            onChange={(e) => set({ bullets: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean) })}
            placeholder={'每行输入一条要点'}
          />
        </Field>
      )}

      {slide.layout === 'twoColumn' && (
        <Field label="右栏 · 对比内容（每行一条）" active={fieldActive(selectedPath, 'right')}>
          <textarea
            rows={5}
            value={(slide.right || []).join('\n')}
            onChange={(e) => set({ right: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean) })}
            placeholder={'每行输入一条对比要点'}
          />
        </Field>
      )}

      {slide.layout === 'quote' && (
        <>
          <Field label="金句原文" active={fieldActive(selectedPath, 'quote')}>
            <textarea rows={3} value={slide.quote} onChange={(e) => set({ quote: e.target.value })} placeholder="引用或核心观点" />
          </Field>
          <Field label="出处 / 作者" active={fieldActive(selectedPath, 'author')}>
            <input value={slide.author} onChange={(e) => set({ author: e.target.value })} placeholder="可选" />
          </Field>
        </>
      )}

      <Field label="演讲者备注（导出到 PPTX 演讲者备注）">
        <textarea rows={2} value={slide.notes} onChange={(e) => set({ notes: e.target.value })} placeholder="本页讲解要点，可选" />
      </Field>
    </div>
  )
}

function Field({ label, children, active }) {
  return (
    <label className={`field ${active ? 'is-selected' : ''}`}>
      <span className="field-label">{label}</span>
      {children}
    </label>
  )
}
