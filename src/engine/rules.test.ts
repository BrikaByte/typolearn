import { test } from 'node:test'
import assert from 'node:assert/strict'
import { applyRules, lockEnd } from './rules.ts'

const target = [...'hello world']

test('stop on letter blocks a wrong key and keeps the correct prefix', () => {
  assert.deepEqual(applyRules([...'he'], [...'hel'], target, 'letter', 'off'), { typed: [...'hel'], blocked: false })
  const r = applyRules([...'hel'], [...'helx'], target, 'letter', 'off')
  assert.deepEqual(r.typed, [...'hel'])
  assert.equal(r.blocked, true)
})

test('stop on word allows wrong letters but refuses the space until the word is right', () => {
  const r = applyRules([...'helx'], [...'helx '], target, 'word', 'off')
  assert.deepEqual(r.typed, [...'helx'])
  assert.equal(r.blocked, true)
  assert.equal(applyRules([...'hello'], [...'hello '], target, 'word', 'off').blocked, false)
})

test('confidence max refuses every backspace', () => {
  const r = applyRules([...'he'], [...'h'], target, 'off', 'max')
  assert.deepEqual(r.typed, [...'he'])
  assert.equal(r.blocked, true)
})

test('confidence on stays in the current word but can fix a wrong one', () => {
  assert.equal(applyRules([...'hel'], [...'he'], target, 'off', 'on').blocked, false)
  const r = applyRules([...'hello '], [...'hello'], target, 'off', 'on')
  assert.deepEqual(r.typed, [...'hello '])
  assert.equal(r.blocked, true)
  const fix = applyRules([...'helx '], [...'helx'], target, 'off', 'on')
  assert.deepEqual(fix.typed, [...'helx'])
  assert.equal(fix.blocked, false)
})

test('right words are locked, wrong ones and whatever led to them are not', () => {
  const lock = (typed: string, text = 'one two six ten') => lockEnd([...typed], [...text])
  assert.equal(lock('one two s'), 8)
  assert.equal(lock('one two '), 8)
  assert.equal(lock('one twx '), 4) // back into the wrong word, never into 'one'
  assert.equal(lock('onx twx s'), 0)
  assert.equal(lock('onx two s'), 8) // a right word after a mistake is still locked
  assert.equal(lock('one t'), 4)
  assert.equal(lock('on '), 0) // the space came too early
  assert.equal(lock('if x:\n    ', 'if x:\n    y'), 10)
  assert.equal(lock('if y:\n    ', 'if x:\n    y'), 3) // auto-indent does not hide the mistake above it
})
