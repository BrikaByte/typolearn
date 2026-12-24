import { test } from 'node:test'
import assert from 'node:assert/strict'
import type { SessionRecord } from './store.ts'

// store.ts reads localStorage at module load, so install a stub before importing it.
const mem = new Map<string, string>()
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => void mem.set(k, String(v)),
    removeItem: (k: string) => void mem.delete(k),
    clear: () => mem.clear(),
    key: (i: number) => [...mem.keys()][i] ?? null,
    get length() { return mem.size },
  },
})

const { deleteSession, replaceData, getData, getSaveError, update, MAX_CUSTOM_TEXT } = await import('./store.ts')
const { recordSession } = await import('./record.ts')
const { createSession, input } = await import('../engine/session.ts')
const { graphemes } = await import('../engine/text.ts')

const typed = (text: string, step: number) => {
  const target = graphemes(text)
  let s = createSession(target)
  for (let i = 1; i <= target.length; i++) s = input(s, target.slice(0, i), i * step)
  return s
}

const run = () => ({ mode: 'book' as const, lang: 'en', text: 'hello world hello world', title: 'Test' })
const high: SessionRecord[] = Array.from({ length: 5000 }, (_, i) => ({
  at: 1_700_000_000_000 + i, mode: 'book', lang: 'en', wpm: 999, raw: 999, acc: 100,
  chars: 10, words: 2, ms: 1000, complete: true,
}))

test('lifetime totals survive trimming and keep the true best', () => {
  replaceData({ sessions: high })
  assert.equal(getData().totals.sessions, 5000)
  assert.equal(getData().totals.best, 999)

  const slow = recordSession(run(), typed(run().text, 1000))
  assert.equal(slow?.personalBest, false)
  assert.equal(getData().sessions.length, 5000) // the list stays capped
  assert.equal(getData().totals.sessions, 5001) // lifetime count does not
  assert.equal(getData().totals.best, 999)

  const fast = recordSession(run(), typed(run().text, 1))
  assert.equal(fast?.personalBest, true)
  assert.ok(getData().totals.best > 999)
  assert.equal(getData().totals.sessions, 5002)
})

test('an old backup without totals gets them derived, and custom text is capped', () => {
  replaceData({ sessions: high.slice(0, 2), custom: { text: 'x'.repeat(MAX_CUSTOM_TEXT + 50) } })
  assert.equal(getData().totals.sessions, 2)
  assert.equal(getData().totals.best, 999)
  assert.equal(getData().custom.text.length, MAX_CUSTOM_TEXT)
})

test('import rejects files that are not backups', () => {
  assert.throws(() => replaceData({ hello: 'world' }))
})

test('a failed save is reported and a later save clears it', () => {
  const storage = globalThis.localStorage
  const setItem = storage.setItem
  storage.setItem = () => { throw new Error('quota full') }
  update({ focusDone: 1 })
  assert.equal(getSaveError(), 'quota full')
  storage.setItem = setItem
  update({ focusDone: 2 })
  assert.equal(getSaveError(), null)
})

test('a timed test that runs out can set the best speed', () => {
  replaceData({ sessions: [{ ...high[0], mode: 'words', wpm: 20 }] })
  const text = 'one two three four five six seven eight'
  const target = graphemes(text)
  let s = createSession(target)
  for (let i = 1; i <= 20; i++) s = input(s, target.slice(0, i), i * 100)
  const out = recordSession({ mode: 'words', lang: 'en', text, title: 'Words', timeLimit: 2 }, s)
  assert.equal(out?.record.timed, true)
  assert.equal(out?.personalBest, true)
  assert.equal(getData().totals.best, out?.record.wpm)
})

test('a daily challenge that runs out is not beaten and not ranked', () => {
  replaceData({ sessions: [] })
  const text = 'one two three four five six seven eight'
  const target = graphemes(text)
  let s = createSession(target)
  for (let i = 1; i <= 20; i++) s = input(s, target.slice(0, i), i * 100)
  const out = recordSession({ mode: 'book', lang: 'en', text, title: 'Daily', timeLimit: 2, daily: { date: '2026-01-02', slot: 'book' } }, s)
  assert.equal(out?.record.timed, undefined)
  assert.equal(getData().daily['2026-01-02']?.book, undefined)
  assert.equal(getData().totals.best, 0)
})

test('fields of the wrong type in a stored record fall back to their defaults', () => {
  replaceData({ sessions: [], levels: 5, daily: 7, settings: { theme: 3, volume: 'loud' }, totals: { best: 'x' } })
  const d = getData()
  assert.equal(typeof d.levels, 'object')
  assert.deepEqual(d.daily, {})
  assert.equal(typeof d.settings.theme, 'string')
  assert.equal(d.totals.best, 0)
})

test('an unreadable record is kept aside before the app starts empty', async () => {
  const raw = '{"sessions":[{"at":1'
  mem.set('speedtypo:v1', raw)
  mem.delete('speedtypo:v1:damaged')
  const again = await import(`./store.ts?${'damaged'}`) as typeof import('./store.ts')
  again.update({ focusDone: 2 })
  assert.equal(mem.get('speedtypo:v1:damaged'), raw)
  assert.equal(again.getDamaged(), raw)
  const later = await import(`./store.ts?${'later'}`) as typeof import('./store.ts')
  assert.equal(later.getDamaged(), raw) // still on offer after a save and a reload
  mem.set('speedtypo:v1', '{"second')
  const second = await import(`./store.ts?${'second'}`) as typeof import('./store.ts')
  assert.equal(second.getDamaged(), `${raw}\n{"second`) // neither copy replaces the other
  later.deleteDamaged()
  assert.equal(later.getDamaged(), null)
  assert.equal(mem.has('speedtypo:v1:damaged'), false)
  assert.ok(JSON.parse(mem.get('speedtypo:v1')!)) // nor is it found again at the next start
})

test('entries a page could not read are dropped or filled, and the good ones stay', () => {
  replaceData({
    sessions: [high[0], {}, { at: 5, wpm: 'x' }],
    profiles: { en: { sessions: 3, chars: { a: [2, 1], b: null } }, fr: null },
    levels: { book: null, code: { level: 'zz' }, words: { level: 'advanced' } },
    daily: { '2026-01-02': null, '2026-01-03': { book: {}, code: { wpm: 40 } } },
    keyDays: { '2026-01-02': null, '2026-01-03': { en: { a: [1, 0] } } },
    bookmarks: [null, 'x'],
    academy: { lessons: { a: null, b: { wpm: 9 } }, shadow: [null] },
  })
  const d = getData()
  assert.deepEqual(d.sessions.map((s) => [s.at, s.wpm]), [[high[0].at, 999], [5, 0]])
  assert.deepEqual(d.profiles.en, { chars: { a: [2, 1] }, bigrams: {}, words: {}, cats: {}, sessions: 3 })
  assert.deepEqual(d.levels, { words: { level: 'advanced', changedAt: 0, history: [] } })
  assert.deepEqual(d.daily, { '2026-01-03': { code: { wpm: 40, acc: 0, at: 0, timed: false } } })
  assert.deepEqual(d.keyDays, { '2026-01-03': { en: { a: [1, 0] } } })
  assert.deepEqual(d.bookmarks, ['x'])
  assert.deepEqual([Object.keys(d.academy.lessons), d.academy.shadow], [['b'], []])
})

test('the fastest run of a library text is kept for the second caret, and goes with its session', () => {
  replaceData({ sessions: [] })
  const book = { ...run(), book: { id: 'b', start: 0, end: 23, total: 23 } }
  const at = () => getData().ghosts['b:0-23']
  recordSession(book, typed(book.text, 100))
  const first = at()
  recordSession(book, typed(book.text, 200)) // slower
  assert.equal(at(), first)
  recordSession(book, typed(book.text, 50))
  assert.ok(at().wpm > first.wpm && at().pace.length === 4)
  deleteSession(getData().sessions.at(-1)!)
  assert.equal(at(), undefined)
  recordSession(run(), typed(book.text, 100))
  assert.deepEqual(getData().ghosts, {})
})

test('a timed run that went on past its passage is not kept as a race on that passage', () => {
  replaceData({ sessions: [] })
  recordSession({ ...run(), book: { id: 'b', start: 0, end: 23, total: 500 } }, typed(`${run().text} and then more text`, 100))
  assert.deepEqual(getData().ghosts, {})
})

test('a drill reports the weak keys it went better on', () => {
  replaceData({ sessions: [], profiles: { en: { chars: { e: [50, 10], a: [50, 0] }, bigrams: {}, cats: {}, words: {}, sessions: 1 } } as never })
  assert.deepEqual(recordSession({ ...run(), mode: 'drill' as never }, typed('eee aaa eee aaa', 100))!.fixed, [{ key: 'e', before: 80, after: 100 }])
})
