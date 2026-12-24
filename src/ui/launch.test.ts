import { test } from 'node:test'
import assert from 'node:assert/strict'
import { setSettings, update } from '../stats/store.ts'
import { quickRun, textLang } from './launch.ts'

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
