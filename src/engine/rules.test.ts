import { test } from 'node:test'
import assert from 'node:assert/strict'
import { applyRules } from './rules.ts'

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
