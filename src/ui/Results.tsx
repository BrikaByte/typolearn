import { useEffect, useMemo, useState } from 'react'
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
import { useData } from '../stats/store.ts'
import { LineChart } from './Chart.tsx'
import { FINGERS } from '../content/keyboards.ts'
import { fingerCounts } from '../stats/academy.ts'
import { ASSISTS } from '../content/academy.ts'
import { FingerTag } from './Hands.tsx'
import { Icon } from './Icon.tsx'
import { useT } from './i18n.ts'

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
    .filter((s) => s.complete && s.mode === run.mode && s.lang === run.lang && s !== outcome?.record)
    .slice(-10), [sessions, run.mode, run.lang, outcome])
  const priorWpm = prior.length ? prior.reduce((n, s) => n + s.wpm, 0) / prior.length : 0
  const priorAcc = prior.length ? prior.reduce((n, s) => n + s.acc, 0) / prior.length : 0
  const dWpm = Math.round(st.wpm - priorWpm)
  const dAcc = st.accuracy - priorAcc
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

  return (
    <section className="results" aria-label={t('Results')}>
      <div className="result-head">
        <div className="big"><span>{t('Words per minute')}</span><b>{Math.round(st.wpm)}</b></div>
        <div className="big"><span>{t('Accuracy')}</span><b>{Math.round(st.accuracy)}%</b></div>
        <dl className="small-stats">
          <div><dt>{t('Raw wpm')}</dt><dd>{Math.round(st.raw)}</dd></div>
          <div><dt>{t('Consistency')}</dt><dd>{Math.round(consistency(session))}%</dd></div>
          <div><dt>{t('Burst')}</dt><dd>{Math.round(burst(session))}</dd></div>
          <div><dt>{t('Time')}</dt><dd>{Math.round(st.elapsedMs / 1000)}s</dd></div>
          <div><dt>{t('Characters')}</dt><dd title={t('correct / incorrect')}>{st.correct}/{st.incorrect}</dd></div>
          <div><dt>{t('Mistakes')}</dt><dd>{st.mistakes}</dd></div>
          <div><dt>{t('Level')}</dt><dd>{run.difficulty ? t(run.difficulty) : '—'}</dd></div>
        </dl>
      </div>
      {prior.length > 0 && (
        <p className="muted small">
          {t('{runs} in {mode} ({lang}) averaged {wpm} wpm at {acc}%. This one: {dwpm} wpm, {dacc}% accuracy.', {
            runs: prior.length === 1 ? t('Your previous run') : t('Your last {n} runs', { n: prior.length }),
            mode: t(MODE_LABELS[run.mode] ?? run.mode), lang: langLabel, wpm: Math.round(priorWpm), acc: Math.round(priorAcc),
            dwpm: `${dWpm >= 0 ? '+' : ''}${dWpm}`, dacc: `${dAcc >= 0 ? '+' : ''}${dAcc.toFixed(1)}`,
          })}
        </p>
      )}
      <div className="row actions">
        <button className="primary" onClick={onNext}>{run.academy ? (outcome?.academy?.passed && academy.progression === 'auto' ? t('Next lesson') : t('Again, new text')) : t('Next')} <kbd>Enter</kbd></button>
        <button onClick={onRetry}>{t('Retry')} <kbd>Shift</kbd>+<kbd>Enter</kbd></button>
        <button onClick={onBack}>{t('Back')} <kbd>Esc</kbd></button>
      </div>
      {outcome?.personalBest && (
        <p className="badge">
          {t('New personal best for {lang}: {wpm} wpm', { lang: langLabel, wpm: Math.round(outcome.pb?.wpm ?? st.wpm) })}
          {!!outcome.pb?.prev && <> ({t('was {wpm}', { wpm: Math.round(outcome.pb.prev) })})</>}
        </p>
      )}
      {outcome?.earned.map((id) => {
        const a = ACHIEVEMENTS.find((x) => x.id === id)!
        return <p key={id} className="badge">{t('Achievement: {title}: {detail}', { title: t(a.title), detail: t(a.detail) })}</p>
      })}
      {outcome?.level && (
        <p className="badge">
          {t('{mode}: level {dir} to {level}.', { mode: t(MODE_LABELS[outcome.level.cat]), dir: t(DIFF_ORDER.indexOf(outcome.level.to) > DIFF_ORDER.indexOf(outcome.level.from) ? 'up' : 'down'), level: t(outcome.level.to) })}
          {DIFF_ORDER.indexOf(outcome.level.to) < DIFF_ORDER.indexOf(outcome.level.from) && ` ${t('Accuracy first, speed follows.')}`}
        </p>
      )}
      {outcome?.dailyBest && <p className="badge">{t('Challenge of the day: new best for this challenge')}</p>}
      {run.timeLimit && session.typed.length < session.target.length && <p className="muted">{t('Time ran out at {pct}%. Try again, or play it untimed from Today.', { pct: Math.round(st.progress * 100) })}</p>}
      {!outcome && <p className="muted">{t('Too short to save to your stats.')}</p>}
      {run.academy && <AcademyResult run={run} outcome={outcome} chars={profile.chars} />}

      <LineChart values={series} label={t('Speed during this session')} unit={` ${t('wpm')}`} min={0} pointLabel={(i) => t('at {n}s', { n: i + 1 })} />

      {!run.code && !run.multiline && <WordHeat words={speeds} />}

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


      {settings.showLearning && run.book && <BookLearning run={run} quiz={settings.showQuiz} />}
      {settings.showLearning && run.mode === 'linux' && run.exerciseId && <ShellLearning id={run.exerciseId} />}
      {settings.showLearning && run.algoId && run.code && <AlgoLearning id={run.algoId} lang={run.code} onPractice={onPractice} />}
    </section>
  )
}

/** Per-word burst heatmap: colour steps are the run's own speed quartiles, not fixed wpm. */
function WordHeat({ words }: { words: WordSpeed[] }) {
  const t = useT()
  if (words.length < 2) return null
  const vals = words.map((w) => w.wpm).sort((a, b) => a - b)
  const steps = [0.15, 0.35, 0.65, 0.85].map((p) => vals[Math.floor((vals.length - 1) * p)])
  const round = (v: number) => (Number.isFinite(v) ? Math.round(v) : '∞')
  return (
    <div className="word-heat">
      <h3>{t('Word speed')}</h3>
      <p className="muted small">
        {t('Each word is coloured by how fast you typed it: under {s0} wpm, then {s1}, {s2}, {s3} and over. A red word was typed wrong.', { s0: round(steps[0]), s1: round(steps[1]), s2: round(steps[2]), s3: round(steps[3]) })}
      </p>
      <div className="heat-words" dir="auto">
        {words.map((w, i) => (
          <span key={i} title={t('{wpm} wpm', { wpm: round(w.wpm) })}
            className={`${w.wrong ? 'err' : `b${steps.filter((s) => w.wpm >= s).length}`}${w.done ? '' : ' dim'}`}>{w.text}</span>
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
      <h2>{a.title}</h2>
      <p>{a.explanation}</p>
      <dl className="complexity">
        <div><dt>{t('Time')}</dt><dd>{a.time}</dd></div>
        <div><dt>{t('Space')}</dt><dd>{a.space}</dd></div>
      </dl>
      <h3>{t('Concepts')}</h3>
      <div className="chips">{a.concepts.map((c) => <span key={c} className="chip">{c}</span>)}</div>
      {paths.length > 0 && <p className="muted">{t('Part of: {paths}', { paths: paths.map((p) => p.title).join(', ') })}</p>}
      {others.length > 0 && (
        <>
          <h3>{t('Type it in another language')}</h3>
          <div className="row">{others.map((l) => <button key={l} onClick={() => onPractice(l)}>{CODE_LANGS[l]}</button>)}</div>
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
      <p>{e.explanation}</p>
      {e.breakdown && (
        <dl className="breakdown">
          {e.breakdown.map(([code, what]) => <div key={code}><dt><code>{code}</code></dt><dd>{what}</dd></div>)}
        </dl>
      )}
    </div>
  )
}

/** Lesson verdict: stars against the goal, assistance changes, and the fingers behind the mistakes. */
function AcademyResult({ run, outcome, chars }: { run: Run; outcome: Outcome | null; chars: Record<string, [number, number]> }) {
  const t = useT()
  const a = run.academy!
  const o = outcome?.academy
  const fc = fingerCounts(chars, a.layout)
  const rows = FINGERS.filter((f) => fc[f]?.[0])
  return (
    <div className="academy-result">
      <p className={o?.passed ? 'badge' : 'muted'}>
        <span className="stars" role="img" aria-label={t('{n} of 3 stars', { n: o?.stars ?? 0 })}>{[0, 1, 2].map((i) => <Icon key={i} name="star" size={16} filled={i < (o?.stars ?? 0)} />)}</span>{' '}
        {o?.passed ? (o.first ? t('Lesson passed. The next one is open.') : t('Lesson passed.')) : t('Goal: {acc}% accuracy{wpm}, to the end of the text.', { acc: a.goal.acc, wpm: a.goal.wpm ? ` ${t('and {wpm} wpm', { wpm: a.goal.wpm })}` : '' })}
      </p>
      {o?.assist && <p className="badge">{t('Assistance {dir} to {to}.', { dir: t(ASSISTS.indexOf(o.assist.to) > ASSISTS.indexOf(o.assist.from) ? 'down' : 'up'), to: t(o.assist.to) })}</p>}
      {rows.length > 0 && (
        <table className="t finger-table">
          <caption className="sr-only">{t('Accuracy per recommended finger')}</caption>
          <thead><tr><th scope="col">{t('finger')}</th><th scope="col">{t('keys')}</th><th scope="col">{t('missed')}</th><th scope="col">{t('accuracy')}</th></tr></thead>
          <tbody>{rows.map((f) => { const [n, e] = fc[f]!; return <tr key={f}><th scope="row"><FingerTag finger={f} /></th><td>{n}</td><td>{e}</td><td>{Math.round((1 - e / n) * 100)}%</td></tr> })}</tbody>
        </table>
      )}
    </div>
  )
}
