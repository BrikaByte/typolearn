// The typing engine: a pure state machine shared by every mode.
// The UI feeds it the full typed text (as graphemes) after each input event and
// the engine diffs it against the previous value, so backspace, word-delete,
// dead keys, IME and Arabic keyboards all work through the browser's own editing.
import { matches } from './text.ts'

/** `t` is typing time: the clock with pauses taken out, so a pause never looks like slow typing. */
export interface Keystroke { t: number; i: number; ok: boolean; typed: string }

export interface Session {
  target: string[]
  typed: string[]
  startedAt: number | null
  pausedAt: number | null
  pausedMs: number
  endedAt: number | null
  log: Keystroke[]
}

export const createSession = (target: string[]): Session => ({
  target, typed: [], startedAt: null, pausedAt: null, pausedMs: 0, endedAt: null, log: [],
})

export function input(s: Session, typedIn: string[], now: number): Session {
  if (s.endedAt !== null) return s
  if (s.pausedAt !== null) s = resume(s, now)
  const typed = typedIn.slice(0, s.target.length)
  let p = 0
  while (p < s.typed.length && p < typed.length && s.typed[p] === typed[p]) p++
  const log = s.log.slice()
  for (let i = p; i < typed.length; i++) log.push({ t: now - s.pausedMs, i, ok: matches(s.target[i], typed[i]), typed: typed[i] })
  const startedAt = s.startedAt ?? (typed.length ? now : null)
  // Ends on the last grapheme only if it is right, so a final typo can still be fixed.
  const done = typed.length === s.target.length && matches(s.target[typed.length - 1], typed[typed.length - 1])
  return { ...s, typed, log, startedAt, endedAt: done ? now : null }
}

export const pause = (s: Session, now: number): Session =>
  s.startedAt === null || s.pausedAt !== null || s.endedAt !== null ? s : { ...s, pausedAt: now }

export const resume = (s: Session, now: number): Session =>
  s.pausedAt === null ? s : { ...s, pausedAt: null, pausedMs: s.pausedMs + now - s.pausedAt }

export const finish = (s: Session, now: number): Session => (s.endedAt !== null ? s : { ...resume(s, now), endedAt: now })

export const elapsed = (s: Session, now: number) =>
  s.startedAt === null ? 0 : (s.endedAt ?? s.pausedAt ?? now) - s.startedAt - s.pausedMs

export interface Stats {
  wpm: number; raw: number; accuracy: number; elapsedMs: number; progress: number
  correct: number; incorrect: number; keystrokes: number; mistakes: number; words: number
}

export function stats(s: Session, now: number): Stats {
  const ms = elapsed(s, now)
  const min = ms / 60000
  let correct = 0
  for (let i = 0; i < s.typed.length; i++) if (matches(s.target[i], s.typed[i])) correct++
  const mistakes = s.log.reduce((n, k) => n + (k.ok ? 0 : 1), 0)
  return {
    wpm: min > 0 ? correct / 5 / min : 0,
    raw: min > 0 ? s.typed.length / 5 / min : 0,
    accuracy: s.log.length ? ((s.log.length - mistakes) / s.log.length) * 100 : 100,
    elapsedMs: ms,
    progress: s.target.length ? s.typed.length / s.target.length : 0,
    correct,
    incorrect: s.typed.length - correct,
    keystrokes: s.log.length,
    mistakes,
    words: s.typed.join('').split(/\s+/).filter(Boolean).length,
  }
}

/** Characters accepted per second (errors included: raw speed). */
function rawPerSecond(s: Session): number[] {
  if (!s.log.length || s.startedAt === null) return []
  const span = Math.max(1, Math.ceil(elapsed(s, s.endedAt ?? s.log[s.log.length - 1].t + s.pausedMs) / 1000))
  const counts = new Array<number>(span).fill(0)
  for (const k of s.log) counts[Math.min(span - 1, Math.max(0, Math.floor((k.t - s.startedAt) / 1000)))]++
  return counts
}

/** Monkeytype's consistency: 100 at an even pace, falling as the coefficient of variation grows. */
export function consistency(s: Session): number {
  const c = rawPerSecond(s)
  if (!c.length) return 0
  const mean = c.reduce((n, x) => n + x, 0) / c.length
  if (!mean) return 0
  const sd = Math.sqrt(c.reduce((n, x) => n + (x - mean) ** 2, 0) / c.length)
  const cov = sd / mean
  const v = 100 * (1 - Math.tanh(cov + cov ** 3 / 3 + cov ** 5 / 5))
  return Number.isFinite(v) ? v : 0
}

/** Best raw WPM over any one-second window. */
export function burst(s: Session): number {
  let j = 0, best = 0
  for (let i = 0; i < s.log.length; i++) {
    while (j < s.log.length && s.log[j].t - s.log[i].t < 1000) j++
    best = Math.max(best, j - i)
  }
  return best * 12
}

export interface WordSpeed {
  text: string
  /** wpm from the word's first keystroke to its last; Infinity when it took one keystroke */
  wpm: number
  wrong: boolean
  done: boolean
}

/** Speed on each word (whitespace separated), for the results heatmap. */
export function wordSpeeds(s: Session): WordSpeed[] {
  const words: { text: string; end: number; wpm: number; wrong: boolean; done: boolean }[] = []
  const owner = new Int32Array(s.target.length).fill(-1)
  for (let i = 0; i < s.target.length;) {
    if (/\s/.test(s.target[i])) { i++; continue }
    let j = i
    while (j < s.target.length && !/\s/.test(s.target[j])) j++
    owner.fill(words.length, i, j)
    words.push({ text: s.target.slice(i, j).join(''), end: j, wpm: 0, wrong: false, done: s.typed.length >= j })
    i = j
  }
  const span = words.map(() => ({ first: Infinity, last: -Infinity, n: 0 }))
  for (const k of s.log) {
    const w = owner[k.i]
    if (w < 0) continue
    const t = span[w]
    t.first = Math.min(t.first, k.t)
    t.last = Math.max(t.last, k.t)
    t.n++
    if (!k.ok) words[w].wrong = true
  }
  return words.map((w, i) => {
    const { first, last, n } = span[i]
    const secs = (last - first) / 1000
    return { text: w.text, wpm: n === 0 ? 0 : secs > 0 ? Math.round(n / 5 / (secs / 60)) : Infinity, wrong: w.wrong, done: w.done }
  })
}

const PACE_STEP = 5

/** Typing time in ms at which every 5th character was first reached: enough to replay a run as a second caret. */
export function pace(s: Session): number[] {
  const out: number[] = []
  for (const k of s.log) if (k.i + 1 === (out.length + 1) * PACE_STEP) out.push(Math.round(k.t - s.startedAt!))
  return out
}

/** How many characters a run with this pace had typed after `ms`. */
export function paceAt(p: number[], ms: number): number {
  let n = 0
  while (n < p.length && p[n] <= ms) n++
  const from = n ? p[n - 1] : 0
  return n * PACE_STEP + (n < p.length ? Math.floor(((ms - from) / (p[n] - from)) * PACE_STEP) : 0)
}

/** WPM per second of typing, for the result chart. */
export function wpmSeries(s: Session): number[] {
  if (s.startedAt === null || !s.log.length) return []
  const end = s.endedAt ?? s.log[s.log.length - 1].t + s.pausedMs
  const secs = Math.max(1, Math.ceil((end - s.startedAt - s.pausedMs) / 1000))
  const okPerSec = new Array(secs).fill(0)
  for (const k of s.log) if (k.ok) okPerSec[Math.min(secs - 1, Math.max(0, Math.floor((k.t - s.startedAt) / 1000)))]++
  let cum = 0
  return okPerSec.map((n, i) => ((cum += n) / 5) / ((i + 1) / 60))
}
