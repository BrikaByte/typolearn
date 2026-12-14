import { test } from 'node:test'
import assert from 'node:assert/strict'
import { niceTicks, smoothPath } from './chartMath.ts'

test('niceTicks covers the range with round steps', () => {
  assert.deepEqual(niceTicks(0, 87), [0, 25, 50, 75, 100])
  const t = niceTicks(83, 100)
  assert.ok(t[0] <= 83 && t[t.length - 1] >= 100 && t.length <= 6)
})

test('smoothPath never overshoots: control points stay within neighbouring values', () => {
  const pts: [number, number][] = [[0, 50], [10, 50], [20, 10], [30, 10], [40, 60]]
  const ys = [...smoothPath(pts).matchAll(/-?\d+\.\d/g)].map((m) => +m[0]).filter((_, i) => i % 2 === 1)
  assert.ok(Math.min(...ys) >= 10 && Math.max(...ys) <= 60, `ys out of range: ${ys}`)
  assert.equal(smoothPath([[0, 1], [5, 2]]), 'M0.0,1.0L5.0,2.0')
})
