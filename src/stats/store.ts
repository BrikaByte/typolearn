// All user state lives in one localStorage record. React reads it with useData().
import { useSyncExternalStore } from 'react'
import type { Length, Mode } from '../content/runs.ts'
import { DIFFICULTIES, type Difficulty } from '../content/types.ts'
import { emptyProfile, type Counts, type Profile } from './analysis.ts'
import { initialLevel, type LevelState } from './levels.ts'
import { freshAcademy, type AcademyData } from './academy.ts'

export interface Settings {
  /** show the second caret that replays your fastest run */
  ghost: boolean
  theme: string
  /** language of the interface and of the texts the app picks */
  uiLang: string
  font: string
  /** a locally installed font family, used when font is 'custom' */
  customFont: string
  fontSize: number
  caret: 'line' | 'block' | 'underline' | 'off'
  smoothCaret: boolean
  errorStyle: 'text' | 'background'
  sound: 'off' | 'click' | 'soft'
  volume: number
  ambient: 'off' | 'brown' | 'rain'
  testMode: 'passage' | 'time'
  duration: number
  length: Length
  /** random-word runs: extra punctuation, digits and capitals (global; Words shelf and Quick start) */
  punctuation: boolean
  numbers: boolean
  capitals: boolean
  /** block input at the first wrong letter, or at the end of a wrong word */
  stopOnError: 'off' | 'letter' | 'word'
  /** backspace: free, not into finished right words, or not at all */
  backspace: 'off' | 'on' | 'max'
  /** show the keyboard and the next key with its finger colour during a test */
  showKeymap: boolean
  autoIndent: boolean
  distractionFree: boolean
  showLearning: boolean
  showQuiz: boolean
  dailyGoalMinutes: number
  weeklyAlgoGoal: number
  weeklyPassageGoal: number
  adaptive: boolean
  /** keyboard drawn in the heatmap: 'auto' picks one from the language */
  layout: string
  /** language of the daily literary passage: 'auto' = uiLang */
  dailyLang: string
  /** last library section opened */
  shelf: string
  /** in-app switch for animations (the system setting is always respected too) */
  reduceMotion: boolean
}

export interface DailyBest { wpm: number; acc: number; at: number; timed: boolean }

/** A running focus (pomodoro-style) timer, kept across reloads. */
export interface FocusRun { minutes: number; startedAt: number; endsAt: number }

/** Lifetime totals, kept even after old sessions are trimmed from the list. */
export interface Totals {
  sessions: number
  chars: number
  words: number
  ms: number
  accSum: number
  best: number
  /** best completed wpm per `${mode}|${lang}` */
  bestBy: Record<string, number>
}

/** Runs whose speed counts: the whole text was typed, or the clock of a timed test ran out. */
export const isRanked = (r: SessionRecord) => r.complete || !!r.timed

const emptyTotals = (): Totals => ({ sessions: 0, chars: 0, words: 0, ms: 0, accSum: 0, best: 0, bestBy: {} })

const totalsOf = (sessions: SessionRecord[]): Totals => {
  const t = emptyTotals()
  for (const s of sessions) {
    t.sessions++
    t.chars += s.chars
    t.words += s.words
    t.ms += s.ms
    t.accSum += s.acc
    if (isRanked(s)) {
      t.best = Math.max(t.best, s.wpm)
      const k = `${s.mode}|${s.lang}`
      t.bestBy[k] = Math.max(t.bestBy[k] ?? 0, s.wpm)
    }
  }
  return t
}

export function addTotals(t: Totals, r: SessionRecord): Totals {
  const bestBy = { ...t.bestBy }
  if (isRanked(r)) {
    const k = `${r.mode}|${r.lang}`
    bestBy[k] = Math.max(bestBy[k] ?? 0, r.wpm)
  }
  return {
    sessions: t.sessions + 1, chars: t.chars + r.chars, words: t.words + r.words, ms: t.ms + r.ms,
    accSum: t.accSum + r.acc, best: isRanked(r) ? Math.max(t.best, r.wpm) : t.best, bestBy,
  }
}

/** Removes one saved session and its contribution from the lifetime totals. */
export function deleteSession(r: SessionRecord) {
  update((d) => {
    if (!d.sessions.includes(r)) return {}
    const sessions = d.sessions.filter((x) => x !== r)
    return { sessions, totals: subtractTotals(d.totals, r, sessions), ghosts: Object.fromEntries(Object.entries(d.ghosts).filter(([, g]) => g?.at !== r.at)) }
  })
}

function subtractTotals(t: Totals, r: SessionRecord, rest: SessionRecord[]): Totals {
  const bestBy = { ...t.bestBy }
  let best = t.best
  if (isRanked(r)) {
    const k = `${r.mode}|${r.lang}`
    // The removed run may have held the record; recompute that record from what is left.
    if (r.wpm >= (bestBy[k] ?? 0)) bestBy[k] = Math.max(0, ...rest.filter((s) => isRanked(s) && s.mode === r.mode && s.lang === r.lang).map((s) => s.wpm))
    if (r.wpm >= best) best = Math.max(0, ...rest.filter(isRanked).map((s) => s.wpm))
  }
  return {
    sessions: Math.max(0, t.sessions - 1), chars: t.chars - r.chars, words: t.words - r.words, ms: t.ms - r.ms,
    accSum: t.accSum - r.acc, best, bestBy,
  }
}

export interface SessionRecord {
  at: number
  mode: Mode
  lang: string
  contentId?: string
  difficulty?: Difficulty
  wpm: number
  raw: number
  acc: number
  chars: number
  words: number
  ms: number
  /** the whole text was typed */
  complete: boolean
  /** a timed test that ran its full time without reaching the end of the text */
  timed?: true
  /** best raw wpm over one second, and how evenly paced the session was (0-100) */
  burst?: number
  consistency?: number
  /** academy lessons: assistance level used */
  assist?: string
}

export interface Ghost { at: number; wpm: number; pace: number[] }

export interface Data {
  settings: Settings
  sessions: SessionRecord[]
  profiles: Record<string, Profile>
  bookProgress: Record<string, number>
  bookmarks: string[]
  completedBooks: string[]
  completedAlgos: string[] // `${algoId}:${codeLang}`
  achievements: Record<string, number>
  custom: { text: string; lang: string; code: boolean; multiline?: boolean }
  focusDone: number
  focus: FocusRun | null
  /** adaptive difficulty per category */
  levels: Record<string, LevelState>
  /** raw per-character counts per day (YYYY-MM-DD) and per source (language or 'mode:x'), for heatmap trends */
  keyDays: Record<string, Record<string, Counts>>
  /** best completed attempt per daily challenge: date → slot → result */
  daily: Record<string, Record<string, DailyBest>>
  academy: AcademyData
  /** the fastest run of each library text, for the second caret; `at` ties it to its session */
  ghosts: Record<string, Ghost>
  /** lifetime aggregates; the session list itself is capped */
  totals: Totals
}

export const DEFAULT_SETTINGS: Settings = {
  theme: 'midnight', uiLang: 'en', font: 'mono', customFont: '', fontSize: 26, caret: 'line', smoothCaret: true, errorStyle: 'text',
  sound: 'off', volume: 0.5, ambient: 'off', testMode: 'passage', duration: 60, length: 'medium',
  punctuation: false, numbers: false, capitals: false, stopOnError: 'off', backspace: 'on', showKeymap: true,
  autoIndent: true, distractionFree: true, showLearning: true, showQuiz: true,
  dailyGoalMinutes: 10, weeklyAlgoGoal: 0, weeklyPassageGoal: 0,
  adaptive: true, layout: 'auto', dailyLang: 'auto', shelf: 'words', reduceMotion: false, ghost: true,
}

const fresh = (): Data => ({
  settings: DEFAULT_SETTINGS, sessions: [], profiles: {}, bookProgress: {}, bookmarks: [],
  completedBooks: [], completedAlgos: [], achievements: {}, custom: { text: '', lang: 'auto', code: false }, focusDone: 0, focus: null,
  levels: {}, keyDays: {}, daily: {}, academy: freshAcademy(), ghosts: {}, totals: emptyTotals(),
})

/** What a first visit starts with: the browser's language and its light or dark preference. */
function firstVisit(): Data {
  const d = fresh()
  if (typeof window === 'undefined') return d
  const uiLang = navigator.languages.map((l) => l.slice(0, 2)).find((l) => ['en', 'fr', 'ar', 'es', 'de'].includes(l)) ?? 'en'
  const theme = matchMedia('(prefers-color-scheme: light)').matches ? 'paper' : 'midnight'
  return { ...d, settings: { ...d.settings, uiLang, theme } }
}

const KEY = 'speedtypo:v1' // kept from the old name so saved progress still loads; renaming needs a migration

const DAMAGED = `${KEY}:damaged` // the unreadable record, kept so it can be recovered

/** Cap on pasted custom text; keeps the editor, typing view and each save bounded. */
export const MAX_CUSTOM_TEXT = 20000

const kind = (v: unknown) => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v)

/** `v` over `defaults`, dropping every field whose type differs from its default: one bad field must not crash a page. */
const like = <T extends object>(defaults: T, v: unknown): T => ({
  ...defaults,
  ...(kind(v) === 'object' && Object.fromEntries(Object.entries(v as T).filter(([k, x]) => {
    const d = defaults[k as keyof T]
    return d === undefined || d === null || kind(d) === kind(x)
  }))),
})

/** Every entry of `o` through `fix`, without the ones it answers undefined for. */
const each = <V>(o: Record<string, unknown>, fix: (v: unknown) => V | undefined): Record<string, V> =>
  Object.fromEntries(Object.entries(o).map(([k, v]) => [k, fix(v)] as const).filter((e): e is [string, V] => e[1] !== undefined))

const NO_SESSION: SessionRecord = { at: 0, mode: 'words', lang: 'en', wpm: 0, raw: 0, acc: 0, chars: 0, words: 0, ms: 0, complete: false }
const NO_DAILY: DailyBest = { wpm: 0, acc: 0, at: 0, timed: false }
const isObject = (v: unknown): v is Record<string, unknown> => kind(v) === 'object'
const strings = (xs: unknown[]) => xs.filter((x) => typeof x === 'string')
const counts = (o: unknown): Counts => (isObject(o) ? each(o, (v) => (Array.isArray(v) && v.length === 2 && v.every(Number.isFinite) ? v as [number, number] : undefined)) : {})
const profile = (v: unknown): Profile => {
  const p = like(emptyProfile(), v)
  return { ...p, chars: counts(p.chars), bigrams: counts(p.bigrams), cats: counts(p.cats) }
}
const level = (v: unknown): LevelState | undefined => {
  const l = like(initialLevel(), v)
  return isObject(v) && DIFFICULTIES.includes(l.level) ? { ...l, history: l.history.filter(isObject) as LevelState['history'] } : undefined
}
const academy = (v: unknown): AcademyData => {
  const a = like(freshAcademy(), v)
  return {
    ...a, shadow: a.shadow.filter(isObject) as unknown as AcademyData['shadow'], shadowFingers: counts(a.shadowFingers), fingers: each(a.fingers, counts),
    lessons: each(a.lessons, (b) => (isObject(b) ? like({ wpm: 0, acc: 0, stars: 0, plays: 0, at: 0 }, b) : undefined)),
  }
}

/** Fills missing fields, drops entries a page could not read, caps custom text, and derives lifetime totals for records saved before totals existed. */
function parse(raw: unknown): Data {
  const o = like(fresh(), raw)
  const sessions = o.sessions.map((s) => like(NO_SESSION, s)).filter((s) => s.at > 0)
  // Backspace used to be `confidence`, free by default: that default now locks right words, a stricter choice is kept.
  const strict = (o.settings as { confidence?: unknown }).confidence === 'max' && { backspace: 'max' }
  const data: Data = {
    ...o, sessions,
    settings: like(DEFAULT_SETTINGS, { ...strict, ...o.settings }),
    custom: like(fresh().custom, o.custom),
    academy: academy(o.academy),
    profiles: each(o.profiles, profile),
    levels: each(o.levels, level),
    keyDays: each(o.keyDays, (day) => (isObject(day) ? each(day, counts) : undefined)),
    daily: each(o.daily, (day) => (isObject(day) ? each(day, (b) => (isObject(b) && Number.isFinite(b.wpm) ? like(NO_DAILY, b) : undefined)) : undefined)),
    bookmarks: strings(o.bookmarks), completedBooks: strings(o.completedBooks), completedAlgos: strings(o.completedAlgos),
  }
  data.custom.text = data.custom.text.slice(0, MAX_CUSTOM_TEXT)
  // A focus timer from another version or a hand-edited backup may be malformed.
  data.focus = data.focus && [data.focus.minutes, data.focus.startedAt, data.focus.endsAt].every(Number.isFinite) ? data.focus : null
  const saved = (raw as Partial<Data> | null)?.totals
  data.totals = kind(saved) === 'object' ? like(emptyTotals(), saved) : totalsOf(sessions)
  return data
}

function load(): Data {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(KEY)
    if (!raw) return firstVisit()
    const o: unknown = JSON.parse(raw)
    if (kind(o) !== 'object') throw new Error('Not a record')
    return parse(o)
  } catch { /* corrupt or unavailable storage: start fresh rather than crash */ }
  if (raw) keepDamaged(raw)
  return firstVisit()
}

function storedCopy() {
  try { return localStorage.getItem(DAMAGED) } catch { return null }
}

/** The next save overwrites KEY, so an unreadable record moves aside first. */
function keepDamaged(raw: string) {
  if (damaged?.includes(raw)) return
  damaged = damaged ? `${damaged}\n${raw}` : raw // an earlier damaged record may hold other history
  try {
    try { localStorage.setItem(DAMAGED, damaged) } catch {
      localStorage.removeItem(KEY) // no room for two copies: move it instead
      localStorage.setItem(DAMAGED, damaged)
    }
  } catch { /* storage refused both: `damaged` still offers the download */ }
}

let damaged: string | null = storedCopy()
let data: Data = typeof localStorage === 'undefined' ? fresh() : load()
let saveError: string | null = null
const listeners = new Set<() => void>()

export const getData = () => data
export const getSaveError = () => saveError
/** The raw record that could not be read, offered until it is deleted. */
export const getDamaged = () => damaged
export const deleteDamaged = () => {
  damaged = null
  if (typeof localStorage !== 'undefined') localStorage.removeItem(DAMAGED)
  update({}) // until the first save, the main record is still the unreadable one
}

function persist() {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(KEY, JSON.stringify(data))
    saveError = null
  } catch (e) {
    saveError = e instanceof Error ? e.message : String(e) // quota or private mode; state still lives in memory
    console.warn('Could not save progress', e)
  }
}

const emit = () => listeners.forEach((l) => l())

export function update(patch: Partial<Data> | ((d: Data) => Partial<Data>)) {
  data = { ...data, ...(typeof patch === 'function' ? patch(data) : patch) }
  persist()
  emit()
}

/** Replaces everything from a JSON backup. Throws when the file is not a Typolearn backup. */
export function replaceData(raw: unknown) {
  if (!raw || typeof raw !== 'object' || !Array.isArray((raw as Partial<Data>).sessions)) throw new Error('Not a Typolearn backup')
  data = parse(raw)
  persist()
  emit()
}

export const setSettings = (s: Partial<Settings>) => update((d) => ({ settings: { ...d.settings, ...s } }))

export const resetAll = () => {
  if (typeof localStorage !== 'undefined') localStorage.removeItem(DAMAGED)
  damaged = null
  update(firstVisit())
}

// Another tab wrote the record: take its state so the next save does not overwrite it with a stale snapshot.
if (typeof window !== 'undefined') window.addEventListener('storage', (e) => {
  if (e.key !== KEY || e.newValue === null) return
  try { data = parse(JSON.parse(e.newValue)); emit() } catch { /* keep the current state */ }
})

const subscribe = (l: () => void) => (listeners.add(l), () => listeners.delete(l))
export const useData = () => useSyncExternalStore(subscribe, getData)
export const useSaveError = () => useSyncExternalStore(subscribe, getSaveError)
export const useDamaged = () => useSyncExternalStore(subscribe, getDamaged)

