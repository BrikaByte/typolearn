import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chunk, direction, extendGraphemes, graphemes, lineToKeep, matches, prepareText } from './text.ts'
import { createSession, finish, input, pace, paceAt, pause, stats } from './session.ts'

const typeAll = (target: string, typed: string, step = 100) => {
  let s = createSession(graphemes(target))
  const g = graphemes(typed)
  for (let i = 1; i <= g.length; i++) s = input(s, g.slice(0, i), i * step)
  return s
}

test('graphemes keep combining marks, emoji and Arabic clusters whole', () => {
  assert.deepEqual(graphemes('e\u0301t\u00e9'), ['é', 't', 'é']) // NFD and NFC compare equal
  assert.deepEqual(graphemes('👍🏽a'), ['👍🏽', 'a'])
  assert.deepEqual(graphemes('لا'), ['ل', 'ا'])
  assert.equal(graphemes('بِسْمِ').length, 3)
})

test('extendGraphemes agrees with full segmentation on appends, and bails out otherwise', () => {
  const cases: [string, string][] = [
    ['hello', 'hello world'],
    ['a👍', 'a👍🏽!'], // skin-tone modifier merges across the seam
    ['👨', '👨‍👩‍👧'], // ZWJ sequence merges across the seam
    ['🇫', '🇫🇷'], // regional-indicator pair merges across the seam
    ['café', 'cafés'], // already composed
  ]
  for (const [prevRaw, raw] of cases) assert.deepEqual(extendGraphemes(graphemes(prevRaw), raw), graphemes(raw), raw)
  // edits, backspace and dead-key composition are left to full segmentation
  assert.equal(extendGraphemes(graphemes('hello'), 'hallo'), null)
  assert.equal(extendGraphemes(graphemes('hello'), 'hell'), null)
  assert.equal(extendGraphemes(graphemes('e'), 'e\u0301'), null)
  assert.equal(extendGraphemes([], 'abc'), null)
  // every split point of tricky strings: a non-null result must match full segmentation
  for (const s of ['Famille 👨‍👩‍👧‍👦 🇫🇷 café', 'e\u0301e\u0302 👩🏽‍💻 x\u0301y', 'لا بِسْمِ ١٢٣']) {
    const all = graphemes(s)
    for (let k = 1; k < all.length; k++) {
      const got = extendGraphemes(all.slice(0, k), s)
      if (got !== null) assert.deepEqual(got, all)
    }
  }
})

test('prose prep strips Arabic diacritics and collapses whitespace; code keeps layout', () => {
  assert.equal(prepareText('بِسْمِ  اللَّهِ\n', false), 'بسم الله')
  assert.equal(prepareText('Wait…  what?', false), 'Wait... what?')
  const code = 'def f(x):\n\tif x:   \n        return 1\n\n'
  assert.equal(prepareText(code, true), 'def f(x):\n\tif x:\n        return 1')
})

test('typographic and Arabic punctuation accept plain keyboard equivalents', () => {
  assert.ok(matches('’', "'"))
  assert.ok(matches('«', '"'))
  assert.ok(matches('؟', '?'))
  assert.ok(matches('?', '؟'))
  assert.ok(matches('\u00a0', ' '))
  assert.ok(matches('٣', '3'))
  assert.ok(!matches('é', 'e'))
  assert.ok(!matches('أ', 'ا'))
})

test('direction comes from the first letter', () => {
  assert.equal(direction('«مرحبا» hello'), 'rtl')
  assert.equal(direction('123 Hello مرحبا'), 'ltr')
  assert.equal(direction('שלום'), 'rtl')
})

test('perfect English run: 100% accuracy and correct wpm', () => {
  const s = typeAll('hello world', 'hello world', 100) // 11 chars over 1.0s after first
  assert.equal(s.endedAt, 1100)
  const st = stats(s, 2000)
  assert.equal(st.accuracy, 100)
  assert.equal(st.correct, 11)
  assert.equal(Math.round(st.wpm), Math.round(11 / 5 / (1000 / 60000)))
})

test('mistakes count even after correction; backspace re-types', () => {
  let s = createSession(graphemes('café'))
  s = input(s, graphemes('cafe'), 100) // a wrong last char does not end the run
  assert.equal(s.endedAt, null)
  s = createSession(graphemes('café'))
  s = input(s, graphemes('caf'), 100)
  s = input(s, graphemes('cafx'), 200)
  s = input(s, graphemes('caf'), 300) // backspace
  s = input(s, graphemes('café'), 400)
  const st = stats(s, 400)
  assert.equal(st.incorrect, 0)
  assert.equal(st.mistakes, 1)
  assert.equal(st.keystrokes, 5)
  assert.equal(st.accuracy, 80)
})

test('French accents via dead keys (decomposed input) compare equal', () => {
  const s = typeAll('Où êtes-vous ?', 'Ou\u0300 e\u0302tes-vous ?')
  assert.equal(stats(s, 9999).incorrect, 0)
})

test('Arabic: diacritics-free typing matches a vocalised source and keeps logical order', () => {
  const target = prepareText('قُمْ لِلمُعَلِّمِ وَفِّهِ التَبجيلا', false)
  const s = typeAll(target, 'قم للمعلم وفه التبجيلا')
  const st = stats(s, 99999)
  assert.equal(st.incorrect, 0)
  assert.equal(st.progress, 1)
  const wrong = typeAll('سلام', 'سلاب')
  assert.deepEqual(wrong.log.map((k) => k.ok), [true, true, true, false])
})

test('code: tabs, indentation and brackets compared exactly', () => {
  const target = prepareText('if (x) {\n\treturn [a];\n}', true)
  assert.equal(stats(typeAll(target, 'if (x) {\n\treturn [a];\n}'), 1e6).accuracy, 100)
  assert.equal(stats(typeAll(target, 'if (x) {\n    return [a];\n}'), 1e6).incorrect > 0, true)
})

test('multi-grapheme paste and input past the end are clipped', () => {
  let s = createSession(graphemes('abc'))
  s = input(s, graphemes('abcdef'), 10)
  assert.equal(s.typed.length, 3)
  assert.equal(s.log.length, 3)
})

test('pause excludes paused time from elapsed', () => {
  let s = createSession(graphemes('abcd'))
  s = input(s, ['a'], 0)
  s = pause(s, 1000)
  s = input(s, ['a', 'b'], 11000) // typing resumes
  s = finish(s, 12000)
  assert.equal(stats(s, 0).elapsedMs, 2000)
})

test('chunk splits at sentences and never leaves a tiny tail', () => {
  const t = 'One two. Three four five. Six. Seven eight nine ten eleven.'
  const [a, b] = chunk(t, 0, 10)
  assert.equal(t.slice(a, b), 'One two. Three four five. ')
  assert.deepEqual(chunk(t, b, 1000), [b, t.length])
  assert.deepEqual(chunk(t, t.length, 10).slice(0, 1), [0]) // wraps to start
  const ar = 'هذا نص. وهذا نص آخر؟ نعم.'
  assert.equal(ar.slice(...chunk(ar, 0, 5)), 'هذا نص. ')
})

test('a run replays at its own pace, with corrections and without pauses', () => {
  let s = typeAll('hello world', 'hello w') // one key every 100 ms, the first at 0
  s = input(s, graphemes('hel'), 800)
  s = pause(s, 800)
  s = input(s, graphemes('hello worl'), 60_000)
  assert.deepEqual(pace(s), [400, 700]) // the retyped "lo" does not count again
  assert.deepEqual([0, 200, 400, 550, 700, 9000].map((ms) => paceAt(pace(s), ms)), [0, 2, 5, 7, 10, 10])
})

test('lineToKeep picks a whole sentence, and nothing when none fits', () => {
  assert.equal(lineToKeep('Yes. It was a bright cold day in April, and the clocks were striking. He ran and', 'en'), 'It was a bright cold day in April, and the clocks were striking.')
  assert.equal(lineToKeep('Yes. No.', 'en'), undefined)
  assert.equal(lineToKeep('"My dear Mr. Bennet," said his lady to him one day, "have you heard the news?"', 'en'), undefined) // split after "Mr."
  assert.equal(lineToKeep('Il se dit : « Je dors encore, et je ne sais plus bien où je suis. Mais non. »', 'fr'), undefined) // open quote
  assert.equal(lineToKeep('Dit-elle à cette emprunteuse. — Nuit et jour à tout venant je chantais, ne vous déplaise.', 'fr'), undefined) // one side of a dialogue
})
