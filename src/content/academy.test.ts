import { test } from 'node:test'
import assert from 'node:assert/strict'
import { HOME_IDS, keyFor, LAYOUTS } from './keyboards.ts'
import { academyLang, LESSON_IDS, lessonsFor, shadowSequence } from './academy.ts'
import { adaptAssist, fingerCounts, mastery, stars } from '../stats/academy.ts'

const seeded = (s = 1) => () => ((s = (s * 16807) % 2147483647) / 2147483647)

test('finger map follows physical columns on every layout', () => {
  const f = (layout: string, ch: string) => keyFor(LAYOUTS[layout])(ch)?.key.finger
  assert.equal(f('qwerty', 'f'), 'li')
  assert.equal(f('qwerty', 'a'), 'lp')
  assert.equal(f('qwerty', ';'), 'rp')
  assert.equal(f('qwerty', '6'), 'ri')
  assert.equal(f('qwerty', 'b'), 'li')
  assert.equal(f('qwerty', ' '), 'th')
  assert.equal(f('azerty', 'a'), 'lp') // top-left on AZERTY
  assert.equal(f('azerty', 'q'), 'lp')
  assert.equal(f('azerty', 'm'), 'rp')
  assert.equal(f('azerty', 'w'), 'lp') // ISO extra key shifts the bottom row
  assert.equal(f('azerty', 'x'), 'lr')
  assert.equal(f('qwertz', 'y'), 'lp')
  assert.equal(f('qwertz', 'z'), 'ri') // where QWERTY has y
  assert.equal(f('arabic', 'ب'), 'li')
  assert.equal(f('arabic', 'ت'), 'ri')
  assert.equal(f('qwerty', 'F'), 'li')
  assert.equal(keyFor(LAYOUTS.qwerty)('F')?.shift, true)
  assert.equal(keyFor(LAYOUTS.qwerty)('f')?.shift, false)
  for (const l of Object.values(LAYOUTS)) for (const id of Object.values(HOME_IDS)) assert.ok(l.rows.flat().some((k) => k.id === id), `${l.id} ${id}`)
})

test('every layout gets the same lessons, all typeable on that layout', () => {
  for (const layout of Object.values(LAYOUTS)) {
    const ls = lessonsFor(layout)
    assert.deepEqual(ls.map((l) => l.id), LESSON_IDS)
    const find = keyFor(layout)
    for (const l of ls) {
      const text = l.text(seeded(7))
      assert.ok(text.length >= 20, `${layout.id} ${l.id} too short`)
      if (l.stage <= 5 && l.id !== "s5-sentences") for (const ch of text) assert.ok(find(ch), `${layout.id} ${l.id}: "${ch}" not on the layout`)
    }
  }
})

test('home-row words only use home-row letters', () => {
  const l = lessonsFor(LAYOUTS.qwerty).find((x) => x.id === 's4-home')!
  assert.match(l.text(seeded(3)), /^[asdfghjkl ]+$/)
})

test('stars, auto assistance and mastery', () => {
  const goal = { acc: 92, wpm: 10 }
  assert.equal(stars({ wpm: 20, accuracy: 90 }, goal, true), 0)
  assert.equal(stars({ wpm: 12, accuracy: 93 }, goal, true), 1)
  assert.equal(stars({ wpm: 20, accuracy: 98 }, goal, true), 3)
  assert.equal(stars({ wpm: 20, accuracy: 98 }, goal, false), 0)
  assert.equal(adaptAssist('full', [97, 98, 99, 96]), null) // needs 5 sessions
  assert.equal(adaptAssist('full', [97, 98, 99, 96, 97]), 'partial')
  assert.equal(adaptAssist('partial', [80, 85, 90, 82, 86]), 'full')
  assert.equal(adaptAssist('blind', [99, 99, 99, 99, 99]), null)
  assert.deepEqual(fingerCounts({ f: [10, 1], j: [5, 0], r: [2, 2] }, 'qwerty'), { li: [12, 3], ri: [5, 0] })
  const m = mastery({ blind: { li: [600, 0], lp: [600, 300] }, full: { ri: [100, 0] } })
  assert.equal(m.li, 100)
  assert.equal(m.lp, 0)
  assert.ok(m.ri > 0 && m.ri < 20) // clean but assisted and little practice
})

test('shadow sequences grow with the streak and stay on the layout', () => {
  for (const layout of Object.values(LAYOUTS)) {
    const find = keyFor(layout)
    for (const level of [1, 2, 3]) {
      const a = shadowSequence(layout, level, 0, seeded(level)), b = shadowSequence(layout, level, 4, seeded(level))
      assert.ok(b.length > a.length, `${layout.id} ${level}`)
      for (const ch of b) assert.ok(find(ch), `${layout.id} level ${level}: "${ch}"`)
    }
    assert.ok(shadowSequence(layout, 4, 0, seeded(2)).length >= 10)
  }
})

test('lessons are in the chosen language, whatever Latin keyboard is used', () => {
  assert.equal(academyLang('azerty', 'en'), 'en')
  assert.equal(academyLang('qwerty', 'es'), 'es')
  assert.equal(academyLang('arabic', 'ar'), 'ar')
  assert.equal(academyLang('arabic', 'fr'), 'ar') // Arabic keys cannot type French, nor QWERTY Arabic
  assert.equal(academyLang('qwerty', 'ar'), 'en')
})
