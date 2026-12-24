import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { lessonsFor, STAGES } from '../content/academy.ts'
import { ALGORITHMS, PATHS } from '../content/code.ts'
import { BOOKS } from '../content/books.ts'
import { SLOTS } from '../content/daily.ts'
import { LAYOUTS } from '../content/keyboards.ts'
import { SHELL_TOPICS } from '../content/linux.ts'
import { PROMPT_TOPICS } from '../content/prompts.ts'
import { ACHIEVEMENTS } from '../stats/goals.ts'
import { SHELVES } from './shelves.ts'
import { ar } from './lang/ar.ts'
import { de } from './lang/de.ts'
import { es } from './lang/es.ts'
import { fr } from './lang/fr.ts'

const dir = new URL('.', import.meta.url)
const literals = readdirSync(dir).filter((f) => f.endsWith('.tsx')).flatMap((f) =>
  // t('…') calls, and any other sentence, since helpers and lists hand theirs to t() later
  [...readFileSync(new URL(f, dir), 'utf8').matchAll(/(?:\bt\((?:[\w.!> ]+\? ?)?(?:'((?:[^'\\]|\\.)+)'|"([^"]+)")|'([A-Z][a-z]+ [^'\n]+)')/g)].map((m) => (m[1] ?? m[2] ?? m[3]).replace(/\\'/g, "'")))
const data = [
  ...SHELVES.map((s) => s[1]), ...SLOTS.map((s) => s.label), ...BOOKS.map((b) => b.genre), ...ALGORITHMS.map((a) => a.topic), ...SHELL_TOPICS, ...PROMPT_TOPICS, ...STAGES,
  ...PATHS.flatMap((p) => [p.title, p.description]),
  ...ACHIEVEMENTS.flatMap((a) => [a.title, a.detail]),
  ...Object.values(LAYOUTS).flatMap((l) => lessonsFor(l).flatMap((x) => [x.title, x.detail])),
]

for (const [name, dict] of Object.entries({ ar, de, es, fr }))
  test(`${name}: every string on screen is translated, with its placeholders`, () => {
    const all = [...new Set([...literals, ...data])]
    assert.ok(all.length > 400)
    assert.deepEqual(all.filter((k) => !(k in dict)), [])
    const holes = (s: string) => [...new Set(s.match(/\{\w+\}/g))].sort().join()
    assert.deepEqual(Object.entries(dict).filter(([k, v]) => holes(k) !== holes(v)), [])
  })
