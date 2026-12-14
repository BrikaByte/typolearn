// Physical keyboard layouts for the heatmap. Each row lists keys left to right as
// space-separated legends: base layer, Shift layer and (optionally) AltGr layer, aligned by position.
// '·' marks "nothing on this layer". To add a layout: add an entry to LAYOUTS.
import { plain } from '../engine/text.ts'

/** Touch-typing finger: l/r hand + pinky, ring, middle, index; th = thumbs (space). */
export type Finger = 'lp' | 'lr' | 'lm' | 'li' | 'ri' | 'rm' | 'rr' | 'rp' | 'th'
export const FINGERS: Finger[] = ['lp', 'lr', 'lm', 'li', 'ri', 'rm', 'rr', 'rp', 'th']
export const FINGER_NAMES: Record<Finger, string> = {
  lp: 'left pinky', lr: 'left ring', lm: 'left middle', li: 'left index',
  ri: 'right index', rm: 'right middle', rr: 'right ring', rp: 'right pinky', th: 'thumb',
}
export interface Key { id: string; chars: string[]; label: string; width: number; finger: Finger }
export interface Layout { id: string; name: string; dir: 'ltr' | 'rtl'; rows: Key[][] }

type RowSpec = [base: string, shift: string, alt?: string, lead?: [string, string, number], trail?: [string, string, number]]

const LAYOUT_SPECS: Record<string, { name: string; dir?: 'rtl'; rows: RowSpec[] }> = {
  qwerty: {
    name: 'QWERTY (US)',
    rows: [
      ['` 1 2 3 4 5 6 7 8 9 0 - =', '~ ! @ # $ % ^ & * ( ) _ +'],
      ['q w e r t y u i o p [ ] \\', '· · · · · · · · · · { } |', undefined, ['tab', '\t', 1.5]],
      ["a s d f g h j k l ; '", '· · · · · · · · · : "', undefined, undefined, ['enter', '\n', 2]],
      ['z x c v b n m , . /', '· · · · · · · < > ?'],
    ],
  },
  azerty: {
    name: 'AZERTY (FR)',
    rows: [
      ['² & é " \' ( - è _ ç à ) =', '· 1 2 3 4 5 6 7 8 9 0 ° +', '· · ~ # { [ | ` \\ ^ @ ] }'],
      ['a z e r t y u i o p ^ $', '· · · · · · · · · · ¨ £', '· · € · · · · · · · · ¤', ['tab', '\t', 1.5]],
      ['q s d f g h j k l m ù *', '· · · · · · · · · · % µ', undefined, undefined, ['enter', '\n', 1.5]],
      ['< w x c v b n , ; : !', '> · · · · · · ? . / §'],
    ],
  },
  qwertz: {
    name: 'QWERTZ (DE)',
    rows: [
      ['^ 1 2 3 4 5 6 7 8 9 0 ß ´', '° ! " § $ % & / ( ) = ? `', '· · ² ³ · · · { [ ] } \\ ·'],
      ['q w e r t z u i o p ü +', '· · · · · · · · · · · *', '@ · € · · · · · · · · ~', ['tab', '\t', 1.5]],
      ['a s d f g h j k l ö ä #', "· · · · · · · · · · · '", undefined, undefined, ['enter', '\n', 1.5]],
      ['< y x c v b n m , . -', '> · · · · · · · ; : _', '| · · · · · · µ · · ·'],
    ],
  },
  arabic: {
    name: 'Arabic (101)',
    dir: 'rtl',
    rows: [
      ['ذ 1 2 3 4 5 6 7 8 9 0 - =', 'ّ ! @ # $ % ^ & * ( ) _ +'],
      ['ض ص ث ق ف غ ع ه خ ح ج د \\', 'َ ً ُ ٌ · إ ‘ ÷ × ؛ < > |', undefined, ['tab', '\t', 1.5]],
      ['ش س ي ب ل ا ت ن م ك ط', 'ِ ٍ ] [ · أ ـ ، / : "', undefined, undefined, ['enter', '\n', 2]],
      ['ئ ء ؤ ر · ى ة و ز ظ', '~ ْ } { آ · \' , . ؟'],
    ],
  },
}

// Fingers follow the physical column, so every layout gets the same standard assignment.
const NUM_ROW: Finger[] = ['lp', 'lp', 'lr', 'lm', 'li', 'li', 'ri', 'ri', 'rm', 'rr', 'rp', 'rp', 'rp']
const LETTER_ROW: Finger[] = ['lp', 'lr', 'lm', 'li', 'li', 'ri', 'ri', 'rm', 'rr', 'rp', 'rp', 'rp', 'rp']
const fingerAt = (row: number, i: number, len: number): Finger => {
  if (row === 3 && len > 10) i -= 1 // ISO boards have an extra key left of the bottom row, typed with the pinky
  return (row === 0 ? NUM_ROW : LETTER_ROW)[Math.max(0, i)] ?? 'rp'
}

const build = (id: string, spec: (typeof LAYOUT_SPECS)[string]): Layout => ({
  id, name: spec.name, dir: spec.dir ?? 'ltr',
  rows: [
    ...spec.rows.map(([base, shift, alt, lead, trail], r) => {
      const b = base.split(' '), s = shift.split(' '), a = alt?.split(' ') ?? []
      const keys: Key[] = b.map((ch, i) => {
        const layers = [ch, s[i], a[i]].filter((x): x is string => !!x && x !== '·')
        const up = ch.toUpperCase()
        if (up !== ch && up.length === 1 && !layers.includes(up)) layers.push(up) // letters: Shift gives the capital
        return { id: `${r}-${i}`, chars: layers, label: ch === '·' ? (s[i] ?? '') : ch, width: 1, finger: fingerAt(r, i, b.length) }
      })
      if (lead) keys.unshift({ id: lead[0], chars: [lead[1]], label: lead[0], width: lead[2], finger: 'lp' })
      if (trail) keys.push({ id: trail[0], chars: [trail[1]], label: trail[0], width: trail[2], finger: 'rp' })
      return keys
    }),
    [{ id: 'space', chars: [' '], label: 'space', width: 6, finger: 'th' }],
  ],
})

export const LAYOUTS: Record<string, Layout> = Object.fromEntries(Object.entries(LAYOUT_SPECS).map(([id, s]) => [id, build(id, s)]))

/** Layout a language is usually typed on; the user can override it. */
export const layoutFor = (lang: string) => (lang === 'ar' ? 'arabic' : lang === 'fr' ? 'azerty' : lang === 'de' ? 'qwertz' : 'qwerty')

/** char → key id; typographic forms fall back to their keyboard equivalent (’ → '). */
export function keyIndex(layout: Layout): (ch: string) => string | undefined {
  const m = new Map<string, string>()
  for (const row of layout.rows) for (const k of row) for (const c of k.chars) if (!m.has(c)) m.set(c, k.id)
  return (ch) => m.get(ch) ?? m.get(plain(ch)) ?? m.get(ch.toLowerCase())
}

/** Home-row key each finger rests on (row 2: a s d f · j k l ;). */
export const HOME_IDS: Record<Finger, string> = { lp: '2-0', lr: '2-1', lm: '2-2', li: '2-3', ri: '2-6', rm: '2-7', rr: '2-8', rp: '2-9', th: 'space' }

/** char → the key that types it, and whether it needs a modifier (Shift, or AltGr for third-layer symbols). */
export function keyFor(layout: Layout): (ch: string) => { key: Key; shift: boolean } | undefined {
  const keys = new Map(layout.rows.flat().map((k) => [k.id, k]))
  const idx = keyIndex(layout)
  return (ch) => {
    const key = keys.get(idx(ch) ?? '')
    return key && { key, shift: key.chars[0] !== ch && key.chars[0] !== plain(ch) }
  }
}

/** Layout from settings ('auto' = from the language). */
export const pickLayout = (setting: string, lang: string) => LAYOUTS[setting] ?? LAYOUTS[layoutFor(lang)]
