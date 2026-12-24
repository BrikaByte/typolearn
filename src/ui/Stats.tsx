import { BOOKS, bookById } from '../content/books.ts'
import { ALGORITHMS, algoById } from '../content/code.ts'
import { CODE_LANGS, LANGUAGES, type CodeLang } from '../content/types.ts'
import { ACHIEVEMENTS, challenges, dayKey, minutesByDay, streak, weekSessions } from '../stats/goals.ts'
import { useState } from 'react'
import { SLOTS, dailyStreak } from '../content/daily.ts'
import { MODE_LABELS, type Mode } from '../content/runs.ts'
import { LEVEL_CATEGORIES } from '../stats/levels.ts'
import { bestRows } from '../stats/pb.ts'
import { deleteSession, useData, type SessionRecord } from '../stats/store.ts'
import type { Play } from './App.tsx'
import { Bar } from './Bar.tsx'
import { LineChart } from './Chart.tsx'
import { Heatmap } from './Heatmap.tsx'
import { Icon } from './Icon.tsx'
import { Choice } from './Choice.tsx'
import { cap, locale, useT } from './i18n.ts'
import { playQuick } from './launch.ts'

const langName = (l: string) => (l.startsWith('code:') ? CODE_LANGS[l.slice(5) as CodeLang] ?? l : LANGUAGES[l]?.name ?? l)

function groupRows(sessions: SessionRecord[], key: (s: SessionRecord) => string) {
  const g = new Map<string, SessionRecord[]>()
  for (const s of sessions) {
    const k = key(s)
    const xs = g.get(k)
    if (xs) xs.push(s)
    else g.set(k, [s])
  }
  return [...g].map(([k, xs]) => ({
    k, n: xs.length, wpm: xs.reduce((a, s) => a + s.wpm, 0) / xs.length, best: Math.max(...xs.map((s) => s.wpm)),
    acc: xs.reduce((a, s) => a + s.acc, 0) / xs.length, min: xs.reduce((a, s) => a + s.ms, 0) / 60000,
  })).sort((a, b) => b.n - a.n)
}

export function Stats({ play }: { play: Play }) {
  const d = useData()
  const t = useT()
  const { sessions, settings } = d
  const [cat, setCat] = useState('')
  const [tab, setTab] = useState('overview')
  const [allAwards, setAllAwards] = useState(false)
  const [allHistory, setAllHistory] = useState(false)
  const [range, setRange] = useState(60) // sessions shown in the charts; 0 = all
  const today = minutesByDay(sessions).get(dayKey(Date.now())) ?? 0
  const week = weekSessions(sessions)
  const last = sessions.filter((s) => !cat || s.mode === cat).slice(-range || 0)
  const day = (at: number) => new Date(at).toLocaleDateString(locale(), { month: 'short', day: 'numeric' })
  const fmtDate = (i: number) => day(last[i].at)
  const cons = last.filter((s) => s.consistency !== undefined)

  if (!sessions.length) return (
    <section aria-labelledby="stats-h">
      <header className="page-head"><div><h1 id="stats-h">{t('Progress')}</h1><p className="lead">{t('Speed, accuracy, goals and the keys that slow you down.')}</p></div></header>
      <div className="empty-state">
        <h2>{t('Nothing to show yet')}</h2>
        <p>{t('Type one passage and this page fills in: your speed over time, a heatmap of missed keys and your goals.')}</p>
        <button className="primary" onClick={() => playQuick(play, 'book')}><Icon name="play" size={16} /> {t('Type a short passage')}</button>
      </div>
    </section>
  )

  const DAY = 86400000
  const avg = (xs: SessionRecord[], k: 'wpm' | 'acc') => xs.reduce((n, s) => n + s[k], 0) / xs.length
  const between = (from: number, to: number) => sessions.filter((s) => (!cat || s.mode === cat) && s.at > Date.now() - from * DAY && s.at <= Date.now() - to * DAY)
  const thisWeek = between(7, 0)
  const lastWeek = between(14, 7)
  // After a week away, show where you left off instead of an empty tile.
  const main = thisWeek.length ? thisWeek : last.slice(-10)
  const change = thisWeek.length && lastWeek.length ? Math.round(avg(thisWeek, 'wpm') - avg(lastWeek, 'wpm')) : null

  const totalMin = d.totals.ms / 60000
  const tiles: [string, string][] = [
    [t('Avg accuracy'), `${Math.round(d.totals.accSum / (d.totals.sessions || 1))}%`],
    [t('Time typed'), totalMin >= 60 ? `${(totalMin / 60).toFixed(1)} ${t('h')}` : `${Math.round(totalMin)} ${t('min')}`],
    [t('Streak'), t('{n} days', { n: streak(sessions, settings.dailyGoalMinutes) })],
    [t('Best wpm'), String(Math.round(d.totals.best))],
  ]
  const rest: [string, string][] = [
    [t('Sessions'), d.totals.sessions.toLocaleString(locale())],
    [t('Avg wpm, last 10'), String(Math.round(avg(sessions.slice(-10), 'wpm')))],
    [t('Words typed'), d.totals.words.toLocaleString(locale())],
    [t('Characters'), d.totals.chars.toLocaleString(locale())],
  ]
  const bursts = sessions.map((s) => s.burst).filter((v): v is number => v !== undefined)
  if (bursts.length) rest.push([t('Best burst'), String(Math.round(Math.max(...bursts)))])
  const consistencies = sessions.map((s) => s.consistency).filter((v): v is number => v !== undefined)
  if (consistencies.length) rest.push([t('Avg consistency'), `${Math.round(consistencies.reduce((a, b) => a + b, 0) / consistencies.length)}%`])
  const awards = [...ACHIEVEMENTS].sort((a, b) => Number(!!d.achievements[b.id]) - Number(!!d.achievements[a.id]))
  const gotAny = awards.some((a) => d.achievements[a.id])
  const pbs = bestRows(sessions)
  const history = [...sessions].reverse()
  const modes = [...new Set(sessions.map((s) => s.mode))]
  const dailyDays = Object.keys(d.daily).sort()
  const dailyDone = dailyDays.reduce((n, k) => n + Object.keys(d.daily[k]).length, 0)
  const weekly: [string, number, number][] = [
    [t('algorithms this week'), new Set(week.filter((s) => s.mode === 'code' && s.complete).map((s) => s.contentId)).size, settings.weeklyAlgoGoal],
    [t('passages this week'), week.filter((s) => s.mode === 'book' && s.complete).length, settings.weeklyPassageGoal],
  ]

  const grid = (xs: [string, string][]) => <div className="tiles">{xs.map(([k, v]) => <div key={k} className="tile"><b>{v}</b><span>{k}</span></div>)}</div>
  const panel = (id: string, label: string, body: React.ReactNode) => tab === id && <div role="tabpanel" aria-label={t(label)}>{body}</div>

  return (
    <section aria-labelledby="stats-h" className="stats">
      <header className="page-head"><div><h1 id="stats-h">{t('Progress')}</h1><p className="lead">{t('Speed, accuracy, goals and the keys that slow you down.')}</p></div></header>
      <Choice tabs className="tabs page-tabs" aria-label={t('Progress sections')} value={tab} onPick={setTab}
        options={[['overview', t('Overview')], ['keys', t('Keys')], ['bests', t('Bests')], ['achievements', t('Achievements')], ['history', t('History')]] as const} />

      {panel('overview', 'Overview', <>
      <div className="main-metric">
        <div className="chart-head">
          <div>
            <h2 className="section-h">{thisWeek.length ? t('Average speed, last 7 days') : t('Average speed, last {n} sessions', { n: main.length })}</h2>
            <p className="metric"><b>{main.length ? Math.round(avg(main, 'wpm')) : '—'}</b> {t('wpm')}
              {change !== null && <span className={change > 0 ? 'up' : 'muted'}>{change ? t(change > 0 ? '{n} wpm faster than the 7 days before' : '{n} wpm slower than the 7 days before', { n: Math.abs(change) }) : t('The same as the 7 days before')}</span>}
            </p>
          </div>
          <div className="chart-filters">
            <Choice className="seg seg-sm" aria-label={t('Category')} value={cat} onPick={setCat} options={['', ...modes].map((m) => [m, m ? t(MODE_LABELS[m as Mode] ?? m) : t('All')] as const)} />
            <Choice className="seg seg-sm" aria-label={t('Range')} value={range} onPick={setRange} options={[20, 60, 0].map((r) => [r, r ? t('Last {n}', { n: r }) : t('All')] as const)} />
          </div>
        </div>
        <LineChart values={last.map((s) => s.wpm)} label={t('Speed, last {n} sessions', { n: last.length })} unit={` ${t('wpm')}`} min={0} pointLabel={fmtDate} />
      </div>
      {grid(tiles)}
      <details className="more">
        <summary>{t('All totals')}</summary>
        {grid(rest)}
      </details>

      <h2 className="section-h">{t('Goals')}</h2>
      <div className="goals">
        <Bar label={t('Minutes today')} value={today} goal={settings.dailyGoalMinutes} />
        {weekly.filter(([, , g]) => g > 0).map(([l, v, g]) => <Bar key={l} label={cap(l)} value={v} goal={g} />)}
        {challenges(sessions).map((c) => <Bar key={c.id} label={`${t(c.period)}: ${t(c.text)}`} value={c.value} goal={c.goal} />)}
      </div>

      <h2 className="section-h">{t('Accuracy and consistency')}</h2>
      <LineChart values={last.map((s) => s.acc)} label={t('Accuracy, last {n} sessions', { n: last.length })} unit="%" max={100} color="var(--ok)" pointLabel={fmtDate} />
      {cons.length > 0 && <LineChart values={cons.map((s) => s.consistency!)} label={t('Consistency, last {n} sessions', { n: cons.length })} unit="%" max={100} color="var(--f)" pointLabel={(i) => day(cons[i].at)} />}

      <div className="two-col">
        <div>
          <h2 className="section-h">{t('Levels')}</h2>
          <div className="table-scroll" tabIndex={0} role="region" aria-label={t('Levels')}><table className="t">
            <thead><tr><th scope="col">{t('Category')}</th><th scope="col">{t('Level')}</th><th scope="col">{t('Since')}</th><th scope="col">{t('Changes')}</th></tr></thead>
            <tbody>
              {LEVEL_CATEGORIES.map((c) => {
                const l = d.levels[c]
                return (
                  <tr key={c}>
                    <th scope="row">{t(MODE_LABELS[c])}</th>
                    <td className={`lvl lvl-${l?.level ?? 'beginner'}`}>{cap(t(l?.level ?? 'beginner'))}</td>
                    <td>{l?.changedAt ? new Date(l.changedAt).toLocaleDateString(locale(), { month: 'short', day: 'numeric' }) : '—'}</td>
                    <td title={t('automatic / set by you')}>{l ? `${l.history.filter((h) => h.auto).length} / ${l.history.filter((h) => !h.auto).length}` : '—'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table></div>
          <p className="muted small">{settings.adaptive ? t('Adaptive difficulty is on.') : t('Adaptive difficulty is off; levels change only when you pick one.')}</p>
        </div>
        <div>
          <h2 className="section-h">{t('Challenge of the day')} <small className="muted">{t('{n} completed', { n: dailyDone })} · {t('{n}-day streak', { n: dailyStreak(d.daily, dayKey(Date.now())) })}</small></h2>
          <div className="table-scroll" tabIndex={0} role="region" aria-label={t('Challenge of the day')}><table className="t">
            <thead><tr><th scope="col">{t('Category')}</th><th scope="col">{t('Done')}</th><th scope="col">{t('Best wpm')}</th><th scope="col">{t('Best acc')}</th></tr></thead>
            <tbody>
              {SLOTS.map(({ id, label }) => {
                const rs = dailyDays.map((k) => d.daily[k][id]).filter(Boolean)
                return (
                  <tr key={id}>
                    <th scope="row">{t(label)}</th><td>{rs.length}</td>
                    <td>{rs.length ? Math.round(Math.max(...rs.map((r) => r.wpm))) : '—'}</td>
                    <td>{rs.length ? `${Math.round(Math.max(...rs.map((r) => r.acc)))}%` : '—'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table></div>
        </div>
      </div>

      <div className="two-col">
        <Table title={t('By language')} rows={groupRows(sessions, (s) => s.lang)} name={langName} />
        <Table title={t('By mode')} rows={groupRows(sessions, (s) => s.mode)} name={(k) => t(MODE_LABELS[k as Mode] ?? k)} />
      </div>

      </>)}

      {panel('keys', 'Keys', <>
      <h2 className="section-h">{t('Keyboard heatmap')}</h2>
      <p className="muted small">{t('Each key shows how often you miss it. Click a key for details and a drill built around it.')}</p>
      <Heatmap play={play} />

      </>)}

      {panel('bests', 'Bests', <>
      <h2 className="section-h">{t('Personal bests')} <small className="muted">{t('{n} categories', { n: pbs.length })}</small></h2>
      {pbs.length ? (
        <div className="table-scroll" tabIndex={0} role="region" aria-label={t('Personal bests')}><table className="t">
          <thead><tr><th scope="col">{t('Mode')}</th><th scope="col">{t('Language')}</th><th scope="col">{t('Best wpm')}</th><th scope="col">{t('Accuracy')}</th><th scope="col">{t('Set')}</th><th scope="col">{t('PBs')}</th></tr></thead>
          <tbody>
            {pbs.map((p) => (
              <tr key={p.key}>
                <th scope="row">{t(MODE_LABELS[p.mode])}</th>
                <td>{langName(p.lang)}</td>
                <td>{Math.round(p.wpm)}</td>
                <td>{Math.round(p.acc)}%</td>
                <td>{new Date(p.at).toLocaleDateString(locale(), { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                <td>{p.improvements}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      ) : <p className="muted small">{t('Finish a session and your best result per mode and language shows up here.')}</p>}

      <div className="two-col">
        <div>
          <h2 className="section-h">{t('Books finished')} <small className="muted">{d.completedBooks.length}/{BOOKS.length}</small></h2>
          {d.completedBooks.length ? <ul className="plain">{d.completedBooks.map((id) => <li key={id}><bdi>{bookById(id)?.title ?? id}</bdi></li>)}</ul> : <p className="muted small">{t('None yet')}</p>}
        </div>
        <div>
          <h2 className="section-h">{t('Algorithms typed')} <small className="muted">{new Set(d.completedAlgos.map((k) => k.split(':')[0])).size}/{ALGORITHMS.length}</small></h2>
          {d.completedAlgos.length ? (
            <ul className="plain">{d.completedAlgos.map((k) => { const [id, l] = k.split(':'); return <li key={k}>{algoById(id)?.title ?? id} <span className="muted">{CODE_LANGS[l as CodeLang]}</span></li> })}</ul>
          ) : <p className="muted small">{t('None yet')}</p>}
        </div>
      </div>

      </>)}

      {panel('achievements', 'Achievements', <>
      <h2 className="section-h">{t('Achievements')} <small className="muted">{Object.keys(d.achievements).length}/{ACHIEVEMENTS.length}</small></h2>
      <ul className="achievements">
        {(allAwards || !gotAny ? awards : awards.filter((a) => d.achievements[a.id])).map((a) => {
          const at = d.achievements[a.id]
          return (
            <li key={a.id} className={at ? 'got' : ''} title={at ? t('Earned {date}', { date: new Date(at).toLocaleDateString(locale()) }) : t('Not earned yet')}>
              <b><Icon name="star" size={14} filled={!!at} /> {t(a.title)}</b><span>{t(a.detail)}</span>
            </li>
          )
        })}
      </ul>
      {!allAwards && gotAny && awards.some((a) => !d.achievements[a.id]) && <button onClick={() => setAllAwards(true)}>{t('Show all {n}', { n: awards.length })}</button>}
      </>)}

      {panel('history', 'History', <>
      <h2 className="section-h">{t('History')} <small className="muted">{t('{n} sessions saved', { n: sessions.length })}</small></h2>
      <div className="table-scroll" tabIndex={0} role="region" aria-label={t('History')}>
        <table className="t history">
          <thead><tr><th scope="col">{t('When')}</th><th scope="col">{t('Mode')}</th><th scope="col">{t('Language')}</th><th scope="col">{t('WPM')}</th><th scope="col">{t('Accuracy')}</th><th scope="col">{t('Time')}</th><th scope="col">{t('Characters')}</th><th scope="col"><span className="sr-only">{t('Delete')}</span></th></tr></thead>
          <tbody>
            {(allHistory ? history : history.slice(0, 20)).map((s, i) => (
              <tr key={`${s.at}-${i}`}>
                <td>{new Date(s.at).toLocaleString(locale(), { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</td>
                <td>{t(MODE_LABELS[s.mode] ?? s.mode)}</td>
                <td>{langName(s.lang)}</td>
                <td>{Math.round(s.wpm)}</td>
                <td>{Math.round(s.acc)}%</td>
                <td>{Math.round(s.ms / 1000)}s</td>
                <td>{s.chars}</td>
                <td><button className="icon" title={t('Delete this session')} aria-label={t('Delete this session')} onClick={() => confirm(t('Delete this session? Its numbers will be removed from your totals.')) && deleteSession(s)}><Icon name="x" size={14} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!allHistory && history.length > 20 && <button onClick={() => setAllHistory(true)}>{t('Show all {n}', { n: history.length })}</button>}

      </>)}
    </section>
  )
}

function Table({ title, rows, name }: { title: string; rows: ReturnType<typeof groupRows>; name: (k: string) => string }) {
  const t = useT()
  return (
    <div>
      <h2 className="section-h">{title}</h2>
      <div className="table-scroll" tabIndex={0} role="region" aria-label={title}><table className="t">
        <thead><tr><th scope="col">{title}</th><th scope="col">{t('Sessions')}</th><th scope="col">{t('Avg wpm')}</th><th scope="col">{t('Best')}</th><th scope="col">{t('Acc')}</th><th scope="col">{t('Min')}</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.k}><th scope="row">{name(r.k)}</th><td>{r.n}</td><td>{Math.round(r.wpm)}</td><td>{Math.round(r.best)}</td><td>{Math.round(r.acc)}%</td><td>{Math.round(r.min)}</td></tr>
          ))}
        </tbody>
      </table></div>
    </div>
  )
}
