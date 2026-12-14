// Challenge of the day: the same four exercises for everyone on a given date.
// Selection depends only on the date string (and the chosen passage language), never on randomness.
import { BOOKS } from './books.ts'
import { ALGORITHMS } from './code.ts'
import { PROMPTS } from './prompts.ts'
import { SHELL } from './linux.ts'
import { algoRun, bookRun, prepared, promptRun, shellRun, type Run } from './runs.ts'
import { DIFFICULTIES, type CodeLang, type Difficulty } from './types.ts'

export const SLOTS = [
  { id: 'book', label: 'Literary passage' },
  { id: 'code', label: 'Programming' },
  { id: 'prompt', label: 'Prompt' },
  { id: 'linux', label: 'Linux & Bash' },
] as const

export interface DailyChallenge { slot: string; label: string; run: Run; /** suggested time limit, seconds */ limit: number }

/** FNV-1a: stable across browsers and sessions. */
export const hash = (s: string) => {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

const dayNumber = (date: string) => Math.floor(Date.parse(`${date}T00:00:00Z`) / 86400000)

/** An item at `want`, or at the nearest difficulty that has one. */
function pick<T extends { difficulty: Difficulty }>(items: T[], want: Difficulty, seed: number): T {
  const w = DIFFICULTIES.indexOf(want)
  const dist = (t: T) => Math.abs(DIFFICULTIES.indexOf(t.difficulty) - w)
  const best = Math.min(...items.map(dist))
  const pool = items.filter((t) => dist(t) === best)
  return pool[seed % pool.length]
}

// Target speeds per difficulty for the suggested time limit (prose, code-like).
const LIMIT_WPM = { prose: [30, 40, 50, 60], code: [20, 26, 32, 38] }
const limitFor = (run: Run) => {
  const wpm = LIMIT_WPM[run.code ? 'code' : 'prose'][DIFFICULTIES.indexOf(run.difficulty ?? 'beginner')]
  const secs = [...run.text].length / ((wpm * 5) / 60)
  return Math.max(30, Math.ceil(secs / 15) * 15)
}

export function dailyChallenges(date: string, bookLang: string): DailyChallenge[] {
  const day = dayNumber(date)
  const seed = (slot: string) => hash(`${date}:${slot}`)
  const diff = (i: number) => DIFFICULTIES[(day + i) % DIFFICULTIES.length] // four slots, four different levels, rotating daily

  const books = BOOKS.filter((b) => b.lang === bookLang)
  const book = pick(books.length ? books : BOOKS, diff(0), seed('book'))
  const text = prepared(book)
  const starts = [...new Intl.Segmenter(book.lang, { granularity: 'sentence' }).segment(text)].map((s) => s.index)
  const offset = starts[seed('book:start') % Math.max(1, starts.length - 2)] ?? 0

  const algo = pick(ALGORITHMS, diff(1), seed('code'))
  const langs = Object.keys(algo.code) as CodeLang[]

  const runs: [string, Run][] = [
    ['book', bookRun(book, offset, 'medium')],
    ['code', algoRun(algo, langs[seed('code:lang') % langs.length])],
    ['prompt', promptRun(pick(PROMPTS, diff(2), seed('prompt')))],
    ['linux', shellRun(pick(SHELL, diff(3), seed('linux')))],
  ]
  return runs.map(([slot, run]) => ({
    slot, label: SLOTS.find((s) => s.id === slot)!.label, limit: limitFor(run), run: { ...run, daily: { date, slot } },
  }))
}

/** Consecutive days with at least one completed challenge, ending today (or yesterday if today is still open). */
export function dailyStreak(done: Record<string, Record<string, unknown>>, today: string): number {
  const has = (d: string) => Object.keys(done[d] ?? {}).length > 0
  const prev = (d: string) => new Date(Date.parse(`${d}T12:00:00Z`) - 86400000).toISOString().slice(0, 10)
  let d = has(today) ? today : prev(today)
  let n = 0
  while (has(d)) n++, (d = prev(d))
  return n
}
