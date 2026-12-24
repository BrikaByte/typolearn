import { useEffect, useMemo, useState } from 'react'
import { lineToKeep } from '../engine/text.ts'
import { burst, consistency, stats, wpmSeries, wordSpeeds, type Session, type WordSpeed } from '../engine/session.ts'
import type { Run } from '../content/runs.ts'
import { bookById } from '../content/books.ts'
import { algoById, PATHS } from '../content/code.ts'
import { CODE_LANGS, LANGUAGES, type CodeLang, type Question } from '../content/types.ts'
import { KEYWORDS } from '../content/code.ts'
import { shellById } from '../content/linux.ts'
import { MODE_LABELS } from '../content/runs.ts'
import { CATEGORY_LABELS, sessionProfile, topWords, weakest } from '../stats/analysis.ts'
import { ACHIEVEMENTS } from '../stats/goals.ts'
import type { Outcome } from '../stats/record.ts'
import { isRanked, useData } from '../stats/store.ts'
import { LineChart } from './Chart.tsx'
import { FINGERS, keyFor, LAYOUTS, pickLayout } from '../content/keyboards.ts'
import { fingerCounts } from '../stats/academy.ts'
import { ASSISTS } from '../content/academy.ts'
import { fingerVar, FingerTag, KeyStage } from './Hands.tsx'
import { Icon } from './Icon.tsx'
import { cap, useT } from './i18n.ts'

interface Props {
  run: Run
  session: Session
  outcome: Outcome | null
  onNext: () => void
  onRetry: () => void
  onBack: () => void
  onPractice: (lang: CodeLang) => void
  onPracticeWord: (word: string) => void
}

const DIFF_ORDER = ['beginner', 'intermediate', 'advanced', 'expert']
const show = (g: string) => (g === ' ' ? '␣' : g === '\n' ? '↵' : g === '\t' ? '⇥' : g)

export function Results({ run, session, outcome, onNext, onRetry, onBack, onPractice, onPracticeWord }: Props) {
  const { settings, academy, sessions } = useData()
  const t = useT()
  const st = stats(session, session.endedAt!)
  const langLabel = LANGUAGES[run.lang]?.name ?? (run.code ? CODE_LANGS[run.code] : run.lang)
  // Same mode and language, without the session just finished, for "against yourself" numbers.
  const prior = useMemo(() => sessions
    .filter((s) => isRanked(s) && s.mode === run.mode && s.lang === run.lang && s.at !== outcome?.record.at)
    .slice(-10), [sessions, run.mode, run.lang, outcome])
  const priorWpm = prior.length ? prior.reduce((n, s) => n + s.wpm, 0) / prior.length : 0
  const priorAcc = prior.length ? prior.reduce((n, s) => n + s.acc, 0) / prior.length : 0
  const dWpm = Math.round(st.wpm - priorWpm)
  const dAcc = Math.round((st.accuracy - priorAcc) * 10) / 10
  const series = useMemo(() => wpmSeries(session), [session])
  const profile = useMemo(() => sessionProfile(session.target, session.log, run.code && KEYWORDS[run.code]), [session, run.code])
  const missed = weakest(profile.chars, 6)
  const cats = weakest(profile.cats, 4)
  const words = topWords(profile, 6)
  const speeds = useMemo(() => wordSpeeds(session), [session])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName
      if (tag === 'BUTTON' || tag === 'INPUT' || tag === 'SELECT' || tag === 'A') return
      if (e.key === 'Enter' && e.shiftKey) onRetry()
      else if (e.key === 'Enter') onNext()
      else if (e.key === 'Escape') onBack()
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onNext, onRetry, onBack])

  const wpm = Math.round(st.wpm)
  const headline = (): string => {
    if (!outcome) return t('Too short to save. Type at least {n} characters.', { n: 10 })
    if (run.academy) {
      const { goal } = run.academy
      if (outcome.academy?.passed) return outcome.academy.first ? t('Lesson passed. The next one is open.') : t('Lesson passed.')
      if (st.accuracy < goal.acc) return t('Not passed yet: {acc}% accuracy, and the goal is {goal}%.', { acc: Math.floor(st.accuracy), goal: goal.acc })
      return t('Not passed yet: {wpm} wpm, and the goal is {goal}.', { wpm: Math.floor(st.wpm), goal: goal.wpm })
    }
    if (outcome.personalBest) {
      const up = wpm - Math.round(outcome.pb!.prev)
      return up > 0 ? t('New personal best: {wpm} wpm, up {n}', { wpm, n: up }) : t('New personal best: {wpm} wpm', { wpm })
    }
    if (prior.length && dWpm > 0) return prior.length === 1 ? t('{n} wpm faster than your last run', { n: dWpm }) : t('{n} wpm faster than your last {m} runs', { n: dWpm, m: prior.length })
    return t('Saved')
  }

  const earned: string[] = outcome ? [
    ...(run.academy && outcome.personalBest ? [t('New personal best: {wpm} wpm', { wpm })] : []),
    ...outcome.earned.map((id) => { const a = ACHIEVEMENTS.find((x) => x.id === id)!; return `${t(a.title)}: ${t(a.detail)}` }),
    ...(outcome.level ? [t('{mode}: level {dir} to {level}.', { mode: t(MODE_LABELS[outcome.level.cat]), dir: t(DIFF_ORDER.indexOf(outcome.level.to) > DIFF_ORDER.indexOf(outcome.level.from) ? 'up' : 'down'), level: t(outcome.level.to) })
      + (DIFF_ORDER.indexOf(outcome.level.to) < DIFF_ORDER.indexOf(outcome.level.from) ? ` ${t('Accuracy first, speed follows.')}` : '')] : []),
    ...(outcome.dailyBest ? [t('Challenge of the day: new best for this challenge')] : []),
    ...(outcome.academy?.assist ? [t('Assistance {dir} to {to}.', { dir: t(ASSISTS.indexOf(outcome.academy.assist.to) > ASSISTS.indexOf(outcome.academy.assist.from) ? 'down' : 'up'), to: t(outcome.academy.assist.to) })] : []),
  ] : []

  return (
    <section className="results" aria-label={t('Results')}>
      <h1 className="headline">
        {run.academy && outcome && <span className="stars" role="img" aria-label={t('{n} of 3 stars', { n: outcome.academy?.stars ?? 0 })}>{[0, 1, 2].map((i) => <Icon key={i} name="star" size={18} filled={i < (outcome.academy?.stars ?? 0)} />)}</span>}
        {headline()}
      </h1>
      <div className="result-head">
        <div className="big"><span>{t('Words per minute')}</span><b>{wpm}</b></div>
        <div className="big"><span>{t('Accuracy')}</span><b>{Math.round(st.accuracy)}%</b></div>
      </div>
      {outcome && prior.length > 0 && (
        <p className="muted small">
          {t(prior.length === 1 ? 'Compared with your last run in {mode} ({lang}): {speed}, {accuracy}.' : 'Compared with your last {n} runs in {mode} ({lang}): {speed}, {accuracy}.', {
            n: prior.length, mode: t(MODE_LABELS[run.mode] ?? run.mode), lang: langLabel,
            speed: dWpm ? t(dWpm > 0 ? '{n} wpm faster' : '{n} wpm slower', { n: Math.abs(dWpm) }) : t('the same speed'),
            accuracy: dAcc ? t(dAcc > 0 ? '{n} points more accurate' : '{n} points less accurate', { n: Math.abs(dAcc) }) : t('the same accuracy'),
          })}
        </p>
      )}
      <div className="row actions">
        <button className="primary" onClick={onNext}>{run.academy ? (outcome?.academy?.passed && academy.progression === 'auto' ? t('Next lesson') : t('Again, new text')) : t('Next')} <kbd>Enter</kbd></button>
        <button onClick={onRetry}>{t('Retry')} <kbd>Shift+Enter</kbd></button>
        <button onClick={onBack}>{t('Back')} <kbd>Esc</kbd></button>
      </div>
      {run.daily && run.timeLimit && session.typed.length < session.target.length && <p className="muted">{t('Time ran out at {pct}%. Try again, or play it untimed from Today.', { pct: Math.round(st.progress * 100) })}</p>}

      {outcome && outcome.fixed.length > 0 && (
        <div className="fixed-keys">
          {outcome.fixed.map((k) => {
            const finger = keyFor(pickLayout(settings.layout, run.code ? 'en' : run.lang))(k.key)?.key.finger
            return <p key={k.key}><span className="keycap" dir="auto" style={{ '--fc': finger ? fingerVar(finger) : 'var(--ok)' } as React.CSSProperties}>{k.key}</span> {k.before}% <span aria-hidden>→</span><span className="sr-only">{t('then')}</span> <b>{k.after}%</b></p>
          })}
          <p className="muted small">{t('Accuracy before this drill, and in it.')}</p>
        </div>
      )}
      {outcome?.academy?.passed && st.mistakes === 0 && <Settle layout={run.academy!.layout} last={session.target.at(-1)!} />}
      {outcome?.record.complete && run.book && <KeepLine run={run} />}

      {outcome && <LineChart values={series} label={t('Speed during this session')} unit={` ${t('wpm')}`} min={0} pointLabel={(i) => t('at {n}s', { n: i + 1 })} />}

      {earned.length > 0 && (
        <div className="earned">
          <h2>{t('Earned')}</h2>
          <div className="chips">
            {earned.slice(0, 3).map((x) => <span key={x} className="chip">{x}</span>)}
            {earned.length > 3 && <a className="chip" href="#/progress">{t('+{n} more', { n: earned.length - 3 })}</a>}
          </div>
        </div>
      )}
      {run.academy && <AcademyResult layout={run.academy.layout} chars={profile.chars} />}

      {outcome && !run.code && !run.multiline && <WordHeat words={speeds} />}

      {(missed.length > 0 || words.length > 0) && (
        <div className="mistakes">
          {missed.length > 0 && <div><h3>{t('Missed keys')}</h3><div className="chips">{missed.map((m) => <span key={m.key} className="chip" dir="auto">{show(m.key)} <small>×{Math.round(m.errors)}</small></span>)}</div></div>}
          {words.length > 0 && (
            <div>
              <h3>{t('Words to revisit')}</h3>
              <div className="chips">
                {words.map((w) => run.code
                  ? <span key={w} className="chip" dir="auto">{w}</span>
                  : <button key={w} className="chip" dir="auto" title={t('Practise “{word}”', { word: w })} onClick={() => onPracticeWord(w)}>{w}</button>)}
              </div>
            </div>
          )}
          {cats.length > 0 && <div><h3>{t('Weak spots')}</h3><div className="chips">{cats.map((c) => <span key={c.key} className="chip">{t(CATEGORY_LABELS[c.key] ?? c.key)}</span>)}</div></div>}
        </div>
      )}

      <details className="more">
        <summary>{t('More numbers')}</summary>
        <dl className="small-stats">
          <div><dt>{t('Raw wpm')}</dt><dd>{Math.round(st.raw)}</dd></div>
          <div><dt>{t('Consistency')}</dt><dd>{Math.round(consistency(session))}%</dd></div>
          <div><dt>{t('Burst')}</dt><dd>{Math.round(burst(session))}</dd></div>
          <div><dt>{t('Time')}</dt><dd>{t('{n}s', { n: Math.round(st.elapsedMs / 1000) })}</dd></div>
          <div><dt>{t('Characters')}</dt><dd>{t('{right} right, {wrong} wrong', { right: st.correct, wrong: st.incorrect })}</dd></div>
          <div><dt>{t('Mistakes')}</dt><dd>{st.mistakes}</dd></div>
          {run.difficulty && <div><dt>{t('Level')}</dt><dd>{cap(t(run.difficulty))}</dd></div>}
        </dl>
      </details>

      {settings.showLearning && run.book && <BookLearning run={run} quiz={settings.showQuiz} />}
      {settings.showLearning && run.mode === 'linux' && run.exerciseId && <ShellLearning id={run.exerciseId} />}
      {settings.showLearning && run.algoId && run.code && <AlgoLearning id={run.algoId} lang={run.code} onPractice={onPractice} />}
    </section>
  )
}

/** After a lesson without a mistake, the hands go back to the home row and rest. */
function Settle({ layout, last }: { layout: string; last: string }) {
  const l = LAYOUTS[layout] ?? LAYOUTS.qwerty
  const [rest, setRest] = useState(false)
  useEffect(() => { const id = setTimeout(() => setRest(true), 400); return () => clearTimeout(id) }, [])
  return <div className="lesson-stage settle" aria-hidden><KeyStage layout={l} target={rest ? null : keyFor(l)(last) ?? null} /></div>
}

/** One sentence of the passage, set to be read rather than typed. */
function KeepLine({ run }: { run: Run }) {
  const book = bookById(run.book!.id)!
  const line = useMemo(() => lineToKeep(run.text, run.lang), [run])
  return line ? (
    <figure className="keep-line">
      <blockquote dir="auto" lang={run.lang}>{line}</blockquote>
      <figcaption className="muted small" dir="auto">{book.author}, <cite>{book.title}</cite></figcaption>
    </figure>
  ) : null
}

/** Per-word burst heatmap: colour steps are the run's own speed quartiles, not fixed wpm. */
function WordHeat({ words }: { words: WordSpeed[] }) {
  const t = useT()
  if (words.length < 2) return null
  // A word typed in one stroke, or not reached, has no real speed.
  const vals = words.filter((w) => w.done && Number.isFinite(w.wpm)).map((w) => w.wpm).sort((a, b) => a - b)
  const steps = [0.15, 0.35, 0.65, 0.85].map((p) => Math.round(vals[Math.floor((vals.length - 1) * p)]))
  const graded = vals.length >= 4 && steps.every((s, i) => s > (i ? steps[i - 1] : 0))
  const slow = words.filter((w) => w.done && Number.isFinite(w.wpm)).sort((a, b) => a.wpm - b.wpm).slice(0, 3)
  return (
    <div className="word-heat">
      <h3>{t('Word speed')}</h3>
      <p className="muted small">
        {graded && `${t('Each word is coloured by how fast you typed it: under {s0} wpm, then {s1}, {s2}, {s3} and over.', { s0: steps[0], s1: steps[1], s2: steps[2], s3: steps[3] })} `}
        {t('A red word was typed wrong.')}
        {graded && <> {t('Slowest:')} {slow.map((w, i) => <span key={i}>{i > 0 && ', '}<bdi>{w.text}</bdi> ({t('{wpm} wpm', { wpm: Math.round(w.wpm) })})</span>)}.</>}
      </p>
      <div className="heat-words" dir="auto">
        {words.map((w, i) => (
          <span key={i} title={Number.isFinite(w.wpm) ? t('{wpm} wpm', { wpm: Math.round(w.wpm) }) : undefined}
            className={`${w.wrong ? 'err' : graded ? `b${steps.filter((s) => w.wpm >= s).length}` : 'b2'}${w.done ? '' : ' dim'}`}>{w.text}</span>
        ))}
      </div>
    </div>
  )
}

function BookLearning({ run, quiz }: { run: Run; quiz: boolean }) {
  const t = useT()
  const book = bookById(run.book!.id)!
  const finishedBook = run.book!.end >= run.book!.total
  return (
    <div className="learning">
      {quiz && finishedBook && book.questions.length > 0 && (
        <>
          <h2>{t('Did you follow it?')}</h2>
          {book.questions.map((q) => <Quiz key={q.q} q={q} lang={book.lang} />)}
        </>
      )}
      {quiz && !finishedBook && <p className="muted">{t('Comprehension questions unlock when you finish this excerpt.')}</p>}
      <p className="muted small">{t('Source:')} <a href={book.sourceUrl} target="_blank" rel="noreferrer">{book.source}</a></p>
    </div>
  )
}

function Quiz({ q, lang }: { q: Question; lang: string }) {
  const t = useT()
  const [picked, setPicked] = useState<number | null>(null)
  const order = useMemo(() => q.options.map((_, i) => i).sort(() => Math.random() - 0.5), [q])
  return (
    <fieldset className="quiz" dir="auto" lang={lang}>
      <legend>{q.q}</legend>
      {order.map((i) => (
        <button
          key={i}
          className={picked === null ? '' : i === q.answer ? 'right' : i === picked ? 'wrong' : 'dim'}
          onClick={() => setPicked(i)}
          disabled={picked !== null}
          aria-pressed={picked === i}
        >
          {q.options[i]}
        </button>
      ))}
      {picked !== null && <span className="quiz-result" role="status">{picked === q.answer ? t('Correct') : t('Not quite: the right answer is highlighted')}</span>}
    </fieldset>
  )
}

function AlgoLearning({ id, lang, onPractice }: { id: string; lang: CodeLang; onPractice: (l: CodeLang) => void }) {
  const t = useT()
  const a = algoById(id)!
  const others = (Object.keys(a.code) as CodeLang[]).filter((l) => l !== lang)
  const paths = PATHS.filter((p) => p.steps.includes(id))
  return (
    <div className="learning">
      <h2 dir="auto">{a.title}</h2>
      <p dir="auto">{a.explanation}</p>
      <dl className="complexity">
        <div><dt>{t('Time')}</dt><dd dir="ltr">{a.time}</dd></div>
        <div><dt>{t('Space')}</dt><dd dir="ltr">{a.space}</dd></div>
      </dl>
      <h3>{t('Concepts')}</h3>
      <div className="chips">{a.concepts.map((c) => <span key={c} className="chip">{c}</span>)}</div>
      {paths.length > 0 && <p className="muted">{t('Part of: {paths}', { paths: paths.map((p) => t(p.title)).join(', ') })}</p>}
      {others.length > 0 && (
        <>
          <h3>{t('Type it in another language')}</h3>
          <div className="row">{others.map((l) => <button key={l} dir="ltr" onClick={() => onPractice(l)}>{CODE_LANGS[l]}</button>)}</div>
        </>
      )}
      <h3>{t('Further reading')}</h3>
      <ul>{a.refs.map((r) => <li key={r.url}><a href={r.url} target="_blank" rel="noreferrer">{r.label}</a></li>)}</ul>
    </div>
  )
}

function ShellLearning({ id }: { id: string }) {
  const t = useT()
  const e = shellById(id)
  if (!e?.explanation) return null
  return (
    <div className="learning">
      <h2>{t('What it does')}</h2>
      <p dir="auto">{e.explanation}</p>
      {e.breakdown && (
        <dl className="breakdown">
          {e.breakdown.map(([code, what]) => <div key={code}><dt><code dir="ltr">{code}</code></dt><dd dir="auto">{what}</dd></div>)}
        </dl>
      )}
    </div>
  )
}

/** The fingers behind the mistakes of a lesson. */
function AcademyResult({ layout, chars }: { layout: string; chars: Record<string, [number, number]> }) {
  const t = useT()
  const fc = fingerCounts(chars, layout)
  const rows = FINGERS.filter((f) => fc[f]?.[0])
  return (
    <div className="academy-result">
      {rows.length > 0 && (
        <table className="t finger-table">
          <caption className="sr-only">{t('Accuracy per recommended finger')}</caption>
          <thead><tr><th scope="col">{cap(t('finger'))}</th><th scope="col">{cap(t('keys'))}</th><th scope="col">{cap(t('missed'))}</th><th scope="col">{cap(t('accuracy'))}</th></tr></thead>
          <tbody>{rows.map((f) => { const [n, e] = fc[f]!; return <tr key={f}><th scope="row"><FingerTag finger={f} /></th><td>{n}</td><td>{e}</td><td>{Math.round((1 - e / n) * 100)}%</td></tr> })}</tbody>
        </table>
      )}
    </div>
  )
}
