// Typing Academy lessons, generated from the chosen keyboard layout so the same path works on
// QWERTY, AZERTY, QWERTZ and Arabic. Lesson ids are the same on every layout (progress carries over).
import { BOOKS } from './books.ts'
import { HOME_IDS, LAYOUTS, type Finger, type Key, type Layout } from './keyboards.ts'
import { pool } from './pools.ts'
import { prepared } from './runs.ts'
import { chunk } from '../engine/text.ts'

export type Assist = 'full' | 'partial' | 'minimal' | 'blind'
export const ASSISTS: Assist[] = ['full', 'partial', 'minimal', 'blind']
export const ASSIST_LABELS: Record<Assist, string> = {
  full: 'Full: hands, path and key', partial: 'Partial: key and finger', minimal: 'Minimal: help on mistakes', blind: 'Blind: text only',
}

export const STAGES = ['Hand placement', 'Individual fingers', 'Rows', 'Words', 'Sentences', 'Speed']

export interface Lesson {
  id: string
  stage: number // 1-6
  title: string
  /** English text with {placeholders}: translate with `lessonDetail` */
  detail: string
  vars?: Record<string, string>
  /** characters this lesson introduces (shown as key caps) */
  keys: string[]
  goal: { acc: number; wpm: number }
  timeLimit?: number
  text: (rand?: () => number) => string
}

/** Language each layout is made for. */
const ACADEMY_LANG: Record<string, string> = { qwerty: 'en', azerty: 'fr', qwertz: 'de', arabic: 'ar' }
/** Language of the word and sentence lessons: yours, unless the layout is for the other script. */
export const academyLang = (layoutId: string, lang: string) => ((layoutId === 'arabic') === (lang === 'ar') ? lang : ACADEMY_LANG[layoutId] ?? 'en')

const LETTER = /^\p{L}$/u
const PUNCT = [',', '.', ';', ':', '?', '!', "'", '-', '،', '؛', '؟']
const FINGER_ORDER: Finger[] = ['li', 'ri', 'lm', 'rm', 'lr', 'rr', 'lp', 'rp']
const FINGER_TITLES: Record<Finger, string> = {
  li: 'Left index', ri: 'Right index', lm: 'Left middle', rm: 'Right middle', lr: 'Left ring', rr: 'Right ring', lp: 'Left pinky', rp: 'Right pinky', th: 'Thumbs',
}

const pick = <T,>(xs: T[], rand: () => number) => xs[Math.floor(rand() * xs.length)]

/** "fff jjj" introductions, then random 2-4 key groups until about `len` characters. */
export function keyDrill(keys: string[], rand: () => number, len = 70, intro = keys): string {
  const out = intro.map((k) => k.repeat(3))
  while (out.join(' ').length < len) out.push(Array.from({ length: 2 + Math.floor(rand() * 3) }, () => pick(keys, rand)).join(''))
  return out.join(' ')
}

// The English library is small: these keep the early word lessons made of real words.
const EXTRA_WORDS: Record<string, string> = {
  en: 'ask add dad sad lad fall hall glad flash half shall salad flask gas lash dash alas adds fads jag lass sash',
}

/** Words of the language, most frequent first (memoised: pools are large). */
const freqCache = new Map<string, string[]>()
function frequentWords(lang: string): string[] {
  let ws = freqCache.get(lang)
  if (!ws) {
    const n = new Map<string, number>()
    for (const w of pool(lang)) if ([...w].every((c) => LETTER.test(c))) n.set(w.toLowerCase(), (n.get(w.toLowerCase()) ?? 0) + 1)
    ws = [...new Set([...[...n].sort((a, b) => b[1] - a[1]).map(([w]) => w), ...(EXTRA_WORDS[lang]?.split(' ') ?? [])])]
    freqCache.set(lang, ws)
  }
  return ws
}

/** `count` words typed only with `allowed` letters; invented syllables if the books have too few. */
export function wordsWith(lang: string, allowed: Set<string>, count: number, rand: () => number, maxLen = 7): string[] {
  const ws = frequentWords(lang).filter((w) => w.length <= maxLen && [...w].every((c) => allowed.has(c))).slice(0, 300)
  const letters = [...allowed]
  return Array.from({ length: count }, () =>
    ws.length >= 8 ? pick(ws, rand) : Array.from({ length: 3 + Math.floor(rand() * 3) }, () => pick(letters, rand)).join(''))
}

const capital = (w: string) => w[0].toUpperCase() + w.slice(1)

function passage(lang: string, size: number, rand: () => number): string {
  const books = BOOKS.filter((b) => b.lang === lang)
  const b = books.length ? pick(books, rand) : BOOKS[0]
  const full = prepared(b)
  const [a, z] = chunk(full, Math.floor(rand() * Math.max(1, full.length - size * 2)), size, b.lang)
  return full.slice(a, z).trim()
}

export function lessonsFor(layout: Layout, lang = ACADEMY_LANG[layout.id] ?? 'en'): Lesson[] {
  const keys = layout.rows.flat()
  const byId = new Map(keys.map((k) => [k.id, k]))
  const base = (k: Key) => k.chars[0]
  const letters = (row: number) => layout.rows[row].map(base).filter((c) => c && LETTER.test(c))
  const home = (f: Finger) => base(byId.get(HOME_IDS[f])!)
  const leftHome = (['lp', 'lr', 'lm', 'li'] as Finger[]).map(home)
  const rightHome = (['ri', 'rm', 'rr', 'rp'] as Finger[]).map(home)
  const reach = [base(layout.rows[2][4]), base(layout.rows[2][5])]
  const allLetters = new Set([0, 1, 2, 3].flatMap(letters))
  const homeLetters = new Set(letters(2))
  const hasCase = [...allLetters].some((c) => c.toUpperCase() !== c)
  const onBoard = new Set(keys.flatMap((k) => k.chars))
  const punct = PUNCT.filter((p) => onBoard.has(p))
  const words = (allowed: Set<string>, n: number, rand: () => number, max?: number) => wordsWith(lang, allowed, n, rand, max).join(' ')
  let top: string[] | undefined // lazily: the pool is only read when a word lesson starts
  const common = (n: number, rand: () => number) => {
    top ??= frequentWords(lang).filter((w) => [...w].every((c) => allLetters.has(c))).slice(0, 200)
    return Array.from({ length: n }, () => pick(top!, rand))
  }
  const caps = (w: string) => (onBoard.has(capital(w)[0]) ? capital(w) : w)
  const accuracy = { acc: 92, wpm: 0 }

  const lessons: Omit<Lesson, 'stage'>[][] = [
    [
      { id: 's1-left', title: 'Left hand home', detail: 'Rest your left fingers on {keys}. Feel the bump under your index.', vars: { keys: leftHome.join(' ') }, keys: leftHome, goal: accuracy, text: (r = Math.random) => keyDrill(leftHome, r) },
      { id: 's1-right', title: 'Right hand home', detail: 'Rest your right fingers on {keys}. The other bump is under your right index.', vars: { keys: rightHome.join(' ') }, keys: rightHome, goal: accuracy, text: (r = Math.random) => keyDrill(rightHome, r) },
      { id: 's1-both', title: 'Both hands and space', detail: 'Both hands on the home row; either thumb taps space.', keys: [...leftHome, ...rightHome, ' '], goal: accuracy, text: (r = Math.random) => keyDrill([...leftHome, ...rightHome], r, 80, []) },
      { id: 's1-reach', title: 'Index reach', detail: 'Your index fingers slide inward to {keys}, then come back home.', vars: { keys: reach.join(' ') }, keys: reach, goal: accuracy, text: (r = Math.random) => keyDrill([...reach, home('li'), home('ri')], r, 70, reach) },
    ],
    FINGER_ORDER.map((f) => {
      const own = keys.filter((k) => k.finger === f && /^[123]-/.test(k.id) && LETTER.test(base(k) ?? '')).map(base)
      const h = home(f)
      const set = [...new Set([h, ...own])]
      return {
        id: `s2-${f}`, title: FINGER_TITLES[f], detail: '{title}: {keys}. Reach, press, return to {home}.', vars: { keys: set.join(' '), home: String(h) }, keys: set, goal: accuracy,
        text: (r = Math.random) => [...set.filter((k) => k !== h).map((k) => `${h}${k}${h}`), keyDrill(set, r, 50, [])].join(' '),
      }
    }),
    [
      { id: 's3-top', title: 'Top row', detail: 'Reach up from the home row and come back after every key.', keys: letters(1), goal: accuracy, text: (r = Math.random) => keyDrill([...letters(1), ...leftHome.slice(3), ...rightHome.slice(0, 1)], r, 80, []) },
      { id: 's3-bottom', title: 'Bottom row', detail: 'Curl your fingers down; keep your wrists still.', keys: letters(3), goal: accuracy, text: (r = Math.random) => keyDrill([...letters(3), ...leftHome.slice(3), ...rightHome.slice(0, 1)], r, 80, []) },
      { id: 's3-numbers', title: 'Number row', detail: 'The longest reach. Same fingers as the letters below each number.', keys: [...'1234567890'], goal: accuracy, text: (r = Math.random) => keyDrill([...'1234567890'], r, 60, []) },
      { id: 's3-punct', title: 'Punctuation', detail: 'Mostly your right hand: {keys}', vars: { keys: punct.join(' ') }, keys: punct, goal: accuracy, text: (r = Math.random) => wordsWith(lang, homeLetters, 12, r).map((w) => w + (r() < 0.6 ? pick(punct, r) : '')).join(' ') },
    ],
    [
      { id: 's4-home', title: 'Home-row words', detail: 'Real words using only the home row.', keys: [...homeLetters], goal: { acc: 93, wpm: 10 }, text: (r = Math.random) => words(homeLetters, 14, r) },
      { id: 's4-top', title: 'Home and top row', detail: 'Words that add the top row.', keys: letters(1), goal: { acc: 93, wpm: 12 }, text: (r = Math.random) => words(new Set([...homeLetters, ...letters(1)]), 14, r) },
      { id: 's4-all', title: 'All letters', detail: 'Short words from the whole keyboard.', keys: [], goal: { acc: 93, wpm: 15 }, text: (r = Math.random) => words(allLetters, 14, r, 6) },
      { id: 's4-common', title: 'Common words', detail: 'The words you will type most often.', keys: [], goal: { acc: 93, wpm: 18 }, text: (r = Math.random) => common(16, r).join(' ') },
    ],
    [
      hasCase
        ? { id: 's5-caps', title: 'Capital letters', detail: 'Hold Shift with the pinky of the other hand.', keys: [], goal: { acc: 94, wpm: 15 }, text: (r = Math.random) => common(14, r).map((w) => (r() < 0.5 ? caps(w) : w)).join(' ') }
        : { id: 's5-caps', title: 'Hamza forms', detail: 'أ إ آ need Shift: hold it with the pinky of the other hand.', keys: ['أ', 'إ', 'آ'], goal: { acc: 94, wpm: 15 }, text: (r = Math.random) => wordsWith(lang, new Set([...allLetters, 'أ', 'إ', 'آ']), 40, r).filter((w) => /[أإآ]/.test(w)).concat(common(6, r)).slice(0, 14).join(' ') },
      { id: 's5-punct', title: 'Words and punctuation', detail: 'Commas, full stops and question marks inside a phrase.', keys: punct, goal: { acc: 94, wpm: 18 }, text: (r = Math.random) => common(16, r).map((w) => w + (r() < 0.3 ? pick(punct.filter((p) => p !== '-' && p !== "'"), r) : '')).join(' ') },
      { id: 's5-sentences', title: 'Real sentences', detail: 'A short passage from the library.', keys: [], goal: { acc: 94, wpm: 20 }, text: (r = Math.random) => passage(lang, 180, r) },
    ],
    [
      { id: 's6-sprint', title: '30-second sprint', detail: 'Common words against the clock. Keep your eyes on the text.', keys: [], goal: { acc: 92, wpm: 30 }, timeLimit: 30, text: (r = Math.random) => common(80, r).join(' ') },
      { id: 's6-minute', title: 'One-minute passage', detail: 'A full minute of real text without help.', keys: [], goal: { acc: 94, wpm: 35 }, timeLimit: 60, text: (r = Math.random) => passage(lang, 900, r) },
    ],
  ]
  return lessons.flatMap((ls, i) => ls.map((l) => ({ ...l, stage: i + 1 })))
}

/** Lesson ids are the same on every layout: used for achievements and progress. */
export const LESSON_IDS = lessonsFor(LAYOUTS.qwerty).map((l) => l.id)
export const stageOf = (id: string) => Number(id[1])
export const stagePassed = (passed: (id: string) => boolean, stage: number) => LESSON_IDS.filter((id) => stageOf(id) === stage).every(passed)

export const SHADOW_LEVELS = ['Home row', 'All rows', 'Words and punctuation', 'Sentences']

/** A Shadow Mode sequence: grows with `extra` (rounds won in a row), like a memory game. */
export function shadowSequence(layout: Layout, level: number, extra: number, rand: () => number = Math.random, lang = ACADEMY_LANG[layout.id] ?? 'en'): string {
  const lettersOf = (rows: number[]) => rows.flatMap((r) => layout.rows[r].map((k) => k.chars[0]).filter((c) => c && LETTER.test(c)))
  const groups = (ks: string[], n: number) => Array.from({ length: n }, () => pick(ks, rand)).join('').replace(/(.{4})(?=.)/gu, '$1 ')
  if (level <= 1) return groups(lettersOf([2]), 4 + extra)
  if (level === 2) return groups(lettersOf([1, 2, 3]), 5 + extra)
  if (level === 3) {
    const all = new Set(lettersOf([0, 1, 2, 3]))
    const ws = frequentWords(lang).filter((w) => [...w].every((c) => all.has(c))).slice(0, 150)
    const marks = PUNCT.filter((p) => layout.rows.flat().some((k) => k.chars.includes(p)) && p !== "'" && p !== '-')
    return Array.from({ length: 2 + Math.floor(extra / 2) }, () => pick(ws, rand)).join(' ') + pick(marks, rand)
  }
  return passage(lang, 30 + extra * 8, rand)
}
