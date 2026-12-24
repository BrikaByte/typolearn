import { Component, lazy, startTransition, Suspense, useEffect, useRef, useState } from 'react'
import { algoRun, type Run } from '../content/runs.ts'
import { algoById } from '../content/code.ts'
import type { Session } from '../engine/session.ts'
import { recordSession, type Outcome } from '../stats/record.ts'
import { streak, minutesByDay, dayKey } from '../stats/goals.ts'
import { deleteDamaged, getData, setSettings, update, useDamaged, useData, useSaveError } from '../stats/store.ts'
import { setAmbient } from './sound.ts'
import { TypingTest } from './TypingTest.tsx'
import { Today } from './Today.tsx'
import { Icon, type IconName } from './Icon.tsx'
import { exportBackup, exportDamaged } from './backup.ts'
import { loadLang, locale, shownLang, useT } from './i18n.ts'
import { playWordDrill } from './launch.ts'
import { SHELVES } from './shelves.ts'

// Today and the typing screen load with the app; the rest follows once it is on screen (`warm`).
const views = {
  library: () => import('./Library.tsx'),
  academy: () => import('./Academy.tsx'),
  shadow: () => import('./Shadow.tsx'),
  results: () => import('./Results.tsx'),
  stats: () => import('./Stats.tsx'),
  settings: () => import('./Settings.tsx'),
}
const Library = lazy(() => views.library().then((m) => ({ default: m.Library })))
const Academy = lazy(() => views.academy().then((m) => ({ default: m.Academy })))
const LessonStage = lazy(() => views.academy().then((m) => ({ default: m.LessonStage })))
const Shadow = lazy(() => views.shadow().then((m) => ({ default: m.Shadow })))
const Results = lazy(() => views.results().then((m) => ({ default: m.Results })))
const Stats = lazy(() => views.stats().then((m) => ({ default: m.Stats })))
const Settings = lazy(() => views.settings().then((m) => ({ default: m.Settings })))
/** Fetched early, so a lost connection or a new deploy during a run cannot cost you its results page. */
const warm = () => Object.values(views).forEach((load) => load().catch(() => {})) // a failed one is tried again when opened

const VIEWS: [id: string, label: string, icon: IconName][] = [
  ['today', 'Today', 'today'], ['library', 'Library', 'library'], ['academy', 'Academy', 'hand'], ['progress', 'Progress', 'progress'], ['settings', 'Settings', 'settings'],
]

/** Starts a run; `next` builds the follow-up (next passage, next algorithm, a new drill). */
export type Play = (run: Run, next?: () => Run | null) => void

const FONTS: Record<string, string> = {
  mono: 'ui-monospace, "JetBrains Mono", "Cascadia Code", "SF Mono", Menlo, Consolas, monospace',
  sans: 'system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Arabic", sans-serif',
  serif: 'Charter, "Iowan Old Style", Georgia, "Noto Serif", "Noto Naskh Arabic", serif',
}

// Routes live in the hash (#/today, #/library/code, #/type) so Back, reload and links behave.
const readRoute = () => {
  let [view = 'today', sub = ''] = location.hash.replace(/^#\/?/, '').split('/')
  if (view === 'drills') [view, sub] = ['academy', 'drills'] // old links: drills now live in the Academy
  return { view: view === 'type' || VIEWS.some((v) => v[0] === view) ? view : 'today', sub }
}
/** The Typolearn mark: a keycap with a "t" and a caret. Same drawing as public/favicon.svg. */
const Logo = () => (
  <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden>
    <rect width="32" height="32" rx="8" fill="var(--accent)" />
    <path d="M11.5 8v11a3 3 0 0 0 3 3H16M8 12.5h7.5M19.5 22H25" fill="none" stroke="var(--on-accent)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/** A page chunk that fails to load (offline, or replaced by a new deploy) must not blank the app. */
class PageError extends Component<{ children: React.ReactNode; fallback: React.ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError = () => ({ failed: true })
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

interface FocusSummary { minutes: number; planned: number; sessions: number; chars: number }

/** What the focus block came to. Native dialog: Escape closes it and Tab stays inside. */
function FocusDone({ s, onAgain, onClose }: { s: FocusSummary; onAgain: () => void; onClose: () => void }) {
  const t = useT()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { ref.current?.showModal() }, [])
  return (
    <dialog ref={ref} className="modal-card" aria-labelledby="focus-title" onClose={onClose}>
      <h2 id="focus-title">{t(s.minutes >= s.planned ? 'Focus session complete' : 'Focus session ended')}</h2>
      <p>{s.sessions
        ? t('{minutes} minutes, {sessions} sessions, {chars} characters typed.', { minutes: s.minutes, sessions: s.sessions, chars: s.chars.toLocaleString(locale()) })
        : t('{n} minutes up. Nothing typed this time.', { n: s.minutes })}</p>
      <div className="row">
        <button className="primary" autoFocus onClick={onAgain}>{t('Another {n} minutes', { n: s.planned })}</button>
        <button onClick={onClose}>{t('Done')}</button>
      </div>
    </dialog>
  )
}

const startFocus = (minutes: number) => update({ focus: { minutes, startedAt: Date.now(), endsAt: Date.now() + minutes * 60000 } })

const go = (path: string) => { if (location.hash !== `#/${path}`) location.hash = `/${path}` }

export function App() {
  const data = useData()
  const saveError = useSaveError()
  const damaged = useDamaged()
  const t = useT()
  const { settings } = data
  const [route, setRoute] = useState(readRoute)
  const [active, setActive] = useState<{ run: Run; next?: () => Run | null; key: number } | null>(null)
  const [result, setResult] = useState<{ session: Session; outcome: Outcome | null } | null>(null)
  const { focus } = data
  const [focusSummary, setFocusSummary] = useState<FocusSummary | null>(null)
  const [now, setNow] = useState(Date.now())
  const typing = route.view === 'type' && !!active

  useEffect(() => {
    // A transition, so the old page stays until the next one is ready, without a blank frame.
    const onHash = () => startTransition(() => {
      const r = readRoute()
      setRoute(r)
      if (r.view !== 'type') (setActive(null), setResult(null))
    })
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  useEffect(() => { const id = setTimeout(warm, 500); return () => clearTimeout(id) }, [])
  // A reload or link to #/type has no run to show.
  useEffect(() => { if (route.view === 'type' && !active) location.replace('#/today') }, [route.view, active])

  const play: Play = (run, next) => {
    setResult(null)
    setActive((a) => ({ run, next, key: (a?.key ?? 0) + 1 }))
    go('type')
  }
  const back = () => (history.length > 1 ? history.back() : location.replace('#/today'))

  const lang = shownLang(settings.uiLang)
  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = settings.theme
    root.dataset.motion = settings.reduceMotion ? 'reduced' : ''
    root.lang = lang
    root.dir = lang === 'ar' ? 'rtl' : 'ltr'
    const custom = settings.customFont.replace(/["';{}\\]/g, '').trim()
    root.style.setProperty('--type-font', settings.font === 'custom' && custom ? `"${custom}", ${FONTS.mono}` : FONTS[settings.font] ?? FONTS.mono)
    root.style.setProperty('--type-size', `${settings.fontSize}px`)
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', getComputedStyle(root).getPropertyValue('--bg').trim())
  }, [settings.reduceMotion, settings.theme, lang, settings.font, settings.customFont, settings.fontSize])

  // A restored backup, a reset or another tab can switch to a language that is not loaded yet.
  const [, redraw] = useState('')
  useEffect(() => { loadLang(settings.uiLang).then(() => redraw(settings.uiLang)) }, [settings.uiLang])

  useEffect(() => setAmbient(settings.ambient, settings.volume), [settings.ambient, settings.volume])

  const focusSoFar = (minutes: number): FocusSummary => {
    const done = getData().sessions.filter((s) => s.at >= focus!.startedAt)
    return { minutes, planned: focus!.minutes, sessions: done.length, chars: done.reduce((n, s) => n + s.chars, 0) }
  }
  const endFocus = () => {
    const so = focusSoFar(Math.floor((Date.now() - focus!.startedAt) / 60000))
    if (so.minutes || so.sessions) setFocusSummary(so) // cancelled at once: nothing to sum up
    update({ focus: null })
  }

  // The timer is stored, so a reload mid-session continues it. A timer that ran out while the
  // app was closed is cleared without a summary: nobody was there to see it.
  useEffect(() => {
    if (!focus) return
    const id = setInterval(() => {
      const at = Date.now()
      setNow(at)
      if (at < focus.endsAt) return
      if (at - focus.endsAt < 60000) {
        setFocusSummary(focusSoFar(focus.minutes))
        update((d) => ({ focusDone: d.focusDone + 1, focus: null }))
      } else update({ focus: null })
    }, 1000)
    return () => clearInterval(id)
  }, [focus]) // eslint-disable-line react-hooks/exhaustive-deps

  const shelf = SHELVES.some((s) => s[0] === route.sub) ? route.sub : SHELVES.some((s) => s[0] === settings.shelf) ? settings.shelf : 'words'
  const open = (view: string) => go(view === 'library' ? `library/${shelf}` : view)

  // Number keys switch views when not typing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (typing || e.ctrlKey || e.metaKey || e.altKey) return
      if ((e.target as HTMLElement).closest('input, textarea, select')) return
      const i = Number(e.key) - 1
      if (i >= 0 && i < VIEWS.length) open(VIEWS[i][0])
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [typing, shelf])

  const onFinish = (session: Session) => {
    const outcome = recordSession(active!.run, session)
    startTransition(() => setResult({ session, outcome }))
  }
  const today = minutesByDay(data.sessions).get(dayKey(Date.now())) ?? 0
  const days = streak(data.sessions, settings.dailyGoalMinutes)
  const left = focus ? Math.max(0, Math.ceil((focus.endsAt - now) / 1000)) : 0

  return (
    <div className={`app${typing ? ' is-typing' : ''}`}>
      <a className="skip" href="#main" onClick={(e) => (e.preventDefault(), document.getElementById('main')?.focus())}>{t('Skip to content')}</a>
      <header className="top fade-when-typing">
        <button className="logo" onClick={() => open('today')} aria-label={t('Typolearn, go to Today')}><Logo /><span className="logo-word">typolearn</span></button>
        <nav className="nav" aria-label={t('Main menu')}>
          {VIEWS.map(([id, label, icon], i) => {
            const on = !typing && route.view === id
            return (
              <button key={id} className={on ? 'on' : ''} aria-current={on ? 'page' : undefined} onClick={() => open(id)} title={`${t(label)} (${i + 1})`}>
                <Icon name={icon} /><span>{t(label)}</span>
              </button>
            )
          })}
        </nav>
        <div className="top-right">
          <span className="goal" title={t('Daily goal: {done} of {goal} minutes. {days}-day streak', { done: Math.round(today), goal: settings.dailyGoalMinutes, days })}>
            <span className="goal-ring" style={{ '--p': Math.min(1, today / settings.dailyGoalMinutes) } as React.CSSProperties} aria-hidden />
            <span className="sr-only">{t('Daily goal {done} of {goal} minutes.', { done: Math.round(today), goal: settings.dailyGoalMinutes })}</span>
            <span className="goal-text" aria-hidden>{t('{done}/{goal} min', { done: Math.round(today), goal: settings.dailyGoalMinutes })}</span>
            {days > 0 && <span><Icon name="flame" size={14} /> {days}<span className="sr-only">{t('-day streak')}</span></span>}
          </span>
          {focus ? (
            <span className="focus-on">
              <Icon name="focus" size={16} /> {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
              <button className="icon" onClick={endFocus} title={t('End focus session')} aria-label={t('End focus session')}><Icon name="x" size={14} /></button>
            </span>
          ) : (
            <select className="focus-select" aria-label={t('Start a focus timer')} title={t('Focus timer: track a timed block of practice')} value="" onChange={(e) => {
              startFocus(Number(e.target.value))
              setNow(Date.now())
            }}>
              <option value="" disabled>{t('Focus timer')}</option>
              {[10, 20, 30].map((m) => <option key={m} value={m}>{t('{n} min', { n: m })}</option>)}
            </select>
          )}
        </div>
      </header>

      {saveError && (
        <div className="save-error" role="alert" title={saveError}>
          <span>{t('Progress could not be saved: browser storage is full or blocked. Export a backup, then free some space.')}</span>
          <button onClick={exportBackup}>{t('Export backup')}</button>
        </div>
      )}
      {damaged && (
        <div className="save-error" role="alert">
          <span>{t('Your saved progress could not be read, so the app started empty. A copy was kept.')}</span>
          <span className="row">
            <button onClick={exportDamaged}>{t('Download the copy')}</button>
            <button onClick={() => confirm(t('Delete the copy? The progress in it cannot be recovered after that.')) && deleteDamaged()}>{t('Delete the copy')}</button>
          </span>
        </div>
      )}

      <main id="main" tabIndex={-1}>
        {/* Outside the keyed PageError: a boundary that stays mounted keeps the old page up while the next one loads. */}
        <Suspense fallback={null}>
        <PageError key={route.view} fallback={
          <div className="empty-state" role="alert">
            <p>{t('This page could not load. Check your connection, then reload.')}</p>
            <button className="primary" onClick={() => location.reload()}>{t('Reload')}</button>
          </div>}>
        {typing && !result && (
          <TypingTest key={active.key} run={active.run} onFinish={onFinish} onRestart={() => play(active.run, active.next)} onExit={back}
            more={!active.run.academy && active.next ? () => { const r = active.next?.(); return r?.lang === active.run.lang ? r.text : null } : undefined}
            aside={active.run.academy && ((s) => <Suspense fallback={null}><LessonStage run={active.run} session={s} /></Suspense>)} />
        )}
        {typing && result && (
          <Results
            run={active.run}
            session={result.session}
            outcome={result.outcome}
            onRetry={() => play(active.run, active.next)}
            onNext={() => {
              const n = active.next?.()
              if (n) play(n, active.next)
              else back()
            }}
            onBack={back}
            onPractice={(lang) => { const a = active.run.algoId && algoById(active.run.algoId); if (a) play(algoRun(a, lang)) }}
            onPracticeWord={(word) => playWordDrill(play, word, active.run.lang)}
          />
        )}
        {!typing && route.view === 'today' && <Today play={play} go={go} />}
        {!typing && route.view === 'library' && <Library shelf={shelf} play={play} go={(s) => (setSettings({ shelf: s }), location.replace(`#/library/${s}`))} />}
        {!typing && route.view === 'academy' && (
          <Academy play={play} sub={route.sub} go={(s) => location.replace(`#/academy${s ? `/${s}` : ''}`)} shadowView={route.sub === 'shadow' && <Shadow />} />
        )}
        {!typing && route.view === 'progress' && <Stats play={play} />}
        {!typing && route.view === 'settings' && <Settings />}
        </PageError>
        </Suspense>
      </main>

      {/* Never over a run in progress: the next key you press would answer the dialog. */}
      {focusSummary && !(typing && !result) && (
        <FocusDone s={focusSummary} onClose={() => setFocusSummary(null)} onAgain={() => { setFocusSummary(null); startFocus(focusSummary.planned); setNow(Date.now()) }} />
      )}
    </div>
  )
}
