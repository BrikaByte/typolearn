import { test } from 'node:test'
import assert from 'node:assert/strict'
import { burst, consistency, createSession, finish, input, pause, resume, wordSpeeds, wpmSeries, type Session } from './session.ts'

/** A session with one keystroke every `gap` ms, starting at t=0. */
const steady = (chars: number, gap: number): Session => ({
  target: [...'x'.repeat(chars)], typed: [...'x'.repeat(chars)], startedAt: 0, pausedAt: null, pausedMs: 0,
  endedAt: chars * gap, log: Array.from({ length: chars }, (_, i) => ({ t: i * gap, i, ok: true, typed: 'x' })),
})

test('burst is the best raw wpm over one second', () => {
  assert.equal(burst(steady(10, 50)), 120) // 10 chars within 500 ms
  assert.equal(burst(steady(20, 100)), 120) // 10 chars in any second
  assert.equal(burst(steady(0, 100)), 0)
})

test('consistency is 100 for an even pace and lower for a bursty one', () => {
  assert.equal(Math.round(consistency(steady(20, 100))), 100)
  const uneven: Session = {
    ...steady(10, 100),
    log: [0, 100, 200, 300, 400, 500, 600, 700, 1000, 1050].map((t, i) => ({ t, i, ok: true, typed: 'x' })),
    endedAt: 1100,
  }
  assert.ok(consistency(uneven) < 60)
})

test('word speeds run from a word’s first key to its last and flag mistakes', () => {
  const s: Session = {
    target: [...'ab cd'], typed: [...'ab cd'], startedAt: 0, pausedAt: null, pausedMs: 0, endedAt: 400,
    log: [
      { t: 0, i: 0, ok: true, typed: 'a' },
      { t: 100, i: 1, ok: true, typed: 'b' },
      { t: 200, i: 2, ok: true, typed: ' ' },
      { t: 300, i: 3, ok: false, typed: 'x' },
      { t: 400, i: 4, ok: true, typed: 'd' },
    ],
  }
  assert.deepEqual(wordSpeeds(s).map((w) => [w.text, w.wpm, w.wrong, w.done]), [['ab', 240, false, true], ['cd', 240, true, true]])
})

test('a one-key word has no span, and a word left unfinished is marked', () => {
  const s: Session = {
    target: [...'a bc'], typed: [...'a b'], startedAt: 0, pausedAt: null, pausedMs: 0, endedAt: 300,
    log: [
      { t: 0, i: 0, ok: true, typed: 'a' },
      { t: 100, i: 1, ok: true, typed: ' ' },
      { t: 300, i: 2, ok: true, typed: 'b' },
    ],
  }
  const [a, bc] = wordSpeeds(s)
  assert.equal(a.wpm, Infinity)
  assert.deepEqual([bc.wpm, bc.wrong, bc.done], [Infinity, false, false])
})

test('a pause changes none of the speed figures', () => {
  const target = [...'the cat sat on the mat today']
  const play = (pauseMs: number) => {
    let s = createSession(target)
    let now = 1000
    for (let i = 1; i <= target.length; i++) {
      now += i % 3 ? 90 : 160
      if (i === 13 && pauseMs) { s = pause(s, now - 50); now += pauseMs; s = resume(s, now - 50) }
      s = input(s, target.slice(0, i), now)
    }
    return finish(s, now)
  }
  const [plain, paused] = [play(0), play(10_000)]
  for (const f of [consistency, burst, wpmSeries, wordSpeeds]) assert.deepEqual(f(paused), f(plain), f.name)
})
