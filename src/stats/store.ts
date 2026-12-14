// All user state lives in one localStorage record. React reads it with useData().
import { useSyncExternalStore } from 'react'
import type { Length, Mode } from '../content/runs.ts'
import type { Difficulty } from '../content/types.ts'
import type { Counts, Profile } from './analysis.ts'
import type { LevelState } from './levels.ts'
import { freshAcademy, type AcademyData } from './academy.ts'

export interface Settings {
  theme: string
  /** interface language; content keeps its own language */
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
  /** backspace: free, not past the current word, or not at all */
  confidence: 'off' | 'on' | 'max'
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
  /** language of the daily literary passage: 'auto' = the one you practise most */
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

const emptyTotals = (): Totals => ({ sessions: 0, chars: 0, words: 0, ms: 0, accSum: 0, best: 0, bestBy: {} })

const totalsOf = (sessions: SessionRecord[]): Totals => {
  const t = emptyTotals()
  for (const s of sessions) {
    t.sessions++
    t.chars += s.chars
    t.words += s.words
    t.ms += s.ms
    t.accSum += s.acc
    if (s.complete) {
      t.best = Math.max(t.best, s.wpm)
      const k = `${s.mode}|${s.lang}`
      t.bestBy[k] = Math.max(t.bestBy[k] ?? 0, s.wpm)
    }
  }
  return t
}

export function addTotals(t: Totals, r: SessionRecord): Totals {
  const bestBy = { ...t.bestBy }
  if (r.complete) {
    const k = `${r.mode}|${r.lang}`
    bestBy[k] = Math.max(bestBy[k] ?? 0, r.wpm)
  }
  return {
    sessions: t.sessions + 1, chars: t.chars + r.chars, words: t.words + r.words, ms: t.ms + r.ms,
    accSum: t.accSum + r.acc, best: r.complete ? Math.max(t.best, r.wpm) : t.best, bestBy,
  }
}

/** Removes one saved session and its contribution from the lifetime totals. */
export function deleteSession(r: SessionRecord) {
  update((d) => {
    if (!d.sessions.includes(r)) return {}
    const sessions = d.sessions.filter((x) => x !== r)
    return { sessions, totals: subtractTotals(d.totals, r, sessions) }
  })
}

function subtractTotals(t: Totals, r: SessionRecord, rest: SessionRecord[]): Totals {
  const bestBy = { ...t.bestBy }
  let best = t.best
  if (r.complete) {
    const k = `${r.mode}|${r.lang}`
    // The removed run may have held the record; recompute that record from what is left.
    if (r.wpm >= (bestBy[k] ?? 0)) bestBy[k] = Math.max(0, ...rest.filter((s) => s.complete && s.mode === r.mode && s.lang === r.lang).map((s) => s.wpm))
    if (r.wpm >= best) best = Math.max(0, ...rest.filter((s) => s.complete).map((s) => s.wpm))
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
  complete: boolean
  /** best raw wpm over one second, and how evenly paced the session was (0-100) */
  burst?: number
  consistency?: number
  /** academy lessons: assistance level used */
  assist?: string
}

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
  /** lifetime aggregates; the session list itself is capped */
  totals: Totals
}

export const DEFAULT_SETTINGS: Settings = {
  theme: 'midnight', uiLang: 'en', font: 'mono', customFont: '', fontSize: 26, caret: 'line', smoothCaret: true, errorStyle: 'text',
  sound: 'off', volume: 0.5, ambient: 'off', testMode: 'passage', duration: 60, length: 'medium',
  punctuation: false, numbers: false, capitals: false, stopOnError: 'off', confidence: 'off', showKeymap: true,
  autoIndent: true, distractionFree: true, showLearning: true, showQuiz: true,
  dailyGoalMinutes: 10, weeklyAlgoGoal: 0, weeklyPassageGoal: 0,
  adaptive: true, layout: 'auto', dailyLang: 'auto', shelf: 'words', reduceMotion: false,
}

const fresh = (): Data => ({
  settings: DEFAULT_SETTINGS, sessions: [], profiles: {}, bookProgress: {}, bookmarks: [],
  completedBooks: [], completedAlgos: [], achievements: {}, custom: { text: '', lang: 'auto', code: false }, focusDone: 0, focus: null,
  levels: {}, keyDays: {}, daily: {}, academy: freshAcademy(), totals: emptyTotals(),
})

const KEY = 'speedtypo:v1' // kept from the old name so saved progress still loads; renaming needs a migration

/** Cap on pasted custom text; keeps the editor, typing view and each save bounded. */
export const MAX_CUSTOM_TEXT = 20000

const objectOr = <T>(v: unknown): Partial<T> => (v && typeof v === 'object' ? (v as Partial<T>) : {})

/** Fills missing fields, caps custom text, and derives lifetime totals for records saved before totals existed. */
function parse(raw: unknown): Data {
  const o = objectOr<Data>(raw)
  const sessions = Array.isArray(o.sessions) ? o.sessions.filter((s) => !!s && typeof s === 'object') : []
  const data: Data = {
    ...fresh(), ...o, sessions,
    settings: { ...DEFAULT_SETTINGS, ...objectOr<Settings>(o.settings) },
    custom: { ...fresh().custom, ...objectOr<Data['custom']>(o.custom) },
    academy: { ...freshAcademy(), ...objectOr<AcademyData>(o.academy) },
  }
  data.custom.text = String(data.custom.text ?? '').slice(0, MAX_CUSTOM_TEXT)
  // A focus timer from another version or a hand-edited backup may be malformed.
  data.focus = data.focus && [data.focus.minutes, data.focus.startedAt, data.focus.endsAt].every(Number.isFinite) ? data.focus : null
  data.totals = o.totals && typeof o.totals === 'object'
    ? { ...emptyTotals(), ...objectOr<Totals>(o.totals), bestBy: objectOr<Record<string, number>>((o.totals as Totals).bestBy) as Record<string, number> }
    : totalsOf(sessions)
  return data
}

function load(): Data {
  try { return parse(JSON.parse(localStorage.getItem(KEY) ?? 'null')) } catch { /* corrupt or unavailable storage: start fresh rather than crash */ }
  return fresh()
}

let data: Data = typeof localStorage === 'undefined' ? fresh() : load()
let saveError: string | null = null
const listeners = new Set<() => void>()

export const getData = () => data
export const getSaveError = () => saveError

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

export const resetAll = () => update(fresh())

// Another tab wrote the record: take its state so the next save does not overwrite it with a stale snapshot.
if (typeof window !== 'undefined') window.addEventListener('storage', (e) => {
  if (e.key !== KEY || e.newValue === null) return
  try { data = parse(JSON.parse(e.newValue)); emit() } catch { /* keep the current state */ }
})

const subscribe = (l: () => void) => (listeners.add(l), () => listeners.delete(l))
export const useData = () => useSyncExternalStore(subscribe, getData)
export const useSaveError = () => useSyncExternalStore(subscribe, getSaveError)

