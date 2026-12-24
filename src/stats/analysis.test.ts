import { test } from 'node:test'
import assert from 'node:assert/strict'
import { graphemes, prepareText } from '../engine/text.ts'
import { createSession, input } from '../engine/session.ts'
import { buildDrill, categories, mergeProfile, recommendLevel, sessionProfile, topWords, weakest } from './analysis.ts'
import { streak } from './goals.ts'
import type { SessionRecord } from './store.ts'

function run(target: string, typed: string) {
  let s = createSession(graphemes(target))
  const g = graphemes(typed)
  for (let i = 1; i <= g.length; i++) s = input(s, g.slice(0, i), i)
  return s
}

test('profile finds the mistyped character, bigram and word', () => {
  const s = run('the cat sat on the mat', 'the cqt sat on the mat')
  const p = sessionProfile(s.target, s.log)
  assert.equal(weakest(p.chars)[0].key, 'a')
  assert.ok(weakest(p.bigrams).some((w) => w.key === 'ca'))
  assert.deepEqual(topWords(p), ['cat'])
})

test('code categories: indentation, brackets, semicolons, keywords', () => {
  const t = graphemes(prepareText('if (x) {\n    return y;\n}', true))
  const kw = new Set(['if', 'return'])
  assert.ok(categories(t, 0, kw).includes('keywords'))
  assert.ok(categories(t, 3, kw).includes('brackets'))
  assert.ok(categories(t, 10, kw).includes('indentation'))
  assert.ok(!categories(t, 2, kw).includes('indentation')) // space between tokens
  assert.ok(categories(t, t.indexOf(';'), kw).includes('semicolons'))
})

test('Arabic and French categories', () => {
  assert.ok(categories(graphemes('élan'), 0).includes('accents'))
  assert.ok(categories(graphemes('سلام؟'), 4).includes('punctuation'))
  assert.ok(categories(graphemes('Paris'), 0).includes('capitals'))
})

test('merge decays old errors so improvement shows', () => {
  const bad = sessionProfile(...(() => { const s = run('aaaa', 'abab'); return [s.target, s.log] as const })())
  const good = sessionProfile(...(() => { const s = run('aaaa', 'aaaa'); return [s.target, s.log] as const })())
  let p = mergeProfile(undefined, bad)
  const before = weakest(p.chars)[0].rate
  for (let i = 0; i < 5; i++) p = mergeProfile(p, good)
  assert.ok(weakest(p.chars)[0].rate < before / 2)
})

test('drill prefers words containing weak characters', () => {
  const s = run('zebra zebra', 'xebra xebra')
  const p = sessionProfile(s.target, s.log)
  const drill = buildDrill(p, ['apple', 'banana', 'zoo', 'pizza', 'cherry', 'lemon'], 2, ' ', () => 0.5)
  for (const w of drill.split(' ')) assert.ok(w.includes('z'), drill)
})

test('recommendLevel steps up on fast accurate sessions and down on poor accuracy', () => {
  const fast = Array(5).fill({ wpm: 60, acc: 98, difficulty: 'intermediate' })
  assert.equal(recommendLevel(fast, false), 'advanced')
  const sloppy = Array(5).fill({ wpm: 60, acc: 80, difficulty: 'intermediate' })
  assert.equal(recommendLevel(sloppy, false), 'beginner')
})

test('streak counts consecutive days meeting the goal', () => {
  const now = new Date(2026, 5, 10, 12).getTime()
  const day = (d: number, min: number) => ({ at: now - d * 86400000, ms: min * 60000 }) as SessionRecord
  assert.equal(streak([day(0, 10), day(1, 12), day(2, 10), day(4, 30)], 10, now), 3)
  assert.equal(streak([day(1, 12), day(2, 10)], 10, now), 2) // today not met yet doesn't break it
  assert.equal(streak([day(1, 5)], 10, now), 0)
  assert.equal(streak([day(0, 5), day(1, 1)], 0, now), 2) // a goal of 0 must not loop forever
})
