import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import InputPanel from './components/InputPanel.jsx'
import SettingsModal from './components/SettingsModal.jsx'
import Editor from './components/Editor.jsx'
import Preview from './components/Preview.jsx'
import SlideView from './components/SlideView.jsx'
import { generateSlidesFromText } from './lib/ai.js'
import { generateLocally } from './lib/fallback.js'
import { exportPptx } from './lib/exportPptx.js'
import { THEMES } from './lib/themes.js'
import { loadSettings, saveSettings, activeConfig, LS_SETTINGS } from './lib/settings.js'

const LS_DECK = 'ai-ppt-studio:deck'

function loadDeck() {
  try {
    const d = JSON.parse(localStorage.getItem(LS_DECK) || 'null')
    return d && Array.isArray(d.slides) ? d : null
  } catch {
    return null
  }
}

export default function App() {
  const [settings, setSettings] = useState(loadSettings)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [presetProvider, setPresetProvider] = useState(null)
  const [text, setText] = useState('')
  const [deck, setDeck] = useState(loadDeck)
  const [index, setIndex] = useState(0)
  const [tab, setTab] = useState('input')
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [testState, setTestState] = useState(null)
  const [testBusy, setTestBusy] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const [selectedPath, setSelectedPath] = useState(null)
  const [editingPath, setEditingPath] = useState(null)
  const abortRef = useRef(null)
  const slideRef = useRef(null)

  useEffect(() => {
    slideRef.current = deck?.slides?.[index] || null
  }, [deck, index])

  const active = useMemo(() => activeConfig(settings), [settings])

  // 持久化
  useEffect(() => { saveSettings(settings) }, [settings])
  useEffect(() => {
    try {
      if (deck) localStorage.setItem(LS_DECK, JSON.stringify(deck))
      else localStorage.removeItem(LS_DECK)
    } catch {}
  }, [deck])

  // 切换页面时清除选中/编辑状态
  useEffect(() => {
    setSelectedPath(null)
    setEditingPath(null)
  }, [index])

  // 幻灯片操作（必须先于 commitEdit 声明）
  const updateSlide = useCallback((id, patch) => {
    setDeck((d) => (d ? { ...d, slides: d.slides.map((s) => (s.id === id ? { ...s, ...patch } : s)) } : d))
  }, [])

  // 画布选中/就地编辑（PowerPoint 风格）
  const commitEdit = useCallback((path, value) => {
    setEditingPath(null)
    if (!slideRef.current) return
    const s = slideRef.current
    if (path === 'title') updateSlide(s.id, { title: value })
    else if (path === 'subtitle') updateSlide(s.id, { subtitle: value })
    else if (path === 'quote') updateSlide(s.id, { quote: value })
    else if (path === 'author') updateSlide(s.id, { author: value })
    else {
      const m = path.match(/^(bullets|right)\.(\d+)$/)
      if (m) {
        const key = m[1]
        const i = Number(m[2])
        const list = [...(s[key] || [])]
        if (i < list.length) {
          if (value) list[i] = value
          else list.splice(i, 1) // 清空则删除该要点
          updateSlide(s.id, { [key]: list })
        }
      }
    }
  }, [updateSlide])

  const deleteSelectedEl = useCallback(() => {
    const s = slideRef.current
    if (!s || editingPath) return
    const m = selectedPath?.match(/^(bullets|right)\.(\d+)$/)
    if (!m) return
    const key = m[1]
    const i = Number(m[2])
    const list = [...(s[key] || [])]
    if (i < list.length) {
      list.splice(i, 1)
      updateSlide(s.id, { [key]: list })
    }
    setSelectedPath(null)
  }, [selectedPath, editingPath, updateSlide])

  // 键盘翻页 + 选中元素删除
  useEffect(() => {
    const onKey = (e) => {
      if (!deck) return
      const inField = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)
      if (inField || editingPath) return
      if (e.key === 'Delete' || e.key === 'Backspace') {
        deleteSelectedEl()
        return
      }
      if (e.key === 'ArrowRight' || e.key === 'PageDown') setIndex((i) => (i + 1) % deck.slides.length)
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') setIndex((i) => (i - 1 + deck.slides.length) % deck.slides.length)
      if (e.key === 'Escape') {
        setFullscreen(false)
        setSelectedPath(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [deck, editingPath, deleteSelectedEl])

  // 生成
  const runGenerate = useCallback(async (useAI) => {
    if (!text.trim()) return
    // 快捷引导：走 AI 但没配 Key 时，直接弹出配置框
    if (useAI && !active?.apiKey) {
      setPresetProvider(null)
      setSettingsOpen(true)
      setStatus('⚠️ 使用 AI 生成前需要先配置 API Key（或点「本地生成」）')
      return
    }
    setBusy(true)
    setError('')
    setStatus(useAI ? '准备生成…' : '正在本地解析文字…')
    const controller = new AbortController()
    abortRef.current = controller
    try {
      const result = useAI
        ? await generateSlidesFromText({ ...active, text, onStatus: setStatus, signal: controller.signal })
        : generateLocally(text)
      setDeck({ ...result, theme: deck?.theme || 'ocean' })
      setIndex(0)
      setTab('edit')
      setStatus(useAI ? `✅ 生成完成，共 ${result.slides.length} 页` : `✅ 本地生成完成，共 ${result.slides.length} 页`)
    } catch (err) {
      if (err.name === 'AbortError') return
      setError(err.message || String(err))
      setStatus('')
    } finally {
      setBusy(false)
      abortRef.current = null
    }
  }, [text, active, deck?.theme])

  // 幻灯片操作
  const addSlide = useCallback(() => {
    setDeck((d) => {
      if (!d) return d
      const pos = Math.min(index + 1, d.slides.length)
      const s = {
        id: `s${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        layout: 'content', title: '新页面', subtitle: '', bullets: ['新要点'], right: [], quote: '', author: '', notes: '',
      }
      const slides = [...d.slides.slice(0, pos), s, ...d.slides.slice(pos)]
      setIndex(pos)
      return { ...d, slides }
    })
  }, [index])

  const deleteSlide = useCallback((id) => {
    setDeck((d) => {
      if (!d || d.slides.length <= 1) return d
      const pos = d.slides.findIndex((s) => s.id === id)
      const slides = d.slides.filter((s) => s.id !== id)
      setIndex(Math.max(0, Math.min(pos, slides.length - 1)))
      return { ...d, slides }
    })
  }, [])

  const duplicateSlide = useCallback((id) => {
    setDeck((d) => {
      if (!d) return d
      const pos = d.slides.findIndex((s) => s.id === id)
      const copy = { ...d.slides[pos], id: `${id}_copy_${Date.now()}` }
      const slides = [...d.slides.slice(0, pos + 1), copy, ...d.slides.slice(pos + 1)]
      setIndex(pos + 1)
      return { ...d, slides }
    })
  }, [])

  const moveSlide = useCallback((id, dir) => {
    setDeck((d) => {
      if (!d) return d
      const pos = d.slides.findIndex((s) => s.id === id)
      const to = pos + dir
      if (to < 0 || to >= d.slides.length) return d
      const slides = [...d.slides]
      ;[slides[pos], slides[to]] = [slides[to], slides[pos]]
      setIndex(to)
      return { ...d, slides }
    })
  }, [])

  const setTheme = useCallback((t) => setDeck((d) => (d ? { ...d, theme: t } : d)), [])

  // 把某页的排版覆盖项应用到所有页
  const applyStyleAll = useCallback((patch) => {
    setDeck((d) => (d ? { ...d, slides: d.slides.map((s) => ({ ...s, style: { ...(s.style || {}), ...patch } })) } : d))
  }, [])

  // 连接测试（对指定配置）
  const testConnection = useCallback(async (cfg) => {
    if (!cfg) return
    setTestBusy(true)
    setTestState({ ok: null, msg: '测试中…' })
    try {
      const base = (cfg.apiBase || '').trim().replace(/\/+$/, '')
      if (!base) throw new Error('请先填写接口地址')
      if (!cfg.apiKey) throw new Error('请先填写 API Key')
      if (!cfg.model) throw new Error('请先填写模型名称')
      const res = await fetch(`${base}/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${cfg.apiKey}` },
        body: JSON.stringify({ model: cfg.model, max_tokens: 1, messages: [{ role: 'user', content: 'ping' }] }),
      })
      if (res.ok) {
        setTestState({ ok: true, msg: '✅ 连接成功，模型可用' })
      } else {
        const data = await res.json().catch(() => ({}))
        setTestState({ ok: false, msg: `❌ HTTP ${res.status}：${data?.error?.message || '请求被拒绝'}` })
      }
    } catch (err) {
      setTestState({ ok: false, msg: `❌ ${err.message}` })
    } finally {
      setTestBusy(false)
    }
  }, [])

  // 导出
  const doExport = useCallback(async () => {
    if (!deck) return
    setStatus('正在生成 PPTX 文件…')
    try {
      const safe = (deck.title || '演示文稿').replace(/[\\/:*?"<>|]/g, '_')
      await exportPptx(deck, `${safe}.pptx`)
      setStatus('✅ PPTX 已下载')
    } catch (err) {
      setError(`导出失败：${err.message}`)
      setStatus('')
    }
  }, [deck])

  const slide = deck?.slides?.[index]
  const canMove = useMemo(
    () => (deck ? { up: index > 0, down: index < deck.slides.length - 1 } : null),
    [deck, index],
  )

  return (
    <div className="app">
      <header className="toolbar">
        <div className="toolbar-brand">
          <span className="logo">◆</span>
          <div>
            <h1>AI PPT Studio</h1>
            <p>文字一键生成演示文稿</p>
          </div>
        </div>

        <div className="toolbar-center">
          <input
            className="deck-title"
            value={deck?.title || ''}
            onChange={(e) => setDeck((d) => (d ? { ...d, title: e.target.value } : d))}
            placeholder={deck ? '演示标题' : '先生成后再命名'}
            disabled={!deck}
          />
        </div>

        <div className="toolbar-actions">
          {deck && (
            <>
              <select className="theme-select" value={deck.theme} onChange={(e) => setTheme(e.target.value)} title="主题">
                {THEMES.map((t) => (
                  <option key={t.id} value={t.id}>🎨 {t.name}</option>
                ))}
              </select>
              <button className="btn btn-ghost" onClick={() => setFullscreen(true)} disabled={!deck} title="全屏预览 (Esc 退出)">⛶ 放映</button>
              <button className="btn btn-primary" onClick={doExport} title="下载 .pptx 文件">⬇ 导出 PPTX</button>
            </>
          )}
        </div>
      </header>

      <main className="main">
        <aside className="side">
          <div className="tabs">
            <button className={`tab ${tab === 'input' ? 'is-active' : ''}`} onClick={() => setTab('input')}>输入</button>
            <button className={`tab ${tab === 'edit' ? 'is-active' : ''}`} onClick={() => setTab('edit')} disabled={!deck}>
              编辑{deck ? ` (${deck.slides.length})` : ''}
            </button>
          </div>

          <div className="side-body">
            {tab === 'input' ? (
              <InputPanel
                text={text}
                onTextChange={setText}
                activeConfig={active}
                onOpenSettings={(pid) => {
                  setPresetProvider(pid)
                  setSettingsOpen(true)
                }}
                onQuickConfig={(pid) => {
                  setPresetProvider(pid)
                  setSettingsOpen(true)
                }}
                onGenerateAI={() => runGenerate(true)}
                onGenerateLocal={() => runGenerate(false)}
                busy={busy}
                status={status}
                hasDeck={!!deck}
              />
            ) : deck ? (
              <>
                <button className="btn btn-secondary btn-block" onClick={addSlide}>＋ 新增幻灯片</button>
                <Editor
                  slide={slide}
                  themeId={deck.theme}
                  onChange={updateSlide}
                  onDelete={deleteSlide}
                  onDuplicate={duplicateSlide}
                  onMove={moveSlide}
                  canMove={canMove}
                  onApplyAll={applyStyleAll}
                  selectedPath={selectedPath}
                />
              </>
            ) : (
              <div className="editor-empty">请先在「输入」页签生成演示文稿</div>
            )}
          </div>

          {error && (
            <div className="error-banner">
              <span>⚠️ {error}</span>
              <button onClick={() => setError('')}>×</button>
            </div>
          )}
        </aside>

        <section className="stage-area">
          {deck ? (
            <Preview
              deck={deck}
              index={index}
              onChangeIndex={setIndex}
              interactive={tab === 'edit'}
              selectedPath={selectedPath}
              editingPath={editingPath}
              onSelect={(p) => { setSelectedPath(p); setEditingPath(null) }}
              onStartEdit={(p) => { setSelectedPath(p); setEditingPath(p) }}
              onCommitEdit={commitEdit}
              onCancelEdit={() => setEditingPath(null)}
            />
          ) : (
            <div className="stage-placeholder">
              <div className="ph-icon">🗂️</div>
              <h2>还没有演示文稿</h2>
              <p>在左侧粘贴文字，点击「✨ AI 生成 PPT」或「本地生成」，即可自动排版为幻灯片。</p>
            </div>
          )}
        </section>
      </main>

      {settingsOpen && (
        <SettingsModal
          settings={settings}
          presetProvider={presetProvider}
          onChange={(next) => {
            setSettings(next)
            setSettingsOpen(false)
            setTestState(null)
          }}
          onClose={() => {
            setSettingsOpen(false)
            setTestState(null)
          }}
          onTest={testConnection}
          testState={testState}
          testBusy={testBusy}
        />
      )}

      {fullscreen && deck && (
        <div className="fullscreen" onClick={() => setFullscreen(false)}>
          <div className="fs-stage" onClick={(e) => e.stopPropagation()}>
            <SlideView slide={slide} themeId={deck.theme} index={index + 1} total={deck.slides.length} />
            <div className="fs-nav">
              <button className="btn btn-ghost" onClick={() => setIndex((i) => (i - 1 + deck.slides.length) % deck.slides.length)}>‹ 上一页</button>
              <span>{index + 1} / {deck.slides.length}</span>
              <button className="btn btn-ghost" onClick={() => setIndex((i) => (i + 1) % deck.slides.length)}>下一页 ›</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
