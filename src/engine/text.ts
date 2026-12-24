// Text preparation and comparison. Everything the engine compares is a grapheme
// cluster (what a reader sees as one character), never a UTF-16 code unit.

const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })

export const graphemes = (s: string): string[] => Array.from(segmenter.segment(s.normalize('NFC')), (x) => x.segment)

/**
 * Graphemes for `raw` when it only extends `prev` (normal typing), without
 * re-segmenting the whole text on every keystroke of a long session.
 * Returns null whenever equivalence with graphemes(raw) is not certain
 * (edits, backspace, or a cluster merging across the seam in a way the
 * pairwise check cannot settle); the caller then segments the full string.
 */
export function extendGraphemes(prev: string[], raw: string): string[] | null {
  if (!prev.length) return null
  const norm = raw.normalize('NFC')
  const joined = prev.join('')
  if (!norm.startsWith(joined)) return null // edited, or the new text composes with the last grapheme (dead keys)
  const delta = norm.slice(joined.length)
  if (!delta) return prev
  const seg = graphemes(delta)
  const out = prev.slice()
  let rest = seg
  // A cluster can span the seam over several delta graphemes (ZWJ emoji sequences), so keep merging.
  while (rest.length) {
    const merged = graphemes(out[out.length - 1] + rest[0])
    if (merged.length !== 1) break
    out[out.length - 1] = merged[0]
    rest = rest.slice(1)
  }
  if (rest.length && graphemes(out[out.length - 1] + rest[0])[0] !== out[out.length - 1]) return null
  return [...out, ...rest]
}

// Arabic harakat, Quranic marks and tatweel: printed in texts but almost never typed.
const ARABIC_MARKS = /[ؐ-ًؚ-ٰٟۖ-ۭـ]/g

export function prepareText(raw: string, code: boolean): string {
  const s = raw.normalize('NFC').replace(/\r\n?/g, '\n')
  if (code) return s.replace(/[ \t]+$/gm, '').replace(/^\n+|\s+$/g, '') // trailing whitespace is invisible, so untypeable
  return s.replace(ARABIC_MARKS, '').replace(/…/g, '...').replace(/[ \t\n]+/g, ' ').trim()
}

// Characters a reader sees but most keyboards cannot produce, accepted as their plain form.
// Arabic punctuation/digits and Persian letter variants are accepted too, so Arabic text
// works on both Arabic and Latin-punctuation layouts.
const PLAIN: Record<string, string> = {
  '’': "'", '‘': "'", 'ʼ': "'", '“': '"', '”': '"', '„': '"', '«': '"', '»': '"',
  '—': '-', '–': '-', ' ': ' ', ' ': ' ',
  '،': ',', '؛': ';', '؟': '?', 'ی': 'ي', 'ک': 'ك',
}
for (let d = 0; d < 10; d++) PLAIN[String.fromCharCode(0x660 + d)] = String(d)

export const plain = (g: string): string => PLAIN[g] ?? g
export const matches = (expected: string, typed: string): boolean => expected === typed || plain(expected) === plain(typed)

const RTL_SCRIPT = /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}]/u

/** Direction from the first letter, like dir="auto" but known to JS for caret math. */
export function direction(s: string): 'rtl' | 'ltr' {
  const first = s.match(/\p{L}/u)?.[0]
  return first && RTL_SCRIPT.test(first) ? 'rtl' : 'ltr'
}

/** The fullest sentence short enough to read at a glance, if the passage has one that stands on its own. */
export function lineToKeep(text: string, lang: string): string | undefined {
  const abbreviated = /(?<!\p{L})(Mrs?|Ms|Dr|St|MM|Mme|Mlle|Sra?|Hr|Fr|\p{Lu})\.$/u // the segmenter also splits after "Mr."
  const count = (s: string, c: RegExp) => s.match(c)?.length ?? 0
  return [...new Intl.Segmenter(lang, { granularity: 'sentence' }).segment(text)].map((s) => s.segment.trim())
    .filter((s, i, all) => s.length >= 40 && s.length <= 180 && /[.!?…؟]["'”’»)]*$/.test(s)
      && /^["'“„«‘¿¡]*[^\P{L}\p{Ll}]/u.test(s) && !abbreviated.test(s) && !abbreviated.test(all[i - 1] ?? '')
      && !/[.!?…»] [—–]/u.test(s) // two speakers
      && count(s, /["“”„]/g) % 2 === 0 && count(s, /«/g) === count(s, /»/g))
    .sort((a, b) => b.length - a.length)[0]
}

/** Split prepared prose into [start, end) at sentence boundaries, at least `size` chars long. */
export function chunk(text: string, offset: number, size: number, lang?: string): [number, number] {
  if (offset >= text.length) offset = 0
  let end = offset
  for (const s of new Intl.Segmenter(lang, { granularity: 'sentence' }).segment(text.slice(offset))) {
    end = offset + s.index + s.segment.length
    if (end - offset >= size) break
  }
  if (text.length - end < size / 3) end = text.length // don't leave a tiny last passage
  return [offset, end]
}
