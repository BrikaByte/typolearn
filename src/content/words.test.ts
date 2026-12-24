import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomWords, wordPool, wordStream } from './pools.ts'
import { adapt, initialLevel, WINDOW } from '../stats/levels.ts'

const seeded = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32 }

test('random words: exact count, no immediate repeats, all from the pool', () => {
  const pool = new Set(wordPool('en'))
  assert.ok(pool.size >= 20)
  const ws = randomWords('en', 25, {}, seeded(7)).split(' ')
  assert.equal(ws.length, 25)
  assert.ok(ws.every((w) => pool.has(w)))
  assert.ok(ws.every((w, i) => i === 0 || w !== ws[i - 1]), 'no consecutive duplicates')
})

test('word bands by level, with fallback for tiny pools', () => {
  assert.ok(wordPool('en', 'beginner').every((w) => [...w].length <= 4))
  assert.ok(wordPool('en', 'expert').length >= 20)
  assert.equal(wordPool('xx').length, 0)
  assert.equal(randomWords('xx', 5, {}, seeded(1)), '')
})

test('punctuation stream: capitalised start, terminated end, continues across chunks', () => {
  const next = wordStream('en', { punctuation: true }, seeded(3), 'beginner')
  const text = `${next(10)} ${next(10)}`
  assert.equal(text.split(' ').length, 20)
  assert.match(text[0], /\p{Lu}/u)
  assert.ok(/[.!?]$/.test(text.split(' ')[9]), 'first chunk ends a sentence')
  assert.match(text.split(' ')[10][0], /\p{Lu}/u)
})

test('numbers option mixes in digit tokens', () => {
  const ws = randomWords('en', 200, { numbers: true }, seeded(42)).split(' ')
  assert.ok(ws.some((w) => /^\d/.test(w)))
})

test('words adapt as a level category', () => {
  const runs = Array.from({ length: WINDOW }, (_, i) => ({ at: i + 1, wpm: 90, acc: 99, difficulty: 'beginner' as const }))
  assert.equal(adapt(initialLevel(), 'words', runs), 'intermediate')
})

test('random words leave out words that only belong in a passage', () => {
  assert.ok(!wordPool('en').includes('sex'))
})
