import { test } from 'node:test'
import assert from 'node:assert/strict'
import { bestRows, pbHistory } from './pb.ts'
import type { SessionRecord } from './store.ts'

const rec = (at: number, wpm: number, lang = 'en', mode: SessionRecord['mode'] = 'book', complete = true): SessionRecord => ({
  at, mode, lang, wpm, raw: wpm, acc: 98, chars: 100, words: 20, ms: 60000, complete,
})

test('pb history only keeps improvements, per mode and language', () => {
  const rows = pbHistory([rec(3, 70), rec(1, 50), rec(2, 60), rec(4, 65), rec(5, 90, 'fr'), rec(6, 80, 'en', 'code')])
  assert.deepEqual(rows.map((r) => [r.at, Math.round(r.wpm)]), [[1, 50], [2, 60], [3, 70], [5, 90], [6, 80]])
  assert.equal(rows[0].prev, 0)
  assert.equal(rows[1].prev, 50)
})

test('best rows give the current best and count later improvements', () => {
  const rows = bestRows([rec(1, 50), rec(2, 60), rec(3, 55), rec(4, 70), rec(5, 40, 'en', 'words')])
  const book = rows.find((r) => r.mode === 'book')!
  assert.equal(Math.round(book.wpm), 70)
  assert.equal(book.improvements, 2)
  assert.equal(rows.find((r) => r.mode === 'words')!.improvements, 0)
})

test('a timed run that used its full time can be a personal best; an abandoned one cannot', () => {
  const timed = { ...rec(2, 80, 'en', 'words', false), timed: true as const }
  assert.deepEqual(pbHistory([rec(1, 50, 'en', 'words'), timed, rec(3, 90, 'en', 'words', false)]).map((r) => r.at), [1, 2])
})
