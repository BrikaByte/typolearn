// Smart practice: turn keystroke logs into a weakness profile, then into drills and recommendations.
import type { Keystroke } from '../engine/session.ts'
import { graphemes } from '../engine/text.ts'
import { DIFFICULTIES, type Difficulty } from '../content/types.ts'

export type Counts = Record<string, [attempts: number, errors: number]>
export interface Profile { chars: Counts; bigrams: Counts; words: Record<string, number>; cats: Counts; sessions: number }

export const CATEGORY_LABELS: Record<string, string> = {
  punctuation: 'Punctuation', capitals: 'Capitals', digits: 'Digits', accents: 'Accents & diacritics', spaces: 'Spaces',
  brackets: 'Brackets', semicolons: 'Semicolons', indentation: 'Indentation', operators: 'Operators', keywords: 'Keywords',
}

const isWs = (g: string) => g === ' ' || g === '\t'

function tokenAt(target: string[], i: number, code: boolean): string {
  const inWord = code ? (g: string) => /^\w$/.test(g) : (g: string) => !/\s/.test(g)
  if (!inWord(target[i])) return ''
  let a = i, b = i
  while (a > 0 && inWord(target[a - 1])) a--
  while (b < target.length - 1 && inWord(target[b + 1])) b++
  const t = target.slice(a, b + 1).join('')
  return code ? t : t.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '').toLowerCase()
}

export function categories(target: string[], i: number, keywords?: Set<string>): string[] {
  const g = target[i]
  const out: string[] = []
  if (g === ' ') out.push('spaces')
  if (/\p{P}/u.test(g)) out.push('punctuation')
  if (/\p{Lu}/u.test(g)) out.push('capitals')
  if (/\p{N}/u.test(g)) out.push('digits')
  if (/\p{L}/u.test(g) && /\p{M}/u.test(g.normalize('NFD'))) out.push('accents')
  if (keywords) {
    if (/[()[\]{}]/.test(g)) out.push('brackets')
    if (g === ';') out.push('semicolons')
    if (/[=+\-*/%&|!^~<>?:]/.test(g)) out.push('operators')
    if (isWs(g)) {
      let j = i
      while (j > 0 && isWs(target[j - 1])) j--
      if (j === 0 || target[j - 1] === '\n') out.push('indentation')
    }
    if (keywords.has(tokenAt(target, i, true))) out.push('keywords')
  }
  return out
}

const bump = (c: Counts, k: string, err: boolean) => {
  const v = (c[k] ??= [0, 0])
  v[0]++
  if (err) v[1]++
}

export const emptyProfile = (): Profile => ({ chars: {}, bigrams: {}, words: {}, cats: {}, sessions: 0 })

/** `keywords` marks a code session (enables code categories). */
export function sessionProfile(target: string[], log: Keystroke[], keywords?: Set<string>): Profile {
  const p = emptyProfile()
  p.sessions = 1
  for (const k of log) {
    const g = target[k.i]
    const err = !k.ok
    bump(p.chars, g, err)
    if (k.i > 0 && !/\s/.test(g) && !/\s/.test(target[k.i - 1])) bump(p.bigrams, target[k.i - 1] + g, err)
    for (const c of categories(target, k.i, keywords)) bump(p.cats, c, err)
    if (err) {
      const w = tokenAt(target, k.i, !!keywords)
      if ([...w].length > 1) p.words[w] = (p.words[w] ?? 0) + 1
    }
  }
  return p
}

// Older sessions fade so the profile follows the user's improvement instead of their history.
const DECAY = 0.9

export function mergeProfile(old: Profile | undefined, add: Profile): Profile {
  const o = old ?? emptyProfile()
  const mergeCounts = (a: Counts, b: Counts): Counts => {
    const out: Counts = {}
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const [n, e] = a[k] ?? [0, 0]
      const [n2, e2] = b[k] ?? [0, 0]
      const v: [number, number] = [n * DECAY + n2, e * DECAY + e2]
      if (v[0] >= 0.5) out[k] = v // prune what has faded away
    }
    return out
  }
  const words: Record<string, number> = {}
  for (const k of new Set([...Object.keys(o.words), ...Object.keys(add.words)])) {
    const v = (o.words[k] ?? 0) * DECAY + (add.words[k] ?? 0)
    if (v >= 0.5) words[k] = v
  }
  return { chars: mergeCounts(o.chars, add.chars), bigrams: mergeCounts(o.bigrams, add.bigrams), words, cats: mergeCounts(o.cats, add.cats), sessions: o.sessions + 1 }
}

export interface Weak { key: string; rate: number; attempts: number; errors: number }

/** Highest smoothed error rate first; the +3 keeps one unlucky miss from topping the list. */
export function weakest(c: Counts, n = 8): Weak[] {
  return Object.entries(c)
    .filter(([, [, e]]) => e >= 0.9)
    .map(([key, [attempts, errors]]) => ({ key, attempts, errors, rate: errors / (attempts + 3) }))
    .sort((a, b) => b.rate - a.rate)
    .slice(0, n)
}

export const topWords = (p: Profile, n = 8) =>
  Object.entries(p.words).sort((a, b) => b[1] - a[1]).slice(0, n).map(([w]) => w)

/** Build a scorer once when comparing many candidates; `weakest` sorts the profile maps. */
export function weaknessScorer(p: Profile) {
  const cw = Object.fromEntries(weakest(p.chars, 12).map((w) => [w.key, w.rate]))
  const bw = Object.fromEntries(weakest(p.bigrams, 12).map((w) => [w.key, w.rate]))
  return (text: string) => {
    const g = graphemes(text)
    let s = 0
    for (let i = 0; i < g.length; i++) s += (cw[g[i]] ?? 0) + (i ? bw[g[i - 1] + g[i]] ?? 0 : 0)
    return s
  }
}

function shuffle<T>(a: T[], rand: () => number): T[] {
  a = a.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Pick the pool items (words or code lines) that hit the user's weak spots, plus their mistyped words. */
export function buildDrill(p: Profile | undefined, pool: string[], count: number, joiner: string, rand = Math.random): string {
  const unique = [...new Set(pool)]
  const score = p ? weaknessScorer(p) : null
  const scored = score ? unique.map((t) => ({ t, s: score(t) / Math.sqrt([...t].length) })) : []
  const hits = scored.filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, count * 2).map((x) => x.t)
  const picks = shuffle(hits.length >= count / 2 ? hits : unique, rand).slice(0, count)
  const again = p ? topWords(p, 6).filter((w) => unique.some((t) => t.includes(w))) : []
  return shuffle([...picks, ...again], rand).join(joiner)
}

export const DRILL_SIZE: Record<Difficulty, number> = { beginner: 20, intermediate: 32, advanced: 45, expert: 60 }

/** Step difficulty up when recent sessions are fast and accurate, down when accuracy suffers. */
export function recommendLevel(recent: { wpm: number; acc: number; difficulty?: Difficulty }[], code: boolean): Difficulty {
  const last = recent.slice(-8)
  if (last.length < 3) return 'beginner'
  const idx = last.map((s) => DIFFICULTIES.indexOf(s.difficulty ?? 'beginner')).sort((a, b) => a - b)
  const cur = idx[Math.floor(idx.length / 2)]
  const acc = last.reduce((n, s) => n + s.acc, 0) / last.length
  const wpm = last.reduce((n, s) => n + s.wpm, 0) / last.length
  const needWpm = (code ? [20, 28, 36] : [30, 42, 55])[cur] ?? Infinity
  const next = acc >= 95 && wpm >= needWpm ? cur + 1 : acc < 88 ? cur - 1 : cur
  return DIFFICULTIES[Math.max(0, Math.min(3, next))]
}
