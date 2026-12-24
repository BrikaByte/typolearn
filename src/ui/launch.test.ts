import { test } from 'node:test'
import assert from 'node:assert/strict'
import { wordsRun, type Run } from '../content/runs.ts'
import { setSettings, update } from '../stats/store.ts'
import { playRandom, quickRun, textLang } from './launch.ts'

test('texts the app picks follow the chosen language, not the one practised most', () => {
  const s = { at: 1, mode: 'book' as const, lang: 'fr', wpm: 40, raw: 40, acc: 95, chars: 100, words: 20, ms: 1000, complete: true }
  update({ sessions: [s, { ...s, at: 2 }, { ...s, at: 3 }] })
  for (const uiLang of ['en', 'es', 'ar']) {
    setSettings({ uiLang })
    assert.equal(textLang(), uiLang)
    assert.equal(quickRun('book')!.lang, uiLang)
    assert.equal(quickRun('words')!.lang, uiLang)
  }
  assert.equal(quickRun('book', undefined, 'fr')!.lang, 'fr') // a filter still wins
})

test('random plays every item once before repeating, never the same one twice in a row', () => {
  const items = ['a', 'b', 'c', 'd'], seen: string[] = []
  let next: (() => Run | null) | undefined
  playRandom((run, n) => { seen.push(run.text); next = n }, items, (x) => wordsRun(x, 'en', 'beginner', ''))
  for (let i = 1; i < 400; i++) seen.push(next!()!.text)
  for (let i = 0; i < 400; i += 4) assert.deepEqual(seen.slice(i, i + 4).sort(), items)
  assert.ok(seen.every((x, i) => x !== seen[i - 1]))
  const presses: string[] = []
  for (let i = 0; i < 200; i++) playRandom((run) => presses.push(run.text), items, (x) => wordsRun(x, 'en', 'beginner', ''))
  assert.ok(presses.every((x, i) => x !== presses[i - 1]))
})
