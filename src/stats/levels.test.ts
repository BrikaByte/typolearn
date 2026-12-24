import { test } from 'node:test'
import assert from 'node:assert/strict'
import { adapt, initialLevel, withLevel, WINDOW } from './levels.ts'
import { dailyChallenges, dailyStreak } from '../content/daily.ts'
import { LAYOUTS, keyIndex } from '../content/keyboards.ts'

const runs = (n: number, wpm: number, acc: number, difficulty = 'beginner' as const, from = 1) =>
  Array.from({ length: n }, (_, i) => ({ at: from + i, wpm, acc, difficulty }))

test('adaptive level waits for a full window, then steps up one level', () => {
  const s = initialLevel()
  assert.equal(adapt(s, 'book', runs(WINDOW - 1, 80, 99)), null)
  assert.equal(adapt(s, 'book', runs(WINDOW, 80, 99)), 'intermediate')
  assert.equal(adapt(s, 'book', runs(WINDOW, 80, 90)), null) // fast but sloppy: stay
})

test('adaptive level ignores sessions before a change and at other levels', () => {
  const s = withLevel(undefined, 'intermediate', false, 100)
  assert.equal(adapt(s, 'code', runs(10, 10, 70, 'intermediate' as never, 1)), null) // all before changedAt
  assert.equal(adapt(s, 'code', runs(10, 90, 99, 'beginner' as never, 200)), null) // easier picks don't count
  assert.equal(adapt(s, 'code', runs(WINDOW, 30, 80, 'intermediate' as never, 200)), 'beginner')
})

test('arrowing through the levels is one change, and automatic changes always count', () => {
  const auto = withLevel(undefined, 'intermediate', true, 100)
  const picked = withLevel(withLevel(auto, 'advanced', false, 200), 'expert', false, 300)
  assert.deepEqual([picked.level, picked.history.map((h) => h.level)], ['expert', ['intermediate', 'expert']])
  assert.equal(withLevel(picked, 'beginner', false, 100_000).history.length, 3)
})

test('daily challenges are deterministic per date and differ between days', () => {
  const a = dailyChallenges('2026-12-13', 'en'), b = dailyChallenges('2026-12-13', 'en'), c = dailyChallenges('2026-12-14', 'en')
  assert.deepEqual(a.map((x) => x.run.text), b.map((x) => x.run.text))
  assert.notDeepEqual(a.map((x) => x.run.text), c.map((x) => x.run.text))
  assert.deepEqual(a.map((x) => x.slot), ['book', 'code', 'prompt', 'linux'])
  assert.ok(a.every((x) => x.limit >= 30 && x.limit % 15 === 0 && x.run.daily?.date === '2026-12-13'))
})

test('daily streak counts back from today, or from yesterday if today is open', () => {
  const done = { '2026-12-11': { book: 1 }, '2026-12-12': { code: 1 } }
  assert.equal(dailyStreak(done, '2026-12-13'), 2)
  assert.equal(dailyStreak({ ...done, '2026-12-13': { linux: 1 } }, '2026-12-13'), 3)
  assert.equal(dailyStreak(done, '2026-12-15'), 0)
})

test('keyboard layouts map shifted, capital and typographic characters to their key', () => {
  const q = keyIndex(LAYOUTS.qwerty)
  assert.equal(q('{'), q('['))
  assert.equal(q('A'), q('a'))
  assert.equal(q('’'), q("'"))
  assert.equal(q('\n'), 'enter')
  const a = keyIndex(LAYOUTS.azerty)
  assert.equal(a('1'), a('&'))
  assert.ok(keyIndex(LAYOUTS.arabic)('ش'))
})
