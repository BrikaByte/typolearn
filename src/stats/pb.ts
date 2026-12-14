// Personal-best history, derived from the session list (old records count too).
import type { Mode } from '../content/runs.ts'
import type { SessionRecord } from './store.ts'

export const pbKey = (s: Pick<SessionRecord, 'mode' | 'lang'>) => `${s.mode}|${s.lang}`

export interface PbEvent { at: number; key: string; mode: Mode; lang: string; wpm: number; acc: number; prev: number }

/** Every completed session that beat the previous best for its mode and language, oldest first. */
export function pbHistory(sessions: SessionRecord[]): PbEvent[] {
  const best = new Map<string, number>()
  return sessions
    .filter((s) => s.complete)
    .slice()
    .sort((a, b) => a.at - b.at)
    .flatMap((s) => {
      const key = pbKey(s)
      const prev = best.get(key) ?? 0
      if (s.wpm <= prev) return []
      best.set(key, s.wpm)
      return [{ at: s.at, key, mode: s.mode, lang: s.lang, wpm: s.wpm, acc: s.acc, prev }]
    })
}

export interface PbBest { key: string; mode: Mode; lang: string; wpm: number; acc: number; at: number; improvements: number }

/** Current best per mode and language, with how many times it improved after the first result. */
export function bestRows(sessions: SessionRecord[]): PbBest[] {
  const rows = new Map<string, PbBest>()
  for (const e of pbHistory(sessions)) {
    rows.set(e.key, {
      key: e.key, mode: e.mode, lang: e.lang, wpm: e.wpm, acc: e.acc, at: e.at,
      improvements: (rows.get(e.key)?.improvements ?? 0) + (e.prev > 0 ? 1 : 0),
    })
  }
  return [...rows.values()].sort((a, b) => b.wpm - a.wpm)
}
