import { test } from 'node:test'
import assert from 'node:assert/strict'
import { highlight } from './highlight.ts'

test('python // is floor division, # is a comment; tokens align per character', () => {
  const code = 'def f(x):  # hi\n    return x // 2'
  const t = highlight(code, 'python')
  assert.equal(t.length, code.length)
  assert.equal(t[0], 'k') // def
  assert.equal(t[4], 'f') // f(
  assert.equal(t[code.indexOf('#')], 'c')
  assert.equal(t[code.indexOf('//')], '')
  assert.equal(t[code.length - 1], 'n')
})

test('C-family comments and strings', () => {
  const code = 'int x = 1; // note\nchar *s = "a;b";'
  const t = highlight(code, 'c')
  assert.equal(t[code.indexOf('//')], 'c')
  assert.equal(t[code.indexOf('a;b')], 's')
  assert.equal(t[0], 'k')
})

test('bash: # starts a comment only at a word start', () => {
  const code = 'echo "${#name}" $# # count\ncurl https://x.io'
  const t = highlight(code, 'bash')
  assert.equal(t[code.indexOf('{#') + 1], 's')
  assert.notEqual(t[code.indexOf('$#') + 1], 'c')
  assert.equal(t[code.indexOf('# count')], 'c')
  assert.notEqual(t[code.indexOf('//')], 'c')
  assert.equal(t[0], 'k') // echo
})
