// Turns a finished typing session into stored stats, progress, profile updates and achievements.
import { burst, consistency, pace, stats, type Session } from '../engine/session.ts'
import { graphemes } from '../engine/text.ts'
import { KEYWORDS } from '../content/code.ts'
import { textKey, type Run } from '../content/runs.ts'
import type { Difficulty } from '../content/types.ts'
import { mergeProfile, sessionProfile, type Counts } from './analysis.ts'
import { dayKey, newAchievements } from './goals.ts'
import { adapt, isLevelCategory, withLevel, type LevelCategory } from './levels.ts'
import { fingerCounts, recordLesson, type AcademyOutcome, type ShadowResult } from './academy.ts'
import { getData, isRanked, update, addTotals, type Data, type SessionRecord } from './store.ts'

const MAX_SESSIONS = 5000 // shortcut: oldest sessions drop off; move to IndexedDB if users need full history

const MAX_GHOSTS = 40 // the least recently beaten drop off

const KEY_DAYS = 60 // days of per-key history kept for heatmap trends

export interface Outcome {
  record: SessionRecord
  personalBest: boolean
  earned: string[]
  level?: { cat: LevelCategory; from: Difficulty; to: Difficulty }
  dailyBest?: boolean
  academy?: AcademyOutcome
  /** this session beat the previous best for its mode and language */
  pb?: { prev: number; wpm: number }
  /** weak keys a drill went better on: accuracy before it, and in it */
  fixed: { key: string; before: number; after: number }[]
}

/** Profiles are kept per language and per practice category, so the heatmap can filter by either. */
export const profileKeys = (run: Run) => [run.lang, `mode:${run.mode}`]

const addCounts = (a: Counts = {}, b: Counts): Counts => {
  const out = { ...a }
  for (const [k, [n, e]] of Object.entries(b)) out[k] = [(out[k]?.[0] ?? 0) + n, (out[k]?.[1] ?? 0) + e]
  return out
}

const accuracy = ([n, e]: [number, number]) => Math.round((1 - e / n) * 100)

/** Keys that were under 95% and came out better, worst first. A handful of presses proves nothing, so rare keys are left out. */
const fixedKeys = (before: Counts = {}, now: Counts) => Object.entries(now)
  .filter(([k, [n]]) => k.trim() && n >= 5 && before[k]?.[0] >= 10)
  .map(([key, c]) => ({ key, before: accuracy(before[key]), after: accuracy(c) }))
  .filter((k) => k.before < 95 && k.after > k.before)
  .sort((a, b) => a.before - b.before).slice(0, 3)

export function setCategoryLevel(cat: LevelCategory, level: Difficulty) {
  update((d) => ({ levels: { ...d.levels, [cat]: withLevel(d.levels[cat], level, false) } }))
}

export function recordSession(run: Run, s: Session): Outcome | null {
  const st = stats(s, s.endedAt ?? performance.now())
  if (st.keystrokes < 10) return null // abandoned too early to mean anything
  const complete = s.typed.length === s.target.length
  const record: SessionRecord = {
    at: Date.now(), mode: run.mode, lang: run.lang, contentId: run.book?.id ?? run.algoId ?? run.exerciseId, difficulty: run.difficulty,
    wpm: st.wpm, raw: st.raw, acc: st.accuracy, chars: s.typed.length, words: st.words, ms: st.elapsedMs, complete,
    burst: burst(s), consistency: consistency(s),
    // A run only ends early when its time runs out; a daily challenge that does so was not beaten, so it does not rank.
    ...(!complete && !run.daily && { timed: true as const }),
    ...(run.academy && { assist: run.academy.assist }),
  }
  const d = getData()
  const prevBest = d.totals.bestBy[`${run.mode}|${run.lang}`] ?? 0
  const profile = sessionProfile(s.target, s.log, run.code && KEYWORDS[run.code])
  const keys = profileKeys(run)
  const day = dayKey(record.at)
  const keyDays: Data['keyDays'] = Object.fromEntries(Object.entries(d.keyDays).filter(([k]) => k > dayKey(record.at - KEY_DAYS * 86400000)))
  keyDays[day] = { ...keyDays[day], ...Object.fromEntries(keys.map((k) => [k, addCounts(keyDays[day]?.[k], profile.chars)])) }
  const patch: Partial<Data> = {
    sessions: [...d.sessions, record].slice(-MAX_SESSIONS),
    profiles: { ...d.profiles, ...Object.fromEntries(keys.map((k) => [k, mergeProfile(d.profiles[k], profile)])) },
    keyDays,
    totals: addTotals(d.totals, record),
  }
  let level: Outcome['level']
  if (d.settings.adaptive && isLevelCategory(run.mode)) {
    const cat = run.mode
    const state = d.levels[cat] ?? withLevel(undefined, 'beginner', true, 0)
    const to = adapt(state, cat, patch.sessions!.filter((x) => x.mode === cat))
    if (to) {
      patch.levels = { ...d.levels, [cat]: withLevel(state, to, true, record.at) }
      level = { cat, from: state.level, to }
    }
  }
  let academy: AcademyOutcome | undefined
  if (run.academy) {
    const a = d.academy
    const recent = patch.sessions!.filter((x) => x.mode === 'academy' && x.assist === a.auto && x.at >= a.autoSince).map((x) => x.acc)
    const r = recordLesson(a, run.academy, st, profile.chars, complete || !!run.timeLimit, recent, record.at)
    patch.academy = r.academy
    academy = r.outcome
  }
  let dailyBest = false
  if (run.daily && complete) {
    const { date, slot } = run.daily
    const prev = d.daily[date]?.[slot]
    if (!prev || record.wpm > prev.wpm) {
      dailyBest = true
      patch.daily = { ...d.daily, [date]: { ...d.daily[date], [slot]: { wpm: record.wpm, acc: record.acc, at: record.at, timed: !!run.timeLimit } } }
    }
  }
  if (run.book && complete && !run.daily) { // a daily passage must not move your reading position
    const done = run.book.end >= run.book.total
    patch.bookProgress = { ...d.bookProgress, [run.book.id]: done ? 0 : run.book.end }
    if (done && !d.completedBooks.includes(run.book.id)) patch.completedBooks = [...d.completedBooks, run.book.id]
  }
  // A timed run can go on into the next passages; its pace then belongs to no single text.
  const text = complete && s.target.length === graphemes(run.text).length && textKey(run)
  if (text && !(d.ghosts[text]?.wpm >= record.wpm)) {
    const { [text]: _, ...rest } = d.ghosts
    patch.ghosts = Object.fromEntries([...Object.entries(rest).slice(1 - MAX_GHOSTS), [text, { at: record.at, wpm: record.wpm, pace: pace(s) }]])
  }
  if (run.algoId && run.code && complete) {
    const key = `${run.algoId}:${run.code}`
    if (!d.completedAlgos.includes(key)) patch.completedAlgos = [...d.completedAlgos, key]
  }
  update(patch)
  const earned = newAchievements(getData())
  if (earned.length) update((x) => ({ achievements: { ...x.achievements, ...Object.fromEntries(earned.map((id) => [id, Date.now()])) } }))
  return {
    record, personalBest: isRanked(record) && prevBest > 0 && record.wpm > prevBest,
    ...(isRanked(record) && record.wpm > prevBest && { pb: { prev: prevBest, wpm: record.wpm } }),
    earned, level, dailyBest, academy, fixed: run.mode === 'drill' ? fixedKeys(d.profiles[run.lang]?.chars, profile.chars) : [],
  }
}

/** Saves a Shadow Mode round (too short for the session list) and returns newly earned achievements. */
export function recordShadow(r: ShadowResult, chars: Counts, layout: string): string[] {
  update((d) => ({ academy: { ...d.academy, shadow: [...d.academy.shadow, r].slice(-300), shadowFingers: addCounts(d.academy.shadowFingers, fingerCounts(chars, layout)) } }))
  const earned = newAchievements(getData())
  if (earned.length) update((x) => ({ achievements: { ...x.achievements, ...Object.fromEntries(earned.map((id) => [id, Date.now()])) } }))
  return earned
}
