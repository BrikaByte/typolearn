import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createSession, elapsed, finish, input, pause, resume, stats, type Session } from '../engine/session.ts'
import { applyRules } from '../engine/rules.ts'
import { direction, extendGraphemes, graphemes, matches } from '../engine/text.ts'
import type { Run } from '../content/runs.ts'
import { keyFor, pickLayout } from '../content/keyboards.ts'
import { setSettings, useData } from '../stats/store.ts'
import { Icon } from './Icon.tsx'
import { KeyStage } from './Hands.tsx'
import { highlight } from './highlight.ts'
import { useT } from './i18n.ts'
import { keySound } from './sound.ts'

interface Props {
  run: Run
  onFinish: (s: Session) => void
  onRestart: () => void
  onExit: () => void
  /** more text to append when a timed test is about to run out of passage */
  more?: () => string | null
  /** extra guidance under the text (the Academy's hands and keyboard) */
  aside?: (s: Session) => React.ReactNode
}

const DURATIONS = [15, 30, 60, 120]
const STREAM_AHEAD = 120 // graphemes left before more text is appended

const leadingWs = (t: string[], i: number) => {
  let s = ''
  while (i < t.length && (t[i] === ' ' || t[i] === '\t')) s += t[i++]
  return s
}

/** Kept memoized so typing (which does not change `spans`) does not reconcile thousands of spans. */
const Words = memo(function Words({ spans, innerRef }: { spans: React.ReactNode[]; innerRef: React.RefObject<HTMLDivElement | null> }) {
  return <div ref={innerRef} className="words" aria-hidden>{spans}</div>
})

export function TypingTest({ run, onFinish, onRestart, onExit, more, aside }: Props) {
  const { settings } = useData()
  const t = useT()
  const [text, setText] = useState(run.text)
  const [target, setTarget] = useState(() => graphemes(run.text))
  const [tokens, setTokens] = useState<string[] | null>(() => (run.code ? highlight(run.text, run.code) : null))
  const [session, setSession] = useState(() => createSession(target))
  const ref = useRef(session)
  ref.current = session
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLDivElement>(null)
  const caretRef = useRef<HTMLDivElement>(null)
  const shown = useRef<string[]>([])
  const [focused, setFocused] = useState(true)
  const [mouseMoved, setMouseMoved] = useState(false)
  const [tickAt, tick] = useState(0)
  const dir = run.code ? 'ltr' : direction(text)
  const block = !!run.code || !!run.multiline // keeps line breaks: Tab indents, Enter can auto-indent
  const layout = useMemo(() => pickLayout(settings.layout, run.code ? 'en' : run.lang), [settings.layout, run.code, run.lang])
  const keyOf = useMemo(() => keyFor(layout), [layout])
  // Daily challenges ignore the test-mode setting: their own limit means "beat the clock".
  const fixed = !!run.daily || !!run.academy // set by the run: no mode bar, its own time limit
  const limitMs = fixed ? (run.timeLimit ?? 0) * 1000 : settings.testMode === 'time' ? settings.duration * 1000 : 0
  const stream = !fixed && settings.testMode === 'time' && !!more

  // Rendered once per text; typing only flips classes on the spans that changed (see layout effect).
  // Appending keeps the old elements and only creates the new tail, so a long timed run stays linear.
  const spanList = useRef<React.ReactNode[]>([])
  const spans = useMemo(() => {
    if (target.length < spanList.current.length) spanList.current = []
    if (target.length === spanList.current.length) return spanList.current
    const next = spanList.current.length ? spanList.current.slice() : []
    for (let i = next.length; i < target.length; i++) {
      const g = target[i]
      next.push(
        <span key={i} className={`ch${tokens?.[i] ? ' t-' + tokens[i] : ''}${g === ' ' || g === '\t' ? ' ws' : ''}`}>
          {g === '\n' ? '↵\n' : g}
        </span>,
      )
    }
    spanList.current = next
    return next
  }, [target, tokens])

  const sync = () => {
    const el = inputRef.current!
    const prev = ref.current
    // Append-only typing reuses the previous segmentation instead of re-segmenting the whole passage per key.
    let typed = extendGraphemes(prev.typed, el.value) ?? graphemes(el.value)
    if (typed.length > target.length) {
      typed = typed.slice(0, target.length)
      el.value = typed.join('')
    }
    const ruled = applyRules(prev.typed, typed, target, settings.stopOnError, settings.confidence)
    typed = ruled.typed
    if (ruled.blocked) {
      el.value = typed.join('')
      if (!settings.reduceMotion) boxRef.current?.animate(
        [{ transform: 'translateX(0)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(3px)' }, { transform: 'translateX(0)' }],
        { duration: 120 },
      )
    }
    const next = input(prev, typed, performance.now())
    if (next === prev) return
    const last = next.log[next.log.length - 1]
    if (settings.sound !== 'off' && next.log.length > prev.log.length) keySound(settings.sound, last.ok, settings.volume)
    setMouseMoved(false)
    setSession(next)
  }

  const insert = (text: string) => {
    inputRef.current!.value += text
    sync()
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const now = performance.now()
    if (e.key === 'Escape') {
      e.preventDefault()
      setSession((s) => (s.pausedAt !== null ? resume(s, now) : pause(s, now)))
    } else if (e.key === 'Enter' && e.shiftKey) {
      e.preventDefault()
      onRestart()
    } else if ((e.ctrlKey || e.metaKey) && (e.key === 'Backspace' || e.key === 'Delete')) {
      // Delete the word being typed, whichever of the two keys the platform uses.
      e.preventDefault()
      const el = inputRef.current!
      const cut = el.value.replace(/\s*\S+\s*$/, '')
      if (cut !== el.value) { el.value = cut; sync() }
    } else if (/^(Arrow|Home$|End$|Page)/.test(e.key)) {
      e.preventDefault() // the caret always stays at the end of what was typed
    } else if (block && e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault()
      insert(leadingWs(target, ref.current.typed.length) || '\t')
    } else if (block && e.key === 'Enter' && settings.autoIndent && target[ref.current.typed.length] === '\n') {
      e.preventDefault()
      insert('\n' + leadingWs(target, ref.current.typed.length + 1))
    }
  }

  useLayoutEffect(() => {
    const els = textRef.current!.children as HTMLCollectionOf<HTMLElement>
    const prev = shown.current
    const cur = session.typed
    let p = 0
    while (p < prev.length && p < cur.length && prev[p] === cur[p]) p++
    for (let i = p; i < Math.max(prev.length, cur.length); i++) {
      const ok = i < cur.length && matches(target[i], cur[i])
      els[i].classList.toggle('ok', ok)
      els[i].classList.toggle('err', i < cur.length && !ok)
    }
    shown.current = cur

    // Caret: before the next grapheme (its left edge in LTR, right edge in RTL), or after the last one.
    const box = boxRef.current!
    const end = cur.length >= target.length
    const el = els[end ? target.length - 1 : cur.length]
    const rects = el.getClientRects()
    const r = end ? rects[rects.length - 1] : rects[0]
    if (!r) return
    const b = box.getBoundingClientRect()
    const x = ((dir === 'rtl') !== end ? r.right : r.left) - b.left
    const y = r.top - b.top + box.scrollTop
    const caret = caretRef.current!
    caret.style.transform = `translate(${x - (dir === 'rtl' && settings.caret !== 'line' ? r.width : 0)}px, ${y}px)`
    caret.style.height = `${r.height}px`
    caret.style.setProperty('--w', `${Math.max(r.width, 8)}px`)
    const lh = parseFloat(getComputedStyle(textRef.current!).lineHeight) || r.height
    box.scrollTop = Math.max(0, y - lh * (block ? 4 : 1)) // keep the current line near the top
  }, [session.typed, target, dir, block, settings.caret, settings.fontSize, settings.font])

  // Timed tests never run out of text: append the next passage shortly before the end.
  useEffect(() => {
    if (!stream || session.endedAt !== null || target.length - session.typed.length > STREAM_AHEAD) return
    const extra = more!()
    if (!extra) return
    const add = (block ? '\n\n' : ' ') + extra
    const added = graphemes(add)
    setText((t) => t + add)
    setTarget((t) => [...t, ...added])
    const code = run.code
    if (code) setTokens((t) => [...(t ?? []), ...highlight(add, code)])
    setSession((s) => ({ ...s, target: [...s.target, ...added] })) // old spans keep their classes; no repaint needed
  }, [session.typed.length]) // eslint-disable-line react-hooks/exhaustive-deps

  const running = session.startedAt !== null && session.endedAt === null && session.pausedAt === null
  useEffect(() => {
    if (!running) return
    const id = setInterval(() => {
      if (limitMs && elapsed(ref.current, performance.now()) >= limitMs) setSession((s) => finish(s, performance.now()))
      else tick((n) => n + 1)
    }, 200)
    return () => clearInterval(id)
  }, [running, limitMs])

  useEffect(() => {
    if (session.endedAt !== null) onFinish(session)
  }, [session.endedAt]) // eslint-disable-line react-hooks/exhaustive-deps

  // A hidden tab is not typing time: pause on the way out, resume on the way back.
  // autoPaused keeps a manual Escape pause paused.
  const autoPaused = useRef(false)
  useEffect(() => {
    const onVisibility = () => {
      const s = ref.current
      if (document.hidden) {
        if (s.startedAt !== null && s.pausedAt === null && s.endedAt === null) {
          autoPaused.current = true
          setSession((x) => pause(x, performance.now()))
        }
      } else if (autoPaused.current) {
        autoPaused.current = false
        setSession((x) => resume(x, performance.now()))
      }
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  // Distraction-free: hide chrome while typing; moving the mouse brings it back.
  useEffect(() => {
    const hide = settings.distractionFree && running && !mouseMoved
    document.body.classList.toggle('typing', hide)
    return () => document.body.classList.remove('typing')
  }, [settings.distractionFree, running, mouseMoved])
  useEffect(() => {
    const move = () => setMouseMoved(true)
    window.addEventListener('mousemove', move)
    return () => window.removeEventListener('mousemove', move)
  }, [])

  // Typing anywhere on the page goes to the test.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const a = document.activeElement
      if (a === inputRef.current || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key.length === 1 && (!a || a === document.body)) inputRef.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const st = useMemo(() => stats(session, performance.now()), [session, tickAt])
  const secs = Math.floor(st.elapsedMs / 1000)
  const clock = limitMs ? Math.max(0, Math.ceil((limitMs - st.elapsedMs) / 1000)) : secs
  // Timed runs show the clock draining, not the typed-text share.
  const bar = limitMs ? Math.max(0, 1 - st.elapsedMs / limitMs) : st.progress
  const paused = session.pausedAt !== null
  const notStarted = session.startedAt === null
  const nextKey = session.typed.length < target.length ? keyOf(target[session.typed.length]) : undefined
  const setMode = (patch: Parameters<typeof setSettings>[0]) => (setSettings(patch), inputRef.current?.focus())

  return (
    <section className="test" aria-label={t('Typing test')}>
      <header className="test-meta fade-when-typing">
        <div className="test-title" dir="auto">{t(run.title)}</div>
        {run.subtitle && <div className="test-sub" dir="auto">{t(run.subtitle)}</div>}
      </header>

      {notStarted && !fixed && (
        <div className="mode-bar fade-when-typing" role="group" aria-label={t('Test length')}>
          <button className={settings.testMode === 'passage' ? 'on' : ''} aria-pressed={settings.testMode === 'passage'}
            onMouseDown={(e) => e.preventDefault()} onClick={() => setMode({ testMode: 'passage' })}>{t('text')}</button>
          <span className="mode-sep" aria-hidden />
          {DURATIONS.map((d) => {
            const on = settings.testMode === 'time' && settings.duration === d
            return <button key={d} className={on ? 'on' : ''} aria-pressed={on} onMouseDown={(e) => e.preventDefault()}
              onClick={() => setMode({ testMode: 'time', duration: d })}>{t('{n}s', { n: d })}</button>
          })}
          <label className={`mode-custom${settings.testMode === 'time' && !DURATIONS.includes(settings.duration) ? ' on' : ''}`}>
            <span className="sr-only">{t('Custom duration in seconds')}</span>
            <input type="number" min={5} max={3600} placeholder={t('custom')} defaultValue={DURATIONS.includes(settings.duration) ? '' : settings.duration}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); inputRef.current?.focus() } }}
              onChange={(e) => { const v = Math.round(Number(e.target.value)); if (v >= 5 && v <= 3600) setSettings({ testMode: 'time', duration: v }) }} />
            <span aria-hidden>s</span>
          </label>
        </div>
      )}
      {run.timeLimit && notStarted && <p className="mode-note fade-when-typing"><Icon name="clock" size={14} /> {t('Finish within {time}. The clock starts on your first key.', { time: `${Math.floor(run.timeLimit / 60)}:${String(run.timeLimit % 60).padStart(2, '0')}` })}</p>}

      <div className="live" aria-live="off">
        <span title={t('words per minute')}><b>{Math.round(st.wpm)}</b> {t('wpm')}</span>
        <span title={t('accuracy')}><b>{Math.round(st.accuracy)}</b>%</span>
        <span title={limitMs ? t('time left') : t('elapsed')}><b>{Math.floor(clock / 60)}:{String(clock % 60).padStart(2, '0')}</b></span>
        <span title={t('mistakes')}><b>{st.mistakes}</b> {t('err')}</span>
        <span className="live-progress" title={t('progress')}>{session.typed.length}/{target.length}</span>
      </div>
      <div className="progress" aria-hidden><div style={{ width: `${bar * 100}%` }} /></div>

      <div
        ref={boxRef}
        className={`words-box ${run.code ? 'code' : block ? 'prose block' : 'prose'} ${dir} err-${settings.errorStyle}${focused ? '' : ' blurred'}`}
        dir={dir}
        lang={run.code ? 'en' : run.lang}
        onMouseDown={(e) => (e.preventDefault(), inputRef.current?.focus())}
      >
        <div ref={caretRef} className={`caret caret-${settings.caret}${settings.smoothCaret ? ' smooth' : ''}${running ? '' : ' idle'}`} aria-hidden />
        <Words spans={spans} innerRef={textRef} />
        {!focused && !paused && <div className="overlay">{t('Click or press any key to continue')}</div>}
        {paused && (
          <div className="overlay paused">
            <div>{t('Paused')}</div>
            <div className="hint"><kbd>Esc</kbd> {t('resume')} · <kbd>Shift</kbd>+<kbd>Enter</kbd> {t('restart')}</div>
          </div>
        )}
      </div>
      {settings.showKeymap && !run.academy && nextKey && (
        <div className="next-key">
          <KeyStage layout={layout} target={nextKey} assist="minimal" />
        </div>
      )}
      {aside?.(session)}

      <textarea
        ref={inputRef}
        className="hidden-input"
        aria-label={t('Type the passage: {title}', { title: run.title })}
        autoFocus
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        dir={dir}
        lang={run.code ? 'en' : run.lang}
        onInput={(e) => !(e.nativeEvent as InputEvent).isComposing && sync()}
        onCompositionEnd={sync}
        onKeyDown={onKeyDown}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />

      <div className="test-actions fade-when-typing">
        <button className="ghost" onClick={onExit}><Icon name="back" size={16} /> {t('Back')}</button>
        <button className="ghost" onClick={onRestart} title={t('Restart (Shift+Enter)')}><Icon name="restart" size={16} /> {t('Restart')}</button>
        <button className="ghost" onClick={() => setSession((s) => (paused ? resume(s, performance.now()) : pause(s, performance.now())))} disabled={notStarted} title={t('Pause (Esc)')}>
          <Icon name={paused ? 'play' : 'pause'} size={16} /> {paused ? t('Resume') : t('Pause')}
        </button>
      </div>
      <p className="keys-hint fade-when-typing">
        <kbd>Esc</kbd> {t('pause')} · <kbd>Shift</kbd>+<kbd>Enter</kbd> {t('restart')}{block ? <> · <kbd>Tab</kbd> {t('indent')}</> : <> · <kbd>Tab</kbd> {t('then')} <kbd>Enter</kbd> {t('restart')}</>}
      </p>
    </section>
  )
}
