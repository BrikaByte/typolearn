import { useMemo, useState } from 'react'
import { bookById } from '../content/books.ts'
import { dailyChallenges, dailyStreak, type DailyChallenge } from '../content/daily.ts'
import { LAYOUTS } from '../content/keyboards.ts'
import type { Run } from '../content/runs.ts'
import { challenges, dayKey, minutesByDay, streak } from '../stats/goals.ts'
import type { LevelCategory } from '../stats/levels.ts'
import { getData, setSettings, useData } from '../stats/store.ts'
import type { Play } from './App.tsx'
import { Icon, type IconName } from './Icon.tsx'
import { cap, locale, useT } from './i18n.ts'
import { textLang, playBook, playQuick } from './launch.ts'
import { Bar } from './Bar.tsx'

const QUICK: [LevelCategory, string, IconName][] = [['book', 'Books', 'book'], ['words', 'Words', 'words'], ['code', 'Code', 'code'], ['prompt', 'Prompts', 'prompt'], ['linux', 'Linux & Bash', 'terminal']]
const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
const shortDate = (d: string, opts: Intl.DateTimeFormatOptions) => new Date(`${d}T12:00:00`).toLocaleDateString(locale(), opts)

export function Today({ play, go }: { play: Play; go: (path: string) => void }) {
  const d = useData()
  const t = useT()
  const { settings, sessions, levels, daily } = d
  const today = dayKey(Date.now())
  const [date, setDate] = useState(today)
  const days = useMemo(() => Array.from({ length: 14 }, (_, i) => dayKey(Date.now() - i * 86400000)), [])
  const results = daily[date] ?? {}
  // A finished book challenge stays the passage you typed, even if you have changed language since.
  const typedLang = results.book && sessions.find((s) => s.at === results.book.at)?.lang
  const bookLang = typedLang ?? (settings.dailyLang === 'auto' ? textLang() : settings.dailyLang)
  const list = useMemo(() => dailyChallenges(date, bookLang), [date, bookLang])
  const doneCount = list.filter((c) => results[c.slot]).length
  const minutes = minutesByDay(sessions).get(today) ?? 0
  const goalStreak = streak(sessions, settings.dailyGoalMinutes)
  const challengeStreak = dailyStreak(daily, today)
  const bestBySlot = (slot: string) => Math.max(0, ...Object.values(daily).map((r) => r[slot]?.wpm ?? 0))

  const lastBook = [...sessions].reverse().find((s) => s.mode === 'book')
  const resume = lastBook?.contentId ? bookById(lastBook.contentId) : undefined
  const resumeAt = resume ? d.bookProgress[resume.id] ?? 0 : 0

  const nextChallenge = date === today ? list.find((c) => !results[c.slot]) : undefined

  /** Plays a challenge; Next goes to the next one of that day you haven't completed. */
  const start = (c: DailyChallenge, timed: boolean) => {
    const toRun = (x: DailyChallenge): Run => (timed ? { ...x.run, timeLimit: x.limit } : x.run)
    let i = list.indexOf(c)
    play(toRun(c), () => {
      while (++i < list.length) if (!getData().daily[date]?.[list[i].slot]) return toRun(list[i])
      return null
    })
  }

  const cards = (
    <ul className="daily">
      {list.map((c) => {
        const r = results[c.slot]
        const best = bestBySlot(c.slot)
        return (
          <li key={c.slot} className={`card daily-card${r ? ' done' : ''}`}>
            <div className="card-head">
              <span className="kicker">{t(c.label)}</span>
              {r && <span className="done-tag"><Icon name="check" size={14} /> {t('{wpm} wpm', { wpm: Math.round(r.wpm) })} · {Math.round(r.acc)}%{r.timed ? ` · ${t('in time')}` : ''}</span>}
            </div>
            <h3 className="daily-title" dir="auto">{c.run.title}</h3>
            <p className="tags">
              <span className={`lvl lvl-${c.run.difficulty}`}>{cap(t(c.run.difficulty ?? ''))}</span>
              <span>{t('{n} chars', { n: [...c.run.text].length })}</span>
            </p>
            {c.run.subtitle && <p className="muted small" dir="auto">{c.run.subtitle}</p>}
            {best > 0 && <p className="muted small">{t('Your best in this slot: {wpm} wpm', { wpm: Math.round(best) })}</p>}
            <div className="row">
              <button onClick={() => start(c, false)}>{r ? t('Again') : t('Start')}</button>
              <button onClick={() => start(c, true)} title={t('Finish before the clock runs out')}><Icon name="clock" size={14} /> {t('Beat {time}', { time: fmtTime(c.limit) })}</button>
            </div>
          </li>
        )
      })}
    </ul>
  )

  return (
    <section aria-labelledby="today-h" className="today">
      {!sessions.length ? (
        <header className="welcome">
          <h1 id="today-h">{t('Welcome to Typolearn')}</h1>
          <p className="lead">{t('Type faster. Learn more. Practise on real books, code, prompts and shell commands, and keep something from every passage.')}</p>
          <div className="welcome-paths">
            <div className="welcome-path">
              <Icon name="hand" size={20} />
              <h2>{t('New to touch typing?')}</h2>
              <p className="muted">{t('Short lessons teach each finger its keys, with on-screen hands to guide you.')}</p>
              <button className="primary" onClick={() => go('academy')}>{t('Start the Academy')}</button>
            </div>
            <div className="welcome-path">
              <Icon name="book" size={20} />
              <h2>{t('Already type?')}</h2>
              <p className="muted">{t('Jump into a short passage at a beginner level. It adapts as you go.')}</p>
              <button onClick={() => playQuick(play, 'book')}>{t('Type a book passage')}</button>
            </div>
          </div>
          {/* The hands and heatmap depend on the physical layout, and the app only sees characters, so ask up front. */}
          <div className="welcome-layout">
            <label className="setting-inline">
              <span>{t('Keyboard layout')}</span>
              <select value={settings.layout} onChange={(e) => setSettings({ layout: e.target.value })}>
                <option value="auto">{t('Match the language')}</option>
                {Object.values(LAYOUTS).map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            </label>
            <p className="muted small">{t('Sets the keyboard drawn in the Academy and the heatmap. Your keyboard cannot tell the app which keys you press, so pick the one printed on your keys.')}</p>
          </div>
        </header>
      ) : (
        <header className="today-head">
          <div>
            <h1 id="today-h">{shortDate(today, { weekday: 'long', month: 'long', day: 'numeric' })}</h1>
            <p className="muted">
              {t('{done} of {goal} min today', { done: Math.round(minutes), goal: settings.dailyGoalMinutes })}
              {goalStreak > 0 && <>, <Icon name="flame" size={14} /> {t('{n}-day streak', { n: goalStreak })}</>}
            </p>
          </div>
          <div className="row">
            {resume && resumeAt > 0 ? (
              <button className="primary" onClick={() => playBook(play, resume, resumeAt)}><Icon name="play" size={14} /> {t('Continue')} <bdi>{resume.title}</bdi></button>
            ) : nextChallenge ? (
              <button className="primary" onClick={() => start(nextChallenge, false)}><Icon name="play" size={14} /> {t("Today's challenge: {label}", { label: t(nextChallenge.label) })}</button>
            ) : (
              <button className="primary" onClick={() => playQuick(play, 'book')}><Icon name="play" size={14} /> {t('Type a passage')}</button>
            )}
            <button onClick={() => go('academy/drills')}><Icon name="drills" size={16} /> {t('Drill weak keys')}</button>
          </div>
        </header>
      )}

      <h2 className="section-h">{t('Quick start')}</h2>
      <p className="muted small section-sub">{t('A passage at your current level in each category.')}</p>
      <ul className="quick">
        {QUICK.map(([cat, label, icon]) => (
          <li key={cat}>
            <button className="quick-btn" onClick={() => playQuick(play, cat)}>
              <Icon name={icon} size={20} />
              <span>{t(label)}</span>
              <small className={`lvl lvl-${levels[cat]?.level ?? 'beginner'}`}>{cap(t(levels[cat]?.level ?? 'beginner'))}</small>
            </button>
          </li>
        ))}
      </ul>

      <div className="daily-head">
        <h2 className="section-h">{date === today ? t('Challenge of the day') : t('Challenges for {date}', { date: shortDate(date, { weekday: 'long', month: 'long', day: 'numeric' }) })}</h2>
        {doneCount < 4 && <span className="muted small">
          {t('{done} of 4 done', { done: doneCount })}{challengeStreak > 0 && <>, {t('{n}-day streak', { n: challengeStreak })}</>}
        </span>}
        <label className="daily-date">
          <span className="sr-only">{t('Day')}</span>
          <select value={date} onChange={(e) => setDate(e.target.value)}>
            {days.map((x, i) => (
              <option key={x} value={x}>{i === 0 ? t('Today') : i === 1 ? t('Yesterday') : shortDate(x, { weekday: 'short', month: 'short', day: 'numeric' })}{daily[x] ? ` · ${Object.keys(daily[x]).length}/4` : ''}</option>
            ))}
          </select>
        </label>
      </div>
      {doneCount === 4 ? (
        <>
          <div className="card all-done">
            <p><b>{t('All four done.')}</b>{challengeStreak > 0 && <> {t('{n}-day streak', { n: challengeStreak })}.</>}{date === today && <span className="muted"> {t('New ones tomorrow.')}</span>}</p>
            <ul>
              {list.map((c) => <li key={c.slot}><span className="muted small">{t(c.label)}</span><bdi>{c.run.title}</bdi><span>{t('{wpm} wpm', { wpm: Math.round(results[c.slot].wpm) })}</span></li>)}
            </ul>
          </div>
          <details className="more"><summary>{t('Type them again')}</summary>{cards}</details>
        </>
      ) : cards}

      <h2 className="section-h">{t('Goals')}</h2>
      <div className="goals">
        <Bar label={t('Minutes today')} value={minutes} goal={settings.dailyGoalMinutes} />
        {challenges(sessions).map((c) => <Bar key={c.id} label={`${t(c.period)}: ${t(c.text)}`} value={c.value} goal={c.goal} />)}
      </div>
    </section>
  )
}
