import assert from 'node:assert/strict'
import { test } from 'node:test'
import { BOOKS } from './books.ts'
import { ALGORITHMS, PATHS } from './code.ts'
import { SHELL, SHELL_TOPICS } from './linux.ts'
import { PROMPTS, PROMPT_TOPICS } from './prompts.ts'
import { LANGUAGES } from './types.ts'

// Progress is stored by id, so two entries sharing one would share their history.
test('every id is unique', () => {
  for (const list of [BOOKS, ALGORITHMS, [...PROMPTS, ...SHELL]]) {
    const ids = list.map((x) => x.id)
    assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), [])
  }
})

test('books: known language, answerable questions, vocabulary taken from the text', () => {
  const plain = (s: string) => s.replace(/[ً-ْٰ]/g, '').toLowerCase()
  for (const b of BOOKS) {
    assert.ok(b.lang in LANGUAGES, b.id)
    for (const q of b.questions) assert.ok(q.options[q.answer] && new Set(q.options).size === q.options.length, `${b.id}: ${q.q}`)
    for (const v of b.vocab) assert.ok(plain(b.text).includes(plain(v.word)), `${b.id}: ${v.word}`)
  }
})

test('code, prompts and shell can be typed on a plain keyboard, in known topics', () => {
  const texts = [...ALGORITHMS.flatMap((a) => Object.entries(a.code).map(([l, text]) => ({ id: `${a.id}:${l}`, text }))), ...PROMPTS, ...SHELL]
  assert.deepEqual(texts.filter((x) => /[^\t\n\x20-\x7e]/.test(x.text)).map((x) => x.id), [])
  assert.deepEqual([...PROMPTS.filter((p) => !PROMPT_TOPICS.includes(p.topic)), ...SHELL.filter((s) => !SHELL_TOPICS.includes(s.topic))], [])
})

test('learning paths only list algorithms that exist', () => {
  const ids = new Set(ALGORITHMS.map((a) => a.id))
  assert.deepEqual(PATHS.flatMap((p) => p.steps).filter((s) => !ids.has(s)), [])
})
