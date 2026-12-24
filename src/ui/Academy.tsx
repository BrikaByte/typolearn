import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { ASSISTS, ASSIST_LABELS, academyLang, keyDrill, lessonsFor, SHADOW_LEVELS, STAGES, type Assist, type Lesson } from '../content/academy.ts'
import { FINGERS, FINGER_NAMES, keyFor, LAYOUTS, pickLayout, type Finger, type Layout } from '../content/keyboards.ts'
import type { Run } from '../content/runs.ts'
import type { Session } from '../engine/session.ts'
import { graphemes } from '../engine/text.ts'
import { currentAssist, fingerAcc, mastery, type AcademyData } from '../stats/academy.ts'
import { weakest, type Counts } from '../stats/analysis.ts'
import { ACHIEVEMENTS } from '../stats/goals.ts'
import { getData, setSettings, update, useData } from '../stats/store.ts'
import type { Play } from './App.tsx'
import { FingerTag, KeyStage, fingerVar, reducedMotion } from './Hands.tsx'
import { Icon, type IconName } from './Icon.tsx'
import { Choice } from './Choice.tsx'
import { tt, useT } from './i18n.ts'
import { textLang } from './launch.ts'
import { Practice } from './Practice.tsx'

const show = (c: string) => (c === ' ' ? 'space' : c === '\n' ? 'enter' : c)
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)
const ACADEMY_ACHIEVEMENTS = ['home-row', 'ten-finger', 'apprentice', 'speed-builder', 'shadow-champ', 'blind-master']

const lessonDetail = (t: typeof tt, l: Lesson) => t(l.detail, { ...l.vars, title: t(l.title) })

export const academyLayout = () => pickLayout(getData().settings.layout, textLang())
export const lessonLang = (layoutId: string) => academyLang(layoutId, textLang())
export const setAcademy = (p: Partial<AcademyData>) => update((d) => ({ academy: { ...d.academy, ...p } }))

/** In auto progression a lesson opens once the one before it is passed (or it was played before). */
export const unlocked = (a: AcademyData, lessons: Lesson[], i: number) =>
  a.progression === 'manual' || i === 0 || !!a.lessons[lessons[i - 1].id]?.stars || !!a.lessons[lessons[i].id]

export function lessonRun(layoutId: string, l: Lesson, assist: Assist): Run {
  return {
    mode: 'academy', lang: lessonLang(layoutId), title: tt(l.title), subtitle: tt('Academy · stage {n}: {name}', { n: l.stage, name: tt(STAGES[l.stage - 1]) }),
    text: l.text(), exerciseId: l.id, timeLimit: l.timeLimit,
    academy: { lesson: l.id, assist: l.stage === 6 ? 'blind' : assist, goal: l.goal, layout: layoutId }, // speed stage: assistance removed
  }
}

/** Next: auto progression moves on once this lesson is passed; manual repeats it with new text. */
export function playLesson(play: Play, layoutId: string, id: string) {
  const lessons = lessonsFor(LAYOUTS[layoutId], lessonLang(layoutId))
  let i = Math.max(0, lessons.findIndex((l) => l.id === id))
  const make = () => lessonRun(layoutId, lessons[i], currentAssist(getData().academy))
  play(make(), () => {
    const a = getData().academy
    if (a.progression === 'auto' && a.lessons[lessons[i].id]?.stars && i < lessons.length - 1) i++
    return make()
  })
}

export const STEP_MS = 520 // one key per beat when the hands play by themselves
const WAIT_MS = 900 // half a cycle of the replay while you look for the key

/** Counts beats while `on`; starts again from 0 whenever `key` changes. */
function useBeat(ms: number, key: unknown, on: boolean) {
  const [beat, setBeat] = useState({ key, n: 0 })
  useEffect(() => {
    if (!on || reducedMotion()) return
    const id = setInterval(() => setBeat((b) => ({ key, n: b.key === key ? b.n + 1 : 1 })), ms)
    return () => clearInterval(id)
  }, [ms, key, on])
  return on && beat.key === key ? beat.n : 0
}

/** The hands play the next lesson, key after key, as they do in Shadow Mode. */
function LessonDemo({ layout, lesson, moving }: { layout: Layout; lesson: Lesson; moving: boolean }) {
  const t = useT()
  const find = useMemo(() => keyFor(layout), [layout])
  const keys = useMemo(() => graphemes(lesson.text()).slice(0, 60).flatMap((c) => find(c) ?? []), [lesson, find])
  const n = useBeat(STEP_MS, lesson, moving)
  const now = keys[n % keys.length]
  return <KeyStage layout={layout} target={now ?? null} hit={now && n ? { id: now.key.id, n, ok: true } : null} label={t('Keyboard: {name}', { name: layout.name })} />
}

/** Hands, keyboard and hints shown under the text while a lesson runs. */
export function LessonStage({ run, session }: { run: Run; session: Session }) {
  const t = useT()
  const a = run.academy!
  const layout = LAYOUTS[a.layout] ?? LAYOUTS.qwerty
  const find = useMemo(() => keyFor(layout), [layout])
  const lessons = useMemo(() => lessonsFor(layout, run.lang), [layout, run.lang])
  const idx = lessons.findIndex((l) => l.id === a.lesson)
  const lesson = lessons[idx]
  const i = session.typed.length
  const next = session.target[i]
  const last = session.log.at(-1)
  const miss = last && !last.ok && last.i === i - 1 ? { typed: last.typed, expected: session.target[last.i] } : null
  const tgt = next !== undefined ? find(next) : undefined
  const missKey = miss ? find(miss.expected) : undefined
  const hitKey = last && find(last.typed)
  const prev = i > 0 ? find(session.target[i - 1])?.key.finger : undefined
  const shown = a.assist === 'minimal' ? missKey : tgt
  const beat = useBeat(WAIT_MS, session.log.length, a.assist !== 'blind' && a.assist !== 'minimal' && session.pausedAt === null)
  return (
    <div className={`lesson-stage assist-${a.assist}`}>
      <div className="lesson-bar">
        <span className="muted">{t('lesson {i} of {n}', { i: idx + 1, n: lessons.length })}</span>
        <span className="assist-tag">{t('{level} assistance', { level: t(a.assist) })}</span>
      </div>
      {a.assist !== 'blind' && (
        <KeyStage layout={layout} assist={a.assist} target={shown ?? null} rest={beat % 2 === 1} spaceHand={prev?.[0] === 'r' ? 'l' : 'r'}
          hit={hitKey && last ? { id: hitKey.key.id, n: session.log.length, ok: last.ok } : null} />
      )}
      <p className="lesson-hint">
        <span aria-live="polite">
          {miss && <>{t('You typed')} <kbd>{show(miss.typed)}</kbd>, {t('expected')} <kbd>{show(miss.expected)}</kbd>{missKey && <> · <FingerTag finger={missKey.key.finger} shift={missKey.shift} /></>}</>}
        </span>
        {!miss && (tgt && (a.assist === 'full' || a.assist === 'partial')
          ? <>{t('Next')} <kbd>{show(next)}</kbd> · <FingerTag finger={tgt.key.finger} shift={tgt.shift} /></>
          : <span className="muted">{lessonDetail(t, lesson)}</span>)}
      </p>
    </div>
  )
}

function Stars({ n, label }: { n: number; label?: string }) {
  const t = useT()
  return (
    <span className="stars" role="img" aria-label={label ?? t('{n} of 3 stars', { n })}>
      {[0, 1, 2].map((i) => <Icon key={i} name="star" size={12} filled={i < n} />)}
    </span>
  )
}

const TABS: [id: string, label: string, icon: IconName][] = [
  ['', 'Lessons', 'hand'], ['drills', 'Smart drills', 'drills'], ['mastery', 'Finger mastery', 'progress'], ['shadow', 'Shadow Mode', 'eye'],
]

/** One Academy page per tab (#/academy, #/academy/drills, #/academy/mastery, #/academy/shadow). Shadow Mode comes in as `shadowView`. */
export function Academy({ play, sub, go, shadowView }: { play: Play; sub: string; go: (sub: string) => void; shadowView: ReactNode }) {
  const d = useData()
  const t = useT()
  const a = d.academy
  const layout = pickLayout(d.settings.layout, textLang())
  const lessons = useMemo(() => lessonsFor(layout, lessonLang(layout.id)), [layout, d.settings.uiLang])
  const tab = TABS.some((t) => t[0] === sub) ? sub : ''

  const passed = lessons.filter((l) => a.lessons[l.id]?.stars).length
  const nextIdx = lessons.findIndex((l, i) => !a.lessons[l.id]?.stars && unlocked(a, lessons, i))
  const next = lessons[nextIdx === -1 ? lessons.length - 1 : nextIdx]
  const sessions = d.sessions.filter((s) => s.mode === 'academy')
  const helped = sessions.filter((s) => s.assist === 'full' || s.assist === 'partial')
  const alone = sessions.filter((s) => s.assist === 'minimal' || s.assist === 'blind')
  const scores = mastery(a.fingers)
  const shadow = a.shadow
  const hard = weakest(d.profiles['mode:academy']?.chars ?? {}, 8).filter((w) => w.key.trim() && w.errors > 0)
  const find = keyFor(layout)
  const assist = currentAssist(a)

  const tiles: [string, string][] = [
    [t('Lessons passed'), `${passed}/${lessons.length}`],
    [t('Avg wpm, last 10'), sessions.length ? String(Math.round(avg(sessions.slice(-10).map((s) => s.wpm)))) : '—'],
    [t('Avg accuracy'), sessions.length ? `${Math.round(avg(sessions.slice(-10).map((s) => s.acc)))}%` : '—'],
    [t('Time in the Academy'), a.ms >= 3600000 ? `${(a.ms / 3600000).toFixed(1)} ${t('h')}` : `${Math.round(a.ms / 60000)} ${t('min')}`],
    [t('Shadow rounds'), String(shadow.length)],
    [t('Shadow accuracy'), shadow.length ? `${Math.round(avg(shadow.slice(-10).map((r) => r.acc)))}%` : '—'],
  ]
  const gap = helped.length && alone.length ? avg(alone.slice(-10).map((s) => s.acc)) - avg(helped.slice(-10).map((s) => s.acc)) : null

  return (
    <section aria-labelledby="academy-h" className="academy">
      <header className="page-head">
        <div>
          <h1 id="academy-h">{t('Typing Academy')}</h1>
          <p className="lead">{t('Ten-finger touch typing, learned like an instrument: placement, each finger, each row, then words, sentences and speed.')}</p>
        </div>
      </header>
      <Choice tabs className="tabs academy-tabs" aria-label={t('Academy sections')} value={tab} onPick={go}
        options={TABS.map(([id, label, icon]) => [id, <><Icon name={icon} size={16} />{t(label)}</>] as const)} />

      {tab === '' && (
        <div role="tabpanel" aria-label={t('Lessons')}>
          <div className="academy-hero">
            <div>
              <p className="kicker">{t('Lesson {i} of {n}', { i: lessons.indexOf(next) + 1, n: lessons.length })}{passed ? `, ${t('{n} passed', { n: passed })}` : ''}</p>
              <h2>{t(next.title)}</h2>
              <p className="muted">{lessonDetail(t, next)}</p>
              <div className="row">
                <button className="primary big-btn" onClick={() => playLesson(play, layout.id, next.id)}>
                  <Icon name="play" size={16} /> {passed ? t('Continue') : t('Start lesson')}
                </button>
              </div>
            </div>
            <LessonDemo layout={layout} lesson={next} moving={!d.settings.reduceMotion} />
          </div>

          <h2 className="section-h">{t('Learning path')}</h2>
          <ol className="lesson-path">
            {STAGES.map((name, s) => (
              <li key={name} className="path-stage">
                <div className="path-head"><b>{s + 1}</b><span>{t(name)}
                  {lessons.some((l, i) => l.stage === s + 1 && !unlocked(a, lessons, i)) && <small className="muted">{t('Pass the lesson before it to open')}</small>}
                </span></div>
                <ol className="notes">
                  {lessons.map((l, i) => ({ l, i })).filter(({ l }) => l.stage === s + 1).map(({ l, i }) => {
                    const best = a.lessons[l.id]
                    const open = unlocked(a, lessons, i)
                    return (
                      <li key={l.id}>
                        <button className={`note${best?.stars ? ' done' : ''}${l.id === next.id ? ' next' : ''}`} disabled={!open}
                          onClick={() => playLesson(play, layout.id, l.id)} title={lessonDetail(t, l)}
                          aria-label={`${t(l.title)}${open ? '' : `, ${t('locked')}`}${best ? `, ${t('best {wpm} wpm {acc}%', { wpm: Math.round(best.wpm), acc: Math.round(best.acc) })}` : ''}`}>
                          <span className="note-title">{open ? null : <Icon name="lock" size={12} />}{t(l.title)}</span>
                          {best ? <Stars n={best.stars} /> : <span className="note-goal">{t('Goal: {goal}', { goal: `${l.goal.wpm ? `${l.goal.wpm} ${t('wpm')}, ` : ''}${l.goal.acc}%` })}</span>}
                        </button>
                      </li>
                    )
                  })}
                </ol>
              </li>
            ))}
          </ol>

          <h2 className="section-h">{t('Lesson settings')}</h2>
          <div className="academy-controls">
            <label className="setting-inline"><span>{t('Keyboard')}</span>
              <select value={d.settings.layout} onChange={(e) => setSettings({ layout: e.target.value })}>
                <option value="auto">{t('Auto ({name})', { name: layout.name })}</option>
                {Object.values(LAYOUTS).map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            </label>
            <label className="setting-inline"><span>{t('Assistance')}</span>
              <select value={a.assist} onChange={(e) => setAcademy({ assist: e.target.value as AcademyData['assist'] })}>
                <option value="auto">{t('Automatic (now: {level})', { level: t(a.auto) })}</option>
                {ASSISTS.map((x) => <option key={x} value={x}>{t(ASSIST_LABELS[x])}</option>)}
              </select>
            </label>
            <label className="setting-inline"><span>{t('Progression')}</span>
              <select value={a.progression} onChange={(e) => setAcademy({ progression: e.target.value as AcademyData['progression'] })}>
                <option value="auto">{t('Unlock lessons in order')}</option>
                <option value="manual">{t('Every lesson open')}</option>
              </select>
            </label>
            <label className="setting-inline check"><input type="checkbox" checked={d.settings.reduceMotion} onChange={(e) => setSettings({ reduceMotion: e.target.checked })} /><span>{t('Reduce animations')}</span></label>
          </div>
          <p className="muted small">
            {a.assist === 'auto' && `${t('Assistance steps down after 5 lessons at 96%+ accuracy and back up below 88%.')} `}
            {t("The hands show the recommended finger for each key. Your keyboard can't tell which finger you used, so finger scores count mistakes on each finger's keys.")}
          </p>
        </div>
      )}

      {tab === 'drills' && <div role="tabpanel" aria-label={t('Smart drills')} className="academy-drills"><Practice play={play} /></div>}

      {tab === 'shadow' && <div role="tabpanel" aria-label={t('Shadow Mode')}>{shadowView}</div>}

      {tab === 'mastery' && !sessions.length && !shadow.length && (
        <div role="tabpanel" aria-label={t('Finger mastery')} className="empty-state">
          <p>{t('Type one lesson to see which fingers need work.')}</p>
          <button className="primary" onClick={() => playLesson(play, layout.id, lessons[0].id)}><Icon name="play" size={16} /> {t('Start lesson {n}', { n: 1 })}</button>
        </div>
      )}

      {tab === 'mastery' && (sessions.length > 0 || shadow.length > 0) && (
        <div role="tabpanel" aria-label={t('Finger mastery')}>
          <div className="tiles">{tiles.map(([k, v]) => <div key={k} className="tile"><b>{v}</b><span>{k}</span></div>)}</div>
          {gap !== null && (
            <p className="muted">{gap >= -1
              ? t('Without visual help your accuracy is {diff} with it: your fingers know the way.', { diff: Math.abs(gap) < 0.5 ? t('the same as') : t('{n} points higher than', { n: Math.abs(gap).toFixed(1) }) })
              : t('Without visual help your accuracy is {n} points lower than with it. Keep some help on a little longer.', { n: Math.abs(gap).toFixed(1) })}</p>
          )}

          <div className="two-col mastery">
            <div>
              <h2 className="section-h">{t('Finger scores')}</h2>
              <KeyStage layout={layout} keyboard={false} scores={scores} label={t('Finger mastery scores on two hands')} />
              <p className="muted small">{t('0-100 per finger: accuracy on its keys, weighted toward practice with less help. Reaches 100 after about 300 clean keystrokes without assistance.')}</p>
            </div>
            <div>
              <div className="table-scroll" tabIndex={0} role="region" aria-label={t('Finger mastery')}>
              <table className="t">
                <thead><tr><th scope="col">{t('Finger')}</th><th scope="col">{t('Mastery')}</th><th scope="col">{t('With help')}</th><th scope="col">{t('Without')}</th><th scope="col">{t('Shadow')}</th></tr></thead>
                <tbody>
                  {FINGERS.filter((f) => f !== 'th').map((f: Finger) => {
                    const pct = (x: number | null) => (x === null ? '—' : `${Math.round(x)}%`)
                    const merge = (lvls: Assist[]): Counts => Object.fromEntries([[f, lvls.reduce<[number, number]>((m, l) => { const c = a.fingers[l]?.[f]; return c ? [m[0] + c[0], m[1] + c[1]] : m }, [0, 0])]])
                    return (
                      <tr key={f}>
                        <th scope="row"><FingerTag finger={f} /></th>
                        <td><span className="meter" style={{ '--v': `${scores[f]}%`, '--c': fingerVar(f) } as React.CSSProperties} aria-hidden /><b>{scores[f]}</b></td>
                        <td>{pct(fingerAcc(merge(['full', 'partial']), f))}</td>
                        <td>{pct(fingerAcc(merge(['minimal', 'blind']), f))}</td>
                        <td>{pct(fingerAcc(a.shadowFingers, f))}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              </div>
              <h3 className="sub-h">{t('Hardest keys')}</h3>
              {hard.length ? (
                <>
                  <ul className="chips">
                    {hard.map((w) => { const k = find(w.key); return <li key={w.key} className="chip" title={k ? t(FINGER_NAMES[k.key.finger]) : undefined}><b dir="auto">{show(w.key)}</b> <small>{Math.round(w.rate * 100)}%</small>{k && <i className="dot" style={{ background: `var(--f-${k.key.finger === 'th' ? 't' : k.key.finger[1]})` }} aria-hidden />}</li> })}
                  </ul>
                  <button onClick={() => {
                    const r = (): Run => ({ mode: 'drill', lang: lessonLang(layout.id), title: tt('Hardest keys'), subtitle: tt('Academy drill'), text: keyDrill(hard.map((w) => w.key), Math.random, 90, []) })
                    play(r(), r)
                  }}><Icon name="drills" size={16} /> {t('Drill these keys')}</button>
                </>
              ) : <p className="muted small">{t('Finish a lesson to see which keys trip you up.')}</p>}
            </div>
          </div>

          <h2 className="section-h">{t('Academy achievements')}</h2>
          <ul className="achievements">
            {ACADEMY_ACHIEVEMENTS.map((id) => {
              const x = ACHIEVEMENTS.find((y) => y.id === id)!
              const at = d.achievements[id]
              return <li key={id} className={at ? 'got' : ''}><b><Icon name="star" size={14} filled={!!at} /> {t(x.title)}</b><span>{t(x.detail)}</span></li>
            })}
          </ul>
          <p className="muted small">{t('Shadow Mode levels: {levels}. Current assistance: {level}.', { levels: SHADOW_LEVELS.map((x) => t(x)).join(' → '), level: t(assist) })}</p>
        </div>
      )}
    </section>
  )
}
