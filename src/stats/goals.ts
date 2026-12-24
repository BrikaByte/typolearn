// Daily goal, streaks, rotating challenges and achievements, all derived from the session list.
import type { Data, SessionRecord } from './store.ts'
import { dailyStreak } from '../content/daily.ts'
import { stagePassed, stageOf } from '../content/academy.ts'

const dayKeys = new Map<number, string>()
export const dayKey = (t: number) => {
  let k = dayKeys.get(t)
  if (k === undefined) {
    k = new Date(t).toLocaleDateString('en-CA') // YYYY-MM-DD, local time
    if (dayKeys.size >= 10000) dayKeys.clear()
    dayKeys.set(t, k)
  }
  return k
}
const DAY = 86400000

const minutesCache = new WeakMap<SessionRecord[], Map<string, number>>()

export function minutesByDay(sessions: SessionRecord[]): Map<string, number> {
  const hit = minutesCache.get(sessions)
  if (hit) return hit
  const m = new Map<string, number>()
  for (const s of sessions) {
    const k = dayKey(s.at)
    m.set(k, (m.get(k) ?? 0) + s.ms / 60000)
  }
  minutesCache.set(sessions, m)
  return m
}

/** Consecutive days meeting the daily goal, counting today only once it is met. */
export function streak(sessions: SessionRecord[], goalMin: number, now = Date.now()): number {
  const m = minutesByDay(sessions)
  const met = (d: Date) => (m.get(dayKey(d.getTime())) ?? -1) >= goalMin // -1: a day without typing never counts, even at goal 0
  const d = new Date(now)
  d.setHours(12, 0, 0, 0) // step by calendar day: a clock change makes a day 23 or 25 hours long
  if (!met(d)) d.setDate(d.getDate() - 1)
  let n = 0
  while (met(d)) n++, d.setDate(d.getDate() - 1)
  return n
}

const startOfWeek = (now: number) => {
  const d = new Date(now)
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7)) // Monday
  return d.getTime()
}

interface Challenge { id: string; text: string; goal: number; progress: (s: SessionRecord[]) => number }

const DAILY: Challenge[] = [
  { id: 'd-books', text: 'Finish 3 book passages', goal: 3, progress: (s) => s.filter((x) => x.mode === 'book' && x.complete).length },
  { id: 'd-code95', text: 'Complete a code exercise at ≥ 95% accuracy', goal: 1, progress: (s) => s.filter((x) => x.mode === 'code' && x.complete && x.acc >= 95).length },
  { id: 'd-chars', text: 'Type 2,000 characters', goal: 2000, progress: (s) => s.reduce((n, x) => n + x.chars, 0) },
  { id: 'd-perfect', text: 'Finish a passage with 100% accuracy', goal: 1, progress: (s) => s.filter((x) => x.complete && x.acc >= 99.95).length },
  { id: 'd-drill', text: 'Do 2 personalised drills', goal: 2, progress: (s) => s.filter((x) => x.mode === 'drill').length },
  { id: 'd-hard', text: 'Complete an advanced or expert exercise', goal: 1, progress: (s) => s.filter((x) => x.complete && (x.difficulty === 'advanced' || x.difficulty === 'expert')).length },
  { id: 'd-langs', text: 'Practise in 2 different languages', goal: 2, progress: (s) => new Set(s.map((x) => x.lang)).size },
  { id: 'd-prompt', text: 'Complete 2 prompts', goal: 2, progress: (s) => s.filter((x) => x.mode === 'prompt' && x.complete).length },
  { id: 'd-shell', text: 'Complete a Linux & Bash exercise at ≥ 95% accuracy', goal: 1, progress: (s) => s.filter((x) => x.mode === 'linux' && x.complete && x.acc >= 95).length },
]

const WEEKLY: Challenge[] = [
  { id: 'w-chars', text: 'Type 20,000 characters this week', goal: 20000, progress: (s) => s.reduce((n, x) => n + x.chars, 0) },
  { id: 'w-algos', text: 'Complete 5 different algorithms', goal: 5, progress: (s) => new Set(s.filter((x) => x.mode === 'code' && x.complete).map((x) => x.contentId)).size },
  { id: 'w-days', text: 'Practise on 5 different days', goal: 5, progress: (s) => new Set(s.map((x) => dayKey(x.at))).size },
  { id: 'w-books', text: 'Finish 15 book passages', goal: 15, progress: (s) => s.filter((x) => x.mode === 'book' && x.complete).length },
  { id: 'w-shell', text: 'Complete 6 different shell exercises', goal: 6, progress: (s) => new Set(s.filter((x) => x.mode === 'linux' && x.complete).map((x) => x.contentId)).size },
]

interface ChallengeRow { id: string; period: string; text: string; goal: number; value: number }
const challengeCache = new WeakMap<SessionRecord[], { key: string; rows: ChallengeRow[] }>()

export function challenges(sessions: SessionRecord[], now = Date.now()): ChallengeRow[] {
  const today = dayKey(now)
  const week = startOfWeek(now)
  const key = `${today}|${week}`
  const hit = challengeCache.get(sessions)
  if (hit?.key === key) return hit.rows
  const daily = DAILY[(Date.parse(today) / DAY) % DAILY.length] // changes at local midnight, with the day it counts
  const weekly = WEEKLY[Math.floor(week / (7 * DAY)) % WEEKLY.length]
  const todays = sessions.filter((s) => dayKey(s.at) === today)
  const weeks = sessions.filter((s) => s.at >= week)
  const rows: ChallengeRow[] = [
    { id: daily.id, period: 'Today', text: daily.text, goal: daily.goal, value: Math.min(daily.goal, daily.progress(todays)) },
    { id: weekly.id, period: 'This week', text: weekly.text, goal: weekly.goal, value: Math.min(weekly.goal, weekly.progress(weeks)) },
  ]
  challengeCache.set(sessions, { key, rows })
  return rows
}

const weekCache = new WeakMap<SessionRecord[], { key: number; value: SessionRecord[] }>()
export const weekSessions = (sessions: SessionRecord[], now = Date.now()) => {
  const key = startOfWeek(now)
  const hit = weekCache.get(sessions)
  if (hit?.key === key) return hit.value
  const value = sessions.filter((s) => s.at >= key)
  weekCache.set(sessions, { key, value })
  return value
}

export interface Achievement { id: string; title: string; detail: string; test: (d: Data) => boolean }

const total = (d: Data) => d.totals.chars
const best = (d: Data) => d.totals.best

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first', title: 'First words', detail: 'Complete your first session', test: (d) => d.sessions.length > 0 },
  { id: 'wpm40', title: 'Steady hands', detail: 'Reach 40 wpm', test: (d) => best(d) >= 40 },
  { id: 'wpm60', title: 'Fluent', detail: 'Reach 60 wpm', test: (d) => best(d) >= 60 },
  { id: 'wpm80', title: 'Swift', detail: 'Reach 80 wpm', test: (d) => best(d) >= 80 },
  { id: 'wpm100', title: 'Triple digits', detail: 'Reach 100 wpm', test: (d) => best(d) >= 100 },
  { id: 'precise', title: 'Precise', detail: '100% accuracy on a passage of 200+ characters', test: (d) => d.sessions.some((s) => s.complete && s.acc >= 99.95 && s.chars >= 200) },
  { id: 'rtl', title: 'Right to left', detail: 'Complete an Arabic passage', test: (d) => d.sessions.some((s) => s.lang === 'ar' && s.complete) },
  { id: 'polyglot', title: 'Polyglot', detail: 'Complete passages in 3 human languages', test: (d) => new Set(d.sessions.filter((s) => s.complete && !s.lang.startsWith('code:')).map((s) => s.lang)).size >= 3 },
  { id: 'first-algo', title: 'Hello, algorithm', detail: 'Complete a code exercise', test: (d) => d.completedAlgos.length > 0 },
  { id: 'trilingual-code', title: 'Same idea, three syntaxes', detail: 'Complete one algorithm in 3 programming languages', test: (d) => Object.values(d.completedAlgos.reduce<Record<string, number>>((m, k) => ((m[k.split(':')[0]] = (m[k.split(':')[0]] ?? 0) + 1), m), {})).some((n) => n >= 3) },
  { id: 'bookworm', title: 'Bookworm', detail: 'Finish every passage of a book', test: (d) => d.completedBooks.length > 0 },
  { id: 'expert', title: 'Deep end', detail: 'Complete an expert exercise', test: (d) => d.sessions.some((s) => s.complete && s.difficulty === 'expert') },
  { id: 'chars10k', title: '10,000 characters', detail: 'Type 10,000 characters in total', test: (d) => total(d) >= 10000 },
  { id: 'chars100k', title: '100,000 characters', detail: 'Type 100,000 characters in total', test: (d) => total(d) >= 100000 },
  { id: 'streak3', title: 'Habit forming', detail: 'Meet your daily goal 3 days in a row', test: (d) => streak(d.sessions, d.settings.dailyGoalMinutes) >= 3 },
  { id: 'streak7', title: 'A full week', detail: 'Meet your daily goal 7 days in a row', test: (d) => streak(d.sessions, d.settings.dailyGoalMinutes) >= 7 },
  { id: 'focus', title: 'In the zone', detail: 'Finish a focus session', test: (d) => d.focusDone > 0 },
  { id: 'prompt', title: 'Prompt engineer', detail: 'Complete a prompt', test: (d) => d.sessions.some((s) => s.mode === 'prompt' && s.complete) },
  { id: 'shell', title: 'At the prompt', detail: 'Complete a Linux & Bash exercise', test: (d) => d.sessions.some((s) => s.mode === 'linux' && s.complete) },
  { id: 'daily4', title: 'Clean sweep', detail: 'Complete all four challenges of a day', test: (d) => Object.values(d.daily).some((r) => Object.keys(r).length >= 4) },
  { id: 'daily7', title: 'Daily regular', detail: 'Complete a daily challenge 7 days in a row', test: (d) => dailyStreak(d.daily, dayKey(Date.now())) >= 7 },
  { id: 'level-up', title: 'Moving up', detail: 'Reach advanced in any category', test: (d) => Object.values(d.levels).some((l) => l.level === 'advanced' || l.level === 'expert') },
  { id: 'home-row', title: 'Home Row Master', detail: 'Pass every hand-placement lesson in the Academy', test: (d) => stagePassed((id) => !!d.academy.lessons[id]?.stars, 1) },
  { id: 'ten-finger', title: 'Ten-Finger Beginner', detail: 'Pass every individual-finger lesson', test: (d) => stagePassed((id) => !!d.academy.lessons[id]?.stars, 2) },
  { id: 'apprentice', title: 'Touch Typing Apprentice', detail: 'Pass Academy stages 1 to 4', test: (d) => [1, 2, 3, 4].every((n) => stagePassed((id) => !!d.academy.lessons[id]?.stars, n)) },
  { id: 'speed-builder', title: 'Speed Builder', detail: 'Pass an Academy speed lesson', test: (d) => Object.entries(d.academy.lessons).some(([id, l]) => stageOf(id) === 6 && l.stars > 0) },
  { id: 'shadow-champ', title: 'Shadow Challenge Champion', detail: 'A perfect Shadow round at sentence level without hints', test: (d) => d.academy.shadow.some((r) => r.level === 4 && r.acc >= 100 && !r.hints) },
  { id: 'blind-master', title: 'Blind Typing Master', detail: 'Complete a word, sentence or speed lesson with no assistance at 97%+ accuracy', test: (d) => d.sessions.some((s) => s.mode === 'academy' && s.assist === 'blind' && s.complete && s.acc >= 97 && stageOf(s.contentId ?? 's0') >= 4) },
]

/** Returns ids newly earned by `d`. */
export const newAchievements = (d: Data) => ACHIEVEMENTS.filter((a) => !d.achievements[a.id] && a.test(d)).map((a) => a.id)
