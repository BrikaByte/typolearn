// Shared ways to start content, so Today, the library and results all continue the same way.
import { BOOKS } from '../content/books.ts'
import { ALGORITHMS } from '../content/code.ts'
import { PROMPTS } from '../content/prompts.ts'
import { SHELL } from '../content/linux.ts'
import { algoRun, bookRun, estimateDifficulty, promptRun, shellRun, wordsRun, type Run } from '../content/runs.ts'
import { randomWords, wordStream, type WordOptions } from '../content/pools.ts'
import { LANGUAGES, type Book, type CodeLang, type Difficulty, type Exercise } from '../content/types.ts'
import type { LevelCategory } from '../stats/levels.ts'
import { getData } from '../stats/store.ts'
import type { Play } from './App.tsx'
import { tt } from './i18n.ts'

export const levelOf = (cat: LevelCategory): Difficulty => getData().levels[cat]?.level ?? 'beginner'

/** The language practised most among `keys`, else the fallback. */
function favourite(keys: (k: string) => boolean, fallback: string) {
  const counts: Record<string, number> = {}
  for (const s of getData().sessions) if (keys(s.lang)) counts[s.lang] = (counts[s.lang] ?? 0) + 1
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? fallback
}
/** Language of anything the app picks for you: the one chosen in Settings. Pickers still offer the others. */
export const textLang = () => { const l = getData().settings.uiLang; return l in LANGUAGES ? l : 'en' }
export const favouriteCode = () => favourite((l) => l.startsWith('code:') && l !== 'code:bash', 'code:python').slice(5) as CodeLang

/** Plays a book from `offset`, then continues passage after passage. */
export function playBook(play: Play, b: Book, offset: number) {
  const first = bookRun(b, offset, getData().settings.length)
  let at = first.book!.end
  play(first, () => {
    if (at >= first.book!.total) return null
    const r = bookRun(b, at, getData().settings.length)
    at = r.book!.end
    return r
  })
}

/** Plays `items[i]`, then the rest of the list in order. */
export function playList<T>(play: Play, items: T[], i: number, toRun: (t: T) => Run) {
  let at = i
  play(toRun(items[at]), () => (++at < items.length ? toRun(items[at]) : null))
}

let lastRandom: unknown // kept between presses, so Random never opens the text you just had
/** Plays `items` in random order: each one once before any comes back, for as long as you press Next. */
export function playRandom<T>(play: Play, items: T[], toRun: (t: T) => Run) {
  let bag: T[] = []
  const next = () => {
    if (!bag.length) {
      bag = [...items]
      for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]] }
      if (bag.at(-1) === lastRandom) bag.unshift(bag.pop()!) // not the same one twice in a row
    }
    const item = bag.pop()!
    lastRandom = item
    return toRun(item)
  }
  if (items.length) play(next(), next)
}

/** Random item at `level` (nearest level if none), avoiding the one just typed and preferring unfinished ones. */
function pickAt<T extends { id: string; difficulty: Difficulty }>(items: T[], level: Difficulty, lastId?: string): T | undefined {
  const done = new Set(getData().sessions.filter((s) => s.complete).map((s) => s.contentId))
  const order = ['beginner', 'intermediate', 'advanced', 'expert']
  const dist = (t: T) => Math.abs(order.indexOf(t.difficulty) - order.indexOf(level))
  const near = Math.min(...items.map(dist))
  let cands = items.filter((t) => dist(t) === near && t.id !== lastId)
  const fresh = cands.filter((t) => !done.has(t.id))
  if (fresh.length) cands = fresh
  return cands[Math.floor(Math.random() * cands.length)] ?? items[0]
}

/** Something to type in `cat` at the current adaptive level, in `lang` for books and words. Read on every call, so a level change applies to the next run. */
export function quickRun(cat: LevelCategory, lastId?: string, lang = textLang()): Run | null {
  const level = levelOf(cat)
  if (cat === 'words') {
    const { punctuation, numbers, capitals } = getData().settings
    const text = randomWords(lang, 50, { punctuation, numbers, capitals }, Math.random, level)
    return text ? wordsRun(text, lang, level, tt('{n} random words', { n: 50 })) : null
  }
  if (cat === 'prompt') { const e = pickAt(PROMPTS, level, lastId); return e ? promptRun(e) : null }
  if (cat === 'linux') { const e = pickAt(SHELL, level, lastId); return e ? shellRun(e) : null }
  if (cat === 'code') {
    const lang = favouriteCode()
    const a = pickAt(ALGORITHMS.filter((x) => x.code[lang]), level, lastId)
    return a ? algoRun(a, lang) : null
  }
  const books = BOOKS.filter((b) => b.lang === lang)
  const b = pickAt(books.length ? books : BOOKS, level, lastId)
  return b ? bookRun(b, getData().bookProgress[b.id] ?? 0, getData().settings.length) : null
}

const runId = (r: Run) => r.book?.id ?? r.algoId ?? r.exerciseId

/** Starts adaptive practice in a category; Next keeps picking at the (possibly new) level. */
export function playQuick(play: Play, cat: LevelCategory, lang?: string) {
  let cur = quickRun(cat, undefined, lang)
  if (!cur) return
  play(cur, () => (cur = quickRun(cat, cur ? runId(cur) : undefined, lang)))
}

/** Plays random words from one stream, so Next — and a timed run's appended text — continue the same stream. */
export function playWords(play: Play, lang: string, difficulty: Difficulty, count = 50, opts: WordOptions = {}) {
  const next = wordStream(lang, opts, Math.random, difficulty)
  const subtitle = [tt('{n} random words', { n: count }), opts.punctuation && tt('punctuation'), opts.numbers && tt('numbers')].filter(Boolean).join(' · ')
  const make = (): Run => wordsRun(next(count), lang, difficulty, subtitle)
  let cur = make()
  if (cur.text) play(cur, () => (cur = make()))
}

/** A drill of one word a session got wrong, repeated so there is enough to type. */
export function playWordDrill(play: Play, word: string, lang: string) {
  const text = Array(6).fill(word).join(' ')
  // 'drill', not 'words': one word over and over must not set a Words record or level.
  play({ ...wordsRun(text, lang, estimateDifficulty(text), tt('Word drill: {word}', { word })), mode: 'drill' })
}

/** Plays one exercise; Next moves on to adaptive picks in the same category. */
export function playExercise(play: Play, e: Exercise, cat: 'prompt' | 'linux') {
  let cur = cat === 'prompt' ? promptRun(e) : shellRun(e)
  play(cur, () => (cur = quickRun(cat, runId(cur))!))
}
