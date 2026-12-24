// Drill material per language: words from the books, or code lines from algorithms / shell exercises.
import { BOOKS } from './books.ts'
import { ALGORITHMS } from './code.ts'
import { SHELL } from './linux.ts'
import { prepared } from './runs.ts'
import type { CodeLang, Difficulty } from './types.ts'
import { prepareText } from '../engine/text.ts'

const cache = new Map<string, string[]>()

export function pool(lang: string): string[] {
  const hit = cache.get(lang)
  if (hit) return hit
  const out = build(lang)
  cache.set(lang, out)
  return out
}

function build(lang: string): string[] {
  if (lang.startsWith('code:')) {
    const cl = lang.slice(5) as CodeLang
    const sources = cl === 'bash' ? SHELL.map((e) => e.text) : ALGORITHMS.flatMap((a) => (a.code[cl] ? [a.code[cl]] : []))
    return sources.flatMap((t) => prepareText(t, true).split('\n')).map((l) => l.trim()).filter((l) => l.length > 3)
  }
  return BOOKS.filter((b) => b.lang === lang).flatMap((b) => prepared(b).split(' ')).filter(Boolean)
}

// Random-words material (Monkeytype-style): the books' words, cleaned to bare words and banded by length per level.
const cleanWord = (w: string) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '').toLowerCase()
const WORD_BANDS: Record<Difficulty, (n: number) => boolean> = {
  beginner: (n) => n <= 4, intermediate: (n) => n >= 3 && n <= 6, advanced: (n) => n >= 4 && n <= 9, expert: (n) => n >= 5,
}
// Fine inside a novel's sentence, odd as a lone word in a drill.
const EXCLUDED = new Set(['sex'])
const wordCache = new Map<string, string[]>()

export function wordPool(lang: string, difficulty?: Difficulty): string[] {
  const key = `${lang}|${difficulty ?? ''}`
  const hit = wordCache.get(key)
  if (hit) return hit
  const all = lang.startsWith('code:') ? [] : [...new Set(pool(lang).map(cleanWord).filter((w) => [...w].length >= 2 && !EXCLUDED.has(w)))]
  const banded = difficulty ? all.filter((w) => WORD_BANDS[difficulty]([...w].length)) : all
  const out = banded.length >= 20 ? banded : all // tiny libraries fall back to every word
  wordCache.set(key, out)
  return out
}

export interface WordOptions { punctuation?: boolean; numbers?: boolean; capitals?: boolean }

/** A word stream: each call yields the next `count` words, so timed runs can keep going (Monkeytype's endless words). */
export function wordStream(lang: string, opts: WordOptions = {}, rand: () => number = Math.random, difficulty?: Difficulty): (count: number) => string {
  const words = wordPool(lang, difficulty)
  let prev = ''
  let sentenceStart = true
  const cap = (w: string) => { const [f, ...rest] = [...w]; return f.toUpperCase() + rest.join('') }
  return (count) => {
    if (!words.length || count <= 0) return ''
    const out: string[] = []
    for (let i = 0; i < count; i++) {
      let w = words[Math.floor(rand() * words.length)]
      for (let tries = 0; w === prev && tries < 3 && words.length > 1; tries++) w = words[Math.floor(rand() * words.length)]
      prev = w
      if (opts.numbers && rand() < 0.12) {
        const n = Math.floor(rand() * 1000)
        w = rand() < 0.3 ? `${n}.${Math.floor(rand() * 100)}` : String(n)
        sentenceStart = false
      } else if (opts.punctuation) {
        if (sentenceStart) w = cap(w)
        const r = rand()
        if (r < 0.08) w += r < 0.055 ? '.' : r < 0.07 ? '?' : '!'
        else if (r < 0.18) w += ','
        if (i === count - 1 && !/[.!?]$/.test(w)) w = w.replace(/,$/, '.') + (/,$/.test(w) ? '' : '.')
        sentenceStart = /[.!?]$/.test(w)
      }
      if (opts.capitals && rand() < 0.2) w = cap(w)
      out.push(w)
    }
    return out.join(' ')
  }
}

export const randomWords = (lang: string, count: number, opts: WordOptions = {}, rand: () => number = Math.random, difficulty?: Difficulty) =>
  wordStream(lang, opts, rand, difficulty)(count)
