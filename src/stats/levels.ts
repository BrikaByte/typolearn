// Adaptive difficulty: one level per practice category, moved one step at a time,
// and only after enough sessions at the current level to be sure (hysteresis).
import { DIFFICULTIES, type Difficulty } from '../content/types.ts'
import type { Mode } from '../content/runs.ts'

export const LEVEL_CATEGORIES = ['book', 'words', 'code', 'prompt', 'linux'] as const
export type LevelCategory = (typeof LEVEL_CATEGORIES)[number]
export const isLevelCategory = (m: Mode): m is LevelCategory => (LEVEL_CATEGORIES as readonly string[]).includes(m)

export interface LevelState {
  level: Difficulty
  /** when the level last changed; only sessions after this count toward the next change */
  changedAt: number
  history: { at: number; level: Difficulty; auto: boolean }[]
}

export const initialLevel = (): LevelState => ({ level: 'beginner', changedAt: 0, history: [] })

/** Sessions needed at a level before it may change again. */
export const WINDOW = 5
// WPM needed (with ≥ 96% accuracy) to leave beginner, intermediate, advanced.
const UP_WPM: Record<LevelCategory, number[]> = {
  book: [30, 42, 55], words: [35, 48, 60], prompt: [28, 38, 50], code: [20, 28, 36], linux: [18, 25, 32],
}

const median = (xs: number[]) => {
  const s = xs.slice().sort((a, b) => a - b)
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2
}

/**
 * The level after the latest session, or null to stay. `sessions` are this category's, oldest first.
 * Only sessions typed at the current level since the last change count, so a manual pick or an
 * easier passage chosen by hand never pushes the level around.
 */
export function adapt(state: LevelState, cat: LevelCategory, sessions: { at: number; wpm: number; acc: number; difficulty?: Difficulty }[]): Difficulty | null {
  const relevant = sessions.filter((s) => s.at > state.changedAt && s.difficulty === state.level).slice(-WINDOW)
  if (relevant.length < WINDOW) return null
  const i = DIFFICULTIES.indexOf(state.level)
  const acc = median(relevant.map((s) => s.acc))
  const wpm = median(relevant.map((s) => s.wpm))
  if (i < 3 && acc >= 96 && wpm >= UP_WPM[cat][i]) return DIFFICULTIES[i + 1]
  if (i > 0 && (acc < 88 || wpm < UP_WPM[cat][i - 1] * 0.6)) return DIFFICULTIES[i - 1]
  return null
}

/** Arrow keys pass through every level on the way to one, so picks within a minute of each other count as one. */
export const withLevel = (state: LevelState | undefined, level: Difficulty, auto: boolean, now = Date.now()): LevelState => {
  const s = state ?? initialLevel()
  const last = s.history.at(-1)
  const past = !auto && last && !last.auto && now - last.at < 60000 ? s.history.slice(0, -1) : s.history
  return { level, changedAt: now, history: [...past, { at: now, level, auto }].slice(-50) }
}
