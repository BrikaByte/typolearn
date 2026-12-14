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

const { replaceData, getData, getSaveError, update, MAX_CUSTOM_TEXT } = await import('./store.ts')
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
