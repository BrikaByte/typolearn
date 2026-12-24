import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createSession, elapsed, finish, input, pause, paceAt, resume, stats, type Session } from '../engine/session.ts'
import { applyRules, lockEnd } from '../engine/rules.ts'
import { direction, extendGraphemes, graphemes, matches } from '../engine/text.ts'
import { textKey, type Run } from '../content/runs.ts'
import { keyFor, pickLayout } from '../content/keyboards.ts'
import { getData, setSettings, useData } from '../stats/store.ts'
import { Icon } from './Icon.tsx'
import { KeyStage, reducedMotion } from './Hands.tsx'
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
  const ghostRef = useRef<HTMLDivElement>(null)
  const lockRef = useRef<HTMLDivElement>(null)
  const lockAnim = useRef<Animation>(undefined)
  const [best] = useState(() => { const g = getData().ghosts[textKey(run) ?? '']; return Array.isArray(g?.pace) ? g : undefined })
  const shown = useRef<string[]>([])
  const [focused, setFocused] = useState(true)
  const [mouseMoved, setMouseMoved] = useState(false)
  const [caps, setCaps] = useState(false)
  const [held, setHeld] = useState(false) // paused by you, not because the page lost focus
  const [size, setSize] = useState('')
  const [tickAt, tick] = useState(0)
  const dir = run.code ? 'ltr' : direction(text)
  const block = !!run.code || !!run.multiline // keeps line breaks: Tab indents, Enter can auto-indent
  const layout = useMemo(() => pickLayout(settings.layout, run.code ? 'en' : run.lang), [settings.layout, run.code, run.lang])
  const keyOf = useMemo(() => keyFor(layout), [layout])
  // Daily challenges ignore the test-mode setting: their own limit means "beat the clock".
  const fixed = !!run.daily || !!run.academy // set by the run: no mode bar, its own time limit
  const limitMs = fixed ? (run.timeLimit ?? 0) * 1000 : settings.testMode === 'time' ? settings.duration * 1000 : 0
  const stream = !fixed && settings.testMode === 'time' && !!more
  const ghost = settings.ghost && !stream ? best : undefined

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

  /** Marks the last word of `typed`: a quick underline when it locks, a padlock and a shake when Backspace runs into it. */
  const markWord = (typed: string[], refused: boolean) => {
    const playing = lockAnim.current?.playState === 'running' && lockAnim.current.id === 'refused'
    if (playing && refused) return // a held Backspace must not restart it on every repeat
    let end = typed.length
    while (end > 0 && /\s/.test(typed[end - 1])) end--
    let start = end
    while (start > 0 && !/\s/.test(typed[start - 1])) start--
    const letters = [...textRef.current!.children].slice(start, end)
    const last = letters.at(-1)?.getBoundingClientRect(), el = lockRef.current!
    if (!last) return
    const line = letters.map((l) => l.getBoundingClientRect()).filter((r) => r.top === last.top)
    const box = boxRef.current!, b = box.getBoundingClientRect(), left = Math.min(...line.map((r) => r.left))
    Object.assign(el.style, {
      left: `${left - b.left}px`, top: `${last.top - b.top + box.scrollTop}px`,
      width: `${Math.max(...line.map((r) => r.right)) - left}px`, height: `${last.height}px`,
    })
    el.classList.toggle('refused', refused)
    lockAnim.current?.cancel()
    const calm = reducedMotion()
    lockAnim.current = refused
      ? el.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: 900, id: 'refused' })
      : el.animate([{ opacity: 0.9, clipPath: calm ? 'none' : dir === 'rtl' ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { opacity: 0.9, clipPath: 'inset(0)', offset: 0.45 }, { opacity: 0, clipPath: 'inset(0)' }], { duration: 420, easing: 'ease-out' })
    if (refused && !calm) for (const l of letters)
      l.animate([0, -3, 3, -2, 2, 0].map((x) => ({ position: 'relative', left: `${x}px` })), { duration: 280 })
  }

  const sync = () => {
    const el = inputRef.current!
    const prev = ref.current
    // Append-only typing reuses the previous segmentation instead of re-segmenting the whole passage per key.
    let typed = extendGraphemes(prev.typed, el.value) ?? graphemes(el.value)
    if (typed.length > target.length) {
      typed = typed.slice(0, target.length)
      el.value = typed.join('')
    }
    const deleting = typed.length < prev.typed.length
    const ruled = applyRules(prev.typed, typed, target, settings.stopOnError, settings.backspace)
    typed = ruled.typed
    if (ruled.blocked) {
      el.value = typed.join('')
      if (deleting) { if (typed.length === prev.typed.length) markWord(typed, true) }
      else if (!reducedMotion()) boxRef.current?.animate(
        [{ transform: 'translateX(0)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(3px)' }, { transform: 'translateX(0)' }],
        { duration: 120 },
      )
    }
    const next = input(prev, typed, performance.now())
    if (next === prev) return
    setHeld(false) // typing resumes
    const last = next.log[next.log.length - 1]
    if (settings.sound !== 'off' && next.log.length > prev.log.length) keySound(settings.sound, last.ok, settings.volume)
    setMouseMoved(false)
    setSession(next)
    const n = typed.length
    if (settings.backspace === 'on' && n > prev.typed.length && /\s/.test(typed[n - 1]) && prev.typed.length > 0 && !/\s/.test(prev.typed.at(-1)!) && lockEnd(typed, target) === n) markWord(typed, false)
  }

  const insert = (text: string) => {
    inputRef.current!.value += text
    sync()
  }

  // Time away from the text is not typing time: leaving pauses, coming back resumes, unless you paused it yourself.
  const leave = () => setSession((s) => (s.startedAt === null || s.pausedAt !== null || s.endedAt !== null ? s : pause(s, performance.now())))
  const comeBack = () => { if (!held) setSession((s) => (s.pausedAt === null ? s : resume(s, performance.now()))) }
  const togglePause = () => {
    setHeld(!held)
    if (held) setSession((s) => resume(s, performance.now()))
    else leave()
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    setCaps(e.getModifierState('CapsLock'))
    if (e.key === 'Escape') {
      e.preventDefault()
      if (session.startedAt !== null) togglePause()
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
  }, [session.typed, target, dir, block, settings.caret, settings.fontSize, settings.font, size])

  // The second caret: where your fastest run on this text was at this moment.
  useLayoutEffect(() => {
    const el = ghostRef.current
    if (!el || !ghost) return
    const at = paceAt(ghost.pace, elapsed(session, performance.now()))
    const r = at < Math.min(target.length, ghost.pace.length * 5) ? textRef.current!.children[at].getClientRects()[0] : undefined
    el.hidden = !r || session.startedAt === null
    if (!r) return
    const box = boxRef.current!, b = box.getBoundingClientRect(), y = `${r.top - b.top + box.scrollTop}px`
    el.style.transition = el.style.top === y ? '' : 'none' // jump to a new line, glide along one
    el.style.top = y
    el.style.height = `${r.height}px`
    el.style.transform = `translateX(${(dir === 'rtl' ? r.right : r.left) - b.left}px)`
  }, [tickAt, session, ghost, target, dir, size])

  // The text wraps again when the window or its font changes: put the caret back on its letter.
  useEffect(() => {
    const watch = new ResizeObserver(([e]) => setSize(`${e.contentRect.width}x${e.contentRect.height}`))
    watch.observe(textRef.current!)
    return () => watch.disconnect()
  }, [])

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

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) leave()
      else if (document.activeElement === inputRef.current) comeBack()
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [held]) // eslint-disable-line react-hooks/exhaustive-deps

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
  const paused = held && session.pausedAt !== null
  const notStarted = session.startedAt === null
  const nextKey = session.typed.length < target.length ? keyOf(target[session.typed.length]) : undefined
  const setMode = (patch: Parameters<typeof setSettings>[0]) => (setSettings(patch), inputRef.current?.focus())

  return (
    <section className="test" aria-label={t('Typing test')}>
      <header className="test-meta fade-when-typing">
        <div className="test-title" dir="auto">{t(run.title)}</div>
        {run.subtitle && <div className="test-sub" dir="auto">{t(run.subtitle)}</div>}
        {ghost && <div className="test-sub">{t('The faint caret replays your {n} wpm run', { n: Math.round(ghost.wpm) })}</div>}
      </header>

      {/* Keeps its place once you start, so the text does not jump under your eyes. */}
      <div className="mode-slot">
      {!fixed && (
        <div className="mode-bar fade-when-typing" role="group" aria-label={t('Test length')} style={{ visibility: notStarted ? undefined : 'hidden' }}>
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
      {run.timeLimit && <p className="mode-note fade-when-typing" style={{ visibility: notStarted ? undefined : 'hidden' }}><Icon name="clock" size={14} /> {t('Finish within {time}. The clock starts on your first key.', { time: `${Math.floor(run.timeLimit / 60)}:${String(run.timeLimit % 60).padStart(2, '0')}` })}</p>}
      {caps && (!notStarted || (fixed && !run.timeLimit)) && <p className="caps" role="status">{t('Caps Lock is on')}</p>}
      </div>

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
        onMouseDown={(e) => { e.preventDefault(); if (paused) togglePause(); inputRef.current?.focus() }}
      >
        <div ref={caretRef} className={`caret caret-${settings.caret}${settings.smoothCaret ? ' smooth' : ''}${running ? '' : ' idle'}`} aria-hidden />
        {ghost && <div ref={ghostRef} className="caret ghost-caret" hidden aria-hidden />}
        <div ref={lockRef} className="word-lock" aria-hidden><Icon name="lock" size={13} /></div>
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
        onKeyUp={(e) => setCaps(e.getModifierState('CapsLock'))}
        onPaste={(e) => e.preventDefault()}
        onDrop={(e) => e.preventDefault()}
        onFocus={() => { setFocused(true); comeBack() }}
        onBlur={() => { setFocused(false); leave() }}
      />

      <div className="test-actions fade-when-typing">
        <button className="ghost" onClick={onRestart} title={t('Restart (Shift+Enter)')}><Icon name="restart" size={16} /> {t('Restart')}</button>
        <button className="ghost" onClick={() => { togglePause(); if (paused) inputRef.current?.focus() }} disabled={notStarted} title={t('Pause (Esc)')}>
          <Icon name={paused ? 'play' : 'pause'} size={16} /> {paused ? t('Resume') : t('Pause')}
        </button>
        <button className="ghost" onClick={onExit}><Icon name="back" size={16} /> {t('Back')}</button>
      </div>
      <p className="touch-hint">{t('Tap the text to show the controls')}</p>
      <p className="keys-hint fade-when-typing">
        <kbd>Esc</kbd> {t('pause')} · <kbd>Shift</kbd>+<kbd>Enter</kbd> {t('restart')}{block ? <> · <kbd>Tab</kbd> {t('indent')}</> : <> · <kbd>Tab</kbd> {t('then')} <kbd>Enter</kbd> {t('restart')}</>}
      </p>
    </section>
  )
}
