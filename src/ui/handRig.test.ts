import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BONES, bend, digit, fitReach, reach, type Pt } from './handRig.ts'

test('bend makes the finger span exactly the asked distance', () => {
  for (const { L } of Object.values(BONES)) {
    for (const d of [80, 100, reach(L) - 1]) {
      const cs = bend(L, d)
      assert.ok(Math.abs(L.reduce((n, l, i) => n + l * cs[i], 0) - d) < 0.5, `${L} at ${d}`)
    }
  }
})

test('fitReach moves the knuckle just close enough, and not at all when in reach', () => {
  const K: Pt = [0, 200], T: Pt = [30, 0], max = reach(BONES.m.L) * 0.95
  const [ex, ey] = fitReach(K, T, max)
  assert.ok(Math.abs(Math.hypot(T[0] - K[0] - ex, T[1] - K[1] - ey) - max) < 1e-6)
  assert.deepEqual(fitReach(K, [0, 120], max), [0, 0])
})

test('a finger outline ends at its fingertip and stays attached to its knuckle', () => {
  const K: Pt = [100, 200], T: Pt = [110, 95]
  const { outline, nail, joints } = digit(K, T, BONES.i.w, BONES.i.L)
  assert.match(outline, /^M[\d. -]+C/)
  assert.match(nail, /Z$/)
  const nums = outline.match(/-?\d+\.\d/g)!.map(Number)
  const ys = nums.filter((_, i) => i % 2 === 1)
  assert.ok(Math.abs(Math.min(...ys) - T[1]) < 1.5, 'tip reaches the key')
  assert.ok(Math.max(...ys) > K[1], 'base runs under the palm')
  assert.equal(joints.split('M').length - 1, 2, 'a line at each of the two finger joints')
})
