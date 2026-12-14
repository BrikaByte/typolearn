// Typing Academy progress: lesson bests, per-finger counts per assistance level, Shadow results.
// Fingers are counted from the key each expected character sits on: the app cannot see which finger you used.
import { ASSISTS, type Assist } from '../content/academy.ts'
import { FINGERS, keyFor, LAYOUTS, type Finger } from '../content/keyboards.ts'
import type { Stats } from '../engine/session.ts'
import type { Counts } from './analysis.ts'

export interface LessonBest { wpm: number; acc: number; stars: number; plays: number; at: number }
export interface ShadowResult { at: number; level: number; length: number; acc: number; wpm: number; hints: number }

export interface AcademyData {
  lessons: Record<string, LessonBest>
  /** chosen assistance; 'auto' follows `auto` */
  assist: Assist | 'auto'
  auto: Assist
  autoSince: number
  /** auto: lessons unlock in order and Next moves on once passed; manual: everything open */
  progression: 'auto' | 'manual'
  /** finger → [attempts, errors], per assistance level */
  fingers: Partial<Record<Assist, Counts>>
  shadow: ShadowResult[]
  /** Shadow Mode counts per finger (typed from memory) */
  shadowFingers: Counts
  shadowLevel: number
  memorize: number
  ms: number
}

export const freshAcademy = (): AcademyData => ({
  lessons: {}, assist: 'auto', auto: 'full', autoSince: 0, progression: 'auto', fingers: {}, shadow: [], shadowFingers: {}, shadowLevel: 1, memorize: 5, ms: 0,
})

export const currentAssist = (a: AcademyData): Assist => (a.assist === 'auto' ? a.auto : a.assist)

/** What a lesson run carries so recording needs no lesson content. */
export interface AcademyRun { lesson: string; assist: Assist; goal: { acc: number; wpm: number }; layout: string }

export function stars(st: Pick<Stats, 'wpm' | 'accuracy'>, goal: AcademyRun['goal'], complete: boolean): number {
  if (!complete || st.accuracy < goal.acc || st.wpm < goal.wpm) return 0
  return 1 + (st.accuracy >= 97 ? 1 : 0) + (st.wpm >= Math.max(goal.wpm, 10) * 1.5 ? 1 : 0)
}

/** Per-character counts → per-finger counts on a layout. */
export function fingerCounts(chars: Counts, layoutId: string): Counts {
  const find = keyFor(LAYOUTS[layoutId] ?? LAYOUTS.qwerty)
  const out: Counts = {}
  for (const [c, [n, e]] of Object.entries(chars)) {
    const f = find(c)?.key.finger
    if (!f) continue
    out[f] = [(out[f]?.[0] ?? 0) + n, (out[f]?.[1] ?? 0) + e]
  }
  return out
}

const add = (a: Counts = {}, b: Counts): Counts => {
  const out = { ...a }
  for (const [k, [n, e]] of Object.entries(b)) out[k] = [(out[k]?.[0] ?? 0) + n, (out[k]?.[1] ?? 0) + e]
  return out
}

const AUTO_WINDOW = 5 // same rule as adaptive difficulty: change only after 5 consistent sessions
const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)]

/** Next automatic assistance level, or null to stay. Less help after 5 sessions at ≥96%, more below 88%. */
export function adaptAssist(level: Assist, recentAcc: number[]): Assist | null {
  if (recentAcc.length < AUTO_WINDOW) return null
  const m = median(recentAcc.slice(-AUTO_WINDOW))
  const i = ASSISTS.indexOf(level)
  if (m >= 96 && i < ASSISTS.length - 1) return ASSISTS[i + 1]
  if (m < 88 && i > 0) return ASSISTS[i - 1]
  return null
}

export interface AcademyOutcome { stars: number; passed: boolean; first: boolean; assist?: { from: Assist; to: Assist } }

/** The academy part of recording a lesson session. `recent` = accuracies of academy sessions since the last auto change. */
export function recordLesson(a: AcademyData, run: AcademyRun, st: Stats, chars: Counts, complete: boolean, recent: number[], at: number): { academy: AcademyData; outcome: AcademyOutcome } {
  const s = stars(st, run.goal, complete)
  const prev = a.lessons[run.lesson]
  const better = !prev || s > prev.stars || (s === prev.stars && st.wpm > prev.wpm)
  const lesson: LessonBest = better
    ? { wpm: st.wpm, acc: st.accuracy, stars: s, plays: (prev?.plays ?? 0) + 1, at }
    : { ...prev, plays: prev.plays + 1 }
  const next: AcademyData = {
    ...a,
    lessons: { ...a.lessons, [run.lesson]: lesson },
    fingers: { ...a.fingers, [run.assist]: add(a.fingers[run.assist], fingerCounts(chars, run.layout)) },
    ms: a.ms + st.elapsedMs,
  }
  const outcome: AcademyOutcome = { stars: s, passed: s > 0, first: s > 0 && !prev?.stars }
  if (a.assist === 'auto' && run.assist === a.auto) {
    const to = adaptAssist(a.auto, recent)
    if (to) {
      next.auto = to
      next.autoSince = at
      outcome.assist = { from: a.auto, to }
    }
  }
  return { academy: next, outcome }
}

/**
 * Finger Mastery 0-100: accuracy on that finger's keys (85% → 0, 100% → 100),
 * scaled by confidence, which fills after ~300 keystrokes and counts unassisted practice more.
 */
const WEIGHT: Record<Assist, number> = { full: 0.4, partial: 0.6, minimal: 0.85, blind: 1 }
export function mastery(fingers: AcademyData['fingers']): Record<Finger, number> {
  return Object.fromEntries(FINGERS.map((f) => {
    let n = 0, e = 0, w = 0
    for (const lv of ASSISTS) {
      const [a = 0, b = 0] = fingers[lv]?.[f] ?? []
      n += a; e += b; w += a * WEIGHT[lv]
    }
    if (!n) return [f, 0]
    const acc = 1 - e / (n + 5)
    return [f, Math.round(Math.max(0, Math.min(1, (acc - 0.85) / 0.15)) * Math.min(1, w / 300) * 100)]
  })) as Record<Finger, number>
}

/** Accuracy per finger at one assistance level (null if not enough data). */
export const fingerAcc = (c: Counts | undefined, f: Finger) => {
  const [n = 0, e = 0] = c?.[f] ?? []
  return n >= 20 ? (1 - e / n) * 100 : null
}
