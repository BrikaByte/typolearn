// A Run is everything the typing screen needs; each mode builds one from its content.
import { chunk, prepareText } from '../engine/text.ts'
import type { Book, Algorithm, CodeLang, Difficulty, Exercise } from './types.ts'
import { CODE_LANGS } from './types.ts'
import type { AcademyRun } from '../stats/academy.ts'

export type Mode = 'book' | 'words' | 'code' | 'prompt' | 'linux' | 'custom' | 'drill' | 'academy'
export const MODE_LABELS: Record<Mode, string> = { book: 'Books', words: 'Words', code: 'Code', prompt: 'Prompts', linux: 'Linux & Bash', custom: 'Custom', drill: 'Drills', academy: 'Academy' }
export type Length = 'short' | 'medium' | 'long' | 'full'
export const LENGTH_CHARS: Record<Length, number> = { short: 160, medium: 350, long: 700, full: Infinity }

export interface Run {
  mode: Mode
  text: string
  lang: string // content language ('en', 'ar'…) or 'code:python'
  code?: CodeLang
  title: string
  subtitle?: string
  difficulty?: Difficulty
  book?: { id: string; start: number; end: number; total: number }
  algoId?: string
  exerciseId?: string
  /** prose that keeps its line breaks (prompts, formatted custom text) */
  multiline?: boolean
  /** seconds; overrides the test-mode setting (daily challenges) */
  timeLimit?: number
  daily?: { date: string; slot: string }
  /** Typing Academy lesson */
  academy?: AcademyRun
}

/** Names a text that can come up again, so runs on it can be compared. Random words and lessons have none. */
export const textKey = (r: Run): string | undefined =>
  r.book ? `${r.book.id}:${r.book.start}-${r.book.end}` : r.algoId || r.exerciseId ? `${r.algoId ?? r.exerciseId}:${r.lang}` : undefined

const preparedCache = new WeakMap<Book, string>()
export const prepared = (b: Book) => {
  let text = preparedCache.get(b)
  if (text === undefined) {
    text = prepareText(b.text, false)
    preparedCache.set(b, text)
  }
  return text
}

export function bookRun(b: Book, offset: number, length: Length): Run {
  const full = prepared(b)
  const [start, end] = chunk(full, offset, LENGTH_CHARS[length], b.lang)
  return {
    mode: 'book', text: full.slice(start, end).trim(), lang: b.lang, title: b.title,
    subtitle: `${b.author}${b.year ? ` · ${b.year}` : ''} · ${b.source}`,
    difficulty: b.difficulty, book: { id: b.id, start, end, total: full.length },
  }
}

export const algoRun = (a: Algorithm, lang: CodeLang): Run => ({
  mode: 'code', text: prepareText(a.code[lang]!, true), lang: `code:${lang}`, code: lang,
  title: a.title, subtitle: `${CODE_LANGS[lang]} · ${a.topic}`, difficulty: a.difficulty, algoId: a.id,
})

export const promptRun = (e: Exercise): Run => ({
  mode: 'prompt', text: prepareText(e.text, true), lang: 'en', multiline: true,
  title: e.title, subtitle: `Prompt · ${e.topic}`, difficulty: e.difficulty, exerciseId: e.id,
})

export const wordsRun = (text: string, lang: string, difficulty: Difficulty, subtitle?: string): Run => ({
  mode: 'words', text, lang, title: 'Random words', subtitle, difficulty,
})

export const shellRun = (e: Exercise): Run => ({
  mode: 'linux', text: prepareText(e.text, true), lang: 'code:bash', code: 'bash',
  title: e.title, subtitle: `Bash · ${e.topic}`, difficulty: e.difficulty, exerciseId: e.id,
})

/** Rough difficulty from word length, sentence length and symbol density, for custom text. */
export function estimateDifficulty(text: string): Difficulty {
  const words = text.split(/\s+/).filter(Boolean)
  if (!words.length) return 'beginner'
  const avgWord = words.reduce((n, w) => n + [...w].length, 0) / words.length
  const symbols = (text.match(/[^\p{L}\p{N}\s]/gu) ?? []).length / [...text].length
  const score = avgWord / 5 + Math.min(1, text.length / 1200) + symbols * 6
  return score < 1.3 ? 'beginner' : score < 1.8 ? 'intermediate' : score < 2.3 ? 'advanced' : 'expert'
}
