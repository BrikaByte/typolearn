// Shadow Mode: a memory game. Watch the hands play a sequence, memorize it, reproduce it on a blank
// keyboard without feedback, then see how it went. Typing goes through the same engine as every mode.
import { useEffect, useMemo, useRef, useState } from 'react'
import { SHADOW_LEVELS, shadowSequence } from '../content/academy.ts'
import { keyFor, type Finger } from '../content/keyboards.ts'
import { createSession, finish, input, stats, type Session } from '../engine/session.ts'
import { direction, graphemes } from '../engine/text.ts'
import { fingerCounts } from '../stats/academy.ts'
import { sessionProfile } from '../stats/analysis.ts'
import { recordShadow } from '../stats/record.ts'
import { useData } from '../stats/store.ts'
import { ACHIEVEMENTS } from '../stats/goals.ts'
import { lessonLang, academyLayout, setAcademy } from './Academy.tsx'
import { FingerTag, KeyStage } from './Hands.tsx'
import { Icon } from './Icon.tsx'
import { Choice } from './Choice.tsx'
import { cap, useT } from './i18n.ts'

type Phase = 'idle' | 'watch' | 'memorize' | 'reproduce' | 'evaluate'
const STEP_MS = 520 // one note per beat while watching
const show = (c: string) => (c === ' ' ? '␣' : c)

export function Shadow() {
  const d = useData()
  const t = useT()
  const a = d.academy
  const layout = academyLayout()
  const find = useMemo(() => keyFor(layout), [layout])
  const [streak, setStreak] = useState(0)
  const [seq, setSeq] = useState(() => shadowSequence(layout, a.shadowLevel, 0, Math.random, lessonLang(layout.id)))
  const target = useMemo(() => graphemes(seq), [seq])
  const [phase, setPhase] = useState<Phase>('idle')
  const [step, setStep] = useState(-1) // note being played while watching
  const [left, setLeft] = useState(a.memorize)
  const [session, setSession] = useState<Session>(() => createSession(target))
  const [hints, setHints] = useState(0)
  const [hint, setHint] = useState<number | null>(null)
  const [earned, setEarned] = useState<string[]>([])
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const dir = direction(seq)

  // Watch: play the sequence one key per beat, then move on to memorizing.
  useEffect(() => {
    if (phase !== 'watch') return
    if (step >= target.length) { const t = setTimeout(() => { setLeft(a.memorize); setPhase('memorize') }, 600); return () => clearTimeout(t) }
    const t = setTimeout(() => setStep((s) => s + 1), step < 0 ? 700 : STEP_MS)
    return () => clearTimeout(t)
  }, [phase, step, target.length, a.memorize])

  // Memorize: count down, then the sequence disappears.
  useEffect(() => {
    if (phase !== 'memorize') return
    if (left <= 0) { startReproduce(); return }
    const t = setTimeout(() => setLeft((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [phase, left]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (phase === 'reproduce') inputRef.current?.focus() }, [phase])
  useEffect(() => { if (hint === null) return; const t = setTimeout(() => setHint(null), 1200); return () => clearTimeout(t) }, [hint])

  const watch = () => { setStep(-1); setPhase('watch') }
  function startReproduce() {
    setSession(createSession(target)); setHints(0); setHint(null)
    if (inputRef.current) inputRef.current.value = ''
    setPhase('reproduce')
  }
  const fresh = (level = a.shadowLevel, s = streak) => { setSeq(shadowSequence(layout, level, s, Math.random, lessonLang(layout.id))); setStep(-1); setPhase('watch') }
  useEffect(() => { setSession(createSession(target)) }, [target])

  const done = (s: Session) => {
    const end = finish(s, performance.now())
    setSession(end)
    const st = stats(end, performance.now())
    const perfect = st.accuracy === 100 && end.typed.every((c, i) => c === target[i]) && !hints
    setEarned(recordShadow({ at: Date.now(), level: a.shadowLevel, length: target.length, acc: st.accuracy, wpm: st.wpm, hints }, sessionProfile(target, end.log).chars, layout.id))
    setStreak((n) => (perfect ? n + 1 : 0))
    setPhase('evaluate')
  }

  const sync = () => {
    const el = inputRef.current!
    const typed = graphemes(el.value).slice(0, target.length)
    const next = input(session, typed, performance.now())
    if (typed.length >= target.length) done(next) // no feedback while typing: finish on length, right or wrong
    else setSession(next)
  }

  const st = stats(session, performance.now())
  const now = phase === 'watch' && step >= 0 && step < target.length ? find(target[step]) : undefined
  const typedOk = session.typed.map((c, i) => c === target[i])
  const weak = useMemo(() => {
    if (phase !== 'evaluate') return []
    const fc = fingerCounts(sessionProfile(target, session.log).chars, layout.id)
    return Object.entries(fc).filter(([, [, e]]) => e > 0).sort((x, y) => y[1][1] - x[1][1]).map(([f, [n, e]]) => ({ f: f as Finger, n, e }))
  }, [phase, session.log, target, layout.id])

  return (
    <section className="shadow" aria-labelledby="shadow-h">
      <div className="shadow-top">
        <div>
          <h2 id="shadow-h">{t('Shadow Mode')}</h2>
          <p className="muted small">{t('Watch the hands play a short sequence, memorize it, then play it back on a blank keyboard.')}</p>
        </div>
        <span className="muted">{t('Streak {n}', { n: streak })}</span>
      </div>
      <div className="shadow-controls">
        <Choice className="seg seg-sm" aria-label={t('Level')} value={a.shadowLevel} options={SHADOW_LEVELS.map((name, i) => [i + 1, <>{i + 1}. {cap(t(name))}</>] as const)}
          onPick={(level) => { setAcademy({ shadowLevel: level }); setStreak(0); setSeq(shadowSequence(layout, level, 0, Math.random, lessonLang(layout.id))); setPhase('idle') }} />
        <label className="setting-inline"><span>{t('Memorize for')}</span>
          <select value={a.memorize} onChange={(e) => setAcademy({ memorize: Number(e.target.value) })}>
            {[3, 5, 8, 12, 20].map((s) => <option key={s} value={s}>{t('{n} s', { n: s })}</option>)}
          </select>
        </label>
      </div>

      <ol className="phases" aria-label={t('Round')}>
        {(['watch', 'memorize', 'reproduce', 'evaluate'] as Phase[]).map((p) => <li key={p} className={p === phase ? 'on' : ''} aria-current={p === phase ? 'step' : undefined}>{cap(t(p))}</li>)}
      </ol>

      <div className="shadow-stage" ref={stageRef}>
        <div className="seq" dir={dir} aria-live="polite">
          {phase === 'idle' && <span className="muted seq-idle">{t('{n} keys to remember. Watch first, then type them.', { n: target.length })}</span>}
          {phase === 'watch' && target.map((c, i) => <span key={i} className={i === step ? 'now' : i < step ? 'played' : 'ahead'}>{show(c)}</span>)}
          {phase === 'memorize' && <>
            {target.map((c, i) => <span key={i} className="played">{show(c)}</span>)}
            <svg className="ring" viewBox="0 0 36 36" role="img" aria-label={t('{n} seconds left', { n: left })}>
              <circle cx="18" cy="18" r="15" pathLength={1} />
              <circle cx="18" cy="18" r="15" pathLength={1} className="left" style={{ strokeDashoffset: 1 - left / a.memorize }} />
              <text x="18" y="22" textAnchor="middle">{left}</text>
            </svg>
          </>}
          {phase === 'reproduce' && target.map((c, i) => (
            <span key={i} className={`slot${i < session.typed.length ? ' filled' : ''}${i === session.typed.length ? ' cur' : ''}`}>
              {hint === i ? show(c) : ''}
            </span>
          ))}
          {phase === 'evaluate' && target.map((c, i) => (
            <span key={i} className={i >= session.typed.length ? 'miss' : typedOk[i] ? 'good' : 'bad'} aria-label={typedOk[i] ? undefined : `${show(c)}, ${t('typed {char}', { char: session.typed[i] ?? t('nothing') })}`} role={typedOk[i] ? undefined : 'img'}>
              {show(c)}{!typedOk[i] && session.typed[i] !== undefined && <small>{show(session.typed[i])}</small>}
            </span>
          ))}
        </div>

        {phase === 'reproduce'
          ? <KeyStage layout={layout} assist="minimal" labels={false} hit={null} label={t('Blank keyboard: type the sequence from memory')} />
          : <KeyStage layout={layout} assist={phase === 'evaluate' ? 'minimal' : 'full'} target={now ?? null}
              hit={now ? { id: now.key.id, n: step, ok: true } : null} />}

        <textarea ref={inputRef} className="hidden-input" aria-label={t('Type the sequence from memory')} autoCapitalize="off" autoComplete="off" autoCorrect="off" spellCheck={false}
          dir={dir} lang={layout.id === 'arabic' ? 'ar' : undefined} disabled={phase !== 'reproduce'}
          onInput={(e) => !(e.nativeEvent as InputEvent).isComposing && sync()} onCompositionEnd={sync}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); done(session) } }} />
      </div>

      <div className="shadow-actions">
        {phase === 'idle' && <button className="primary" onClick={() => { stageRef.current?.scrollIntoView({ block: 'start' }); watch() }}><Icon name="play" size={16} /> {t('Start watching')}</button>}
        {phase === 'watch' && <><button onClick={watch}><Icon name="restart" size={16} /> {cap(t('replay'))}</button><button className="primary" onClick={() => { setStep(target.length) }}>{t('Skip to memorize')}</button></>}
        {phase === 'memorize' && <><button onClick={watch}><Icon name="restart" size={16} /> {cap(t('watch again'))}</button><button className="primary" onClick={startReproduce}>{t("I'm ready")}</button></>}
        {phase === 'reproduce' && <>
          <button onClick={() => { setHints((h) => h + 1); setHint(session.typed.length) }}><Icon name="eye" size={16} /> {cap(t('hint ({n})', { n: hints }))}</button>
          <button onClick={() => inputRef.current?.focus()}><Icon name="keyboard" size={16} /> {cap(t('focus'))}</button>
          <button className="primary" onClick={() => done(session)}>{t('Done')} <kbd>Enter</kbd></button>
        </>}
        {phase === 'evaluate' && <>
          <button onClick={watch}><Icon name="restart" size={16} /> {cap(t('replay'))}</button>
          <button onClick={startReproduce}>{cap(t('retry from memory'))}</button>
          <button className="primary" onClick={() => fresh()} autoFocus><Icon name="next" size={16} /> {t('Next sequence')}</button>
        </>}
      </div>

      {phase === 'evaluate' && (
        <div className="shadow-eval">
          <div className="tiles">
            {([['accuracy', `${Math.round(st.accuracy)}%`], ['time', `${(st.elapsedMs / 1000).toFixed(1)} s`], ['wpm', String(Math.round(st.wpm))], ['mistakes', String(st.mistakes + (target.length - session.typed.length))], ['hints', String(hints)]] as const)
              .map(([k, v]) => <div key={k} className="tile"><b>{v}</b><span>{cap(t(k))}</span></div>)}
          </div>
          {weak.length
            ? <p>{t('Weak fingers this round:')} {weak.map((w) => <span key={w.f}><FingerTag finger={w.f} /> <small className="muted">{w.e}/{w.n}</small> </span>)}</p>
            : <p>{t('Every finger hit its notes.')} {streak > 0 && t('Perfect rounds in a row: {n}. The next sequence is longer.', { n: streak })}</p>}
          {earned.length > 0 && <p className="badge-line"><Icon name="star" size={14} filled /> {t('Achievement: {names}', { names: earned.map((id) => t(ACHIEVEMENTS.find((x) => x.id === id)?.title ?? id)).join(', ') })}</p>}
          {a.shadowLevel < 4 && streak >= 3 && <button onClick={() => { setAcademy({ shadowLevel: a.shadowLevel + 1 }); setStreak(0); fresh(a.shadowLevel + 1, 0) }}>{t('Try level {n}: {name}', { n: a.shadowLevel + 1, name: t(SHADOW_LEVELS[a.shadowLevel]) })}</button>}
          <p className="muted small">{t("Finger scores count which finger's keys you missed; your keyboard can't see which finger you used.")}</p>
        </div>
      )}
    </section>
  )
}
