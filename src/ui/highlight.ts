// Tiny regex highlighter: one token class per grapheme, so the typing view can colour each character.
import { KEYWORDS } from '../content/code.ts'
import type { CodeLang } from '../content/types.ts'
import { graphemes } from '../engine/text.ts'

const COMMENT: Partial<Record<CodeLang, string>> = { python: '#[^\\n]*', bash: '(?:^|(?<=\\s))#[^\\n]*' } // bash: ${#arr} and $# are not comments
const DEFAULT_COMMENT = '\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/'

const rules = (lang: CodeLang) =>
  new RegExp(
    `(${COMMENT[lang] ?? DEFAULT_COMMENT})|("(?:\\\\.|[^"\\\\\\n])*"|'(?:\\\\.|[^'\\\\\\n])*')|(\\b\\d+(?:\\.\\d+)?\\b)|([A-Za-z_]\\w*)(?=\\s*\\()|([A-Za-z_]\\w*)|(#\\w+|@\\w+)`,
    'g',
  )

export function highlight(code: string, lang: CodeLang): string[] {
  const units = new Array<string>(code.length).fill('')
  for (const m of code.matchAll(rules(lang))) {
    const word = m[5]
    const cls = m[1] ? 'c' : m[2] ? 's' : m[3] ? 'n' : m[4] ? (KEYWORDS[lang].has(m[4]) ? 'k' : 'f')
      : word ? (KEYWORDS[lang].has(word) ? 'k' : /^[A-Z]/.test(word) ? 'y' : '') : 'k'
    units.fill(cls, m.index, m.index + m[0].length)
  }
  let off = 0
  return graphemes(code).map((g) => units[(off += g.length) - g.length])
}
