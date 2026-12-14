// Geometry of the Academy hands, seen from above and a little from the front (so a lifted fingertip
// is drawn higher up the screen and a pressed one lower). Pure functions: Hands.tsx animates them.
// Each finger is a chain of three phalanges from its knuckle; a bent phalanx is seen foreshortened, so
// one curl value decides how far the finger reaches. The finger is drawn as ONE smooth outline with
// a bulge at each joint and a waist between joints, then nail, wrinkles and a ridge highlight on top.
export type Pt = [number, number]

/** Finger width, phalanx lengths (proximal → distal) and the knuckle's offset from the fingertip at rest
 * (x towards the other hand, y towards the wrist). Proportions follow real hands: middle longest, pinky
 * shortest and nearly straight on the home row, middle the most curled. */
export const BONES = {
  p: { w: 25, L: [56, 33, 27], k: [-12, 100] as Pt },
  r: { w: 29, L: [70, 44, 31], k: [-4, 108] as Pt },
  m: { w: 31, L: [78, 48, 33], k: [3, 106] as Pt },
  i: { w: 30, L: [70, 41, 30], k: [11, 106] as Pt },
}
export const THUMB_W = 38
export const SINK = 28 // finger length hidden under the palm

// Pitch of each phalanx below horizontal (degrees): finger straight (curl 0) to fully curled (curl 1).
const STRAIGHT = [5, 10, 14], CURLED = [40, 82, 90]
const rad = (d: number) => (d * Math.PI) / 180
const pitch = (i: number, c: number) => STRAIGHT[i] + (CURLED[i] - STRAIGHT[i]) * c
const span = (L: number[], c: number) => L.reduce((n, l, i) => n + l * Math.cos(rad(pitch(i, c))), 0)
/** Longest reach of a finger seen from above. */
export const reach = (L: number[]) => span(L, 0)
/** Foreshortening (cos of pitch) of each phalanx for the curl that makes the finger span `d`. */
export function bend(L: number[], d: number) {
  let [lo, hi] = [0, 1]
  for (let n = 0; n < 18; n++) { const c = (lo + hi) / 2; if (span(L, c) > d) lo = c; else hi = c }
  return L.map((_, i) => Math.cos(rad(pitch(i, lo))))
}

/** Extra hand shift so a knuckle at K can reach T within `max`: the hand follows, the finger never detaches. */
export function fitReach(K: Pt, T: Pt, max: number): Pt {
  const d = Math.hypot(T[0] - K[0], T[1] - K[1])
  if (d <= max) return [0, 0]
  const k = (d - max) / d
  return [(T[0] - K[0]) * k, (T[1] - K[1]) * k]
}

const f1 = (v: number) => v.toFixed(1)
const P2 = ([x, y]: Pt) => `${f1(x)} ${f1(y)}`

/** Closed Catmull-Rom curve through the points, as cubic Béziers. */
export function smooth(pts: Pt[]) {
  const n = pts.length, P = (i: number) => pts[(i + n) % n]
  let d = `M${P2(pts[0])}`
  for (let i = 0; i < n; i++) {
    const [a, b, c, e] = [P(i - 1), P(i), P(i + 1), P(i + 2)]
    d += `C${f1(b[0] + (c[0] - a[0]) / 6)} ${f1(b[1] + (c[1] - a[1]) / 6)} ${f1(c[0] - (e[0] - b[0]) / 6)} ${f1(c[1] - (e[1] - b[1]) / 6)} ${P2(c)}`
  }
  return d + 'Z'
}

export interface Digit {
  outline: string
  nail: string
  creases: string
  ridge: string
  /** unit vector knuckle → tip, and the fingertip pad radius */
  u: Pt
  rt: number
}

/** A finger (L: phalanx lengths) or thumb (L: null, two straight phalanges bowed by `bow`) from
 * knuckle K to fingertip T. The tip always ends exactly at T. `nailSide` moves the nail sideways
 * (the thumb rests on its edge, so its nail faces partly sideways). */
export function digit(K: Pt, T: Pt, w: number, L: number[] | null, bow = 0, nailSide = 0): Digit {
  const dx = T[0] - K[0], dy = T[1] - K[1], d = Math.hypot(dx, dy) || 1
  const u: Pt = [dx / d, dy / d], n: Pt = [-u[1], u[0]]
  const Ls = L ?? [d * 0.64, d * 0.36] // thumb: its joint sits just outside the palm
  const cs = L ? bend(L, d) : [1, 1]
  const o = [0]
  Ls.forEach((l, i) => o.push(o[i] + l * cs[i]))
  const k = d / o[Ls.length] // out of range: stretch or squash a little rather than miss the key
  for (let i = 0; i < o.length; i++) o[i] *= k
  const last = Ls.length, h = w / 2
  const lat = (v: number) => bow * Math.sin(Math.PI * Math.min(1, Math.max(0, v / d)))
  const P = (v: number, s: number): Pt => [K[0] + u[0] * v + n[0] * (s + lat(v)), K[1] + u[1] * v + n[1] * (s + lat(v))]

  // Half-width profile along the finger: joints bulge, the shaft between them narrows, the tip is a round pad.
  const hw = L ? [1.05, 0.95, 0.85] : [1.0, 0.88]
  const rt = h * (L ? 0.78 : 0.76)
  const oc = Math.max(o[last - 1] + 2, d - rt) // centre of the fingertip's round end
  const prof: Pt[] = [[L ? -SINK : -4, h * 1.02], [0, h * hw[0]]] // the thumb's base is already deep in the palm
  const push = (v: number, s: number) => { if (v - prof[prof.length - 1][0] > 4) prof.push([v, s]) }
  for (let i = 1; i <= last; i++) {
    const a = o[i - 1], b = i === last ? oc : o[i], end = i === last ? rt / h : hw[i]
    if (b - a > 14) push((a + b) / 2, h * ((hw[i - 1] + end) / 2) * 0.91)
    if (i < last) push(b, h * hw[i])
  }
  if (oc - prof[prof.length - 1][0] < 3) prof.pop()
  prof.push([oc, rt])
  const cap = [40, 90, 140].map((a): Pt => P(oc + rt * Math.sin(rad(a)), rt * Math.cos(rad(a))))
  const outline = smooth([...prof.map(([v, s]) => P(v, s)), ...cap, ...[...prof].reverse().map(([v, s]) => P(v, -s))])

  // Nail: near the tip, shorter the more the last phalanx points down (seen end-on).
  const on = d - 2.2, nl = Ls[last - 1] * (L ? 0.55 * Math.max(0.4, cs[last - 1]) : 0.45), nw = rt * (L ? 0.62 : 0.45)
  const N = (v: number, s: number) => P(v, s + nailSide)
  const nail = smooth([N(on - nl, nw * 0.8), N(on - nl * 0.45, nw), N(on - 1.4, nw * 0.72), N(on, 0),
    N(on - 1.4, -nw * 0.72), N(on - nl * 0.45, -nw), N(on - nl, -nw * 0.8), N(on - nl - 1.6, 0)])

  // Knuckle wrinkles on the back of each finger joint: three at the middle joint, two further out.
  let creases = ''
  for (let i = 1; i < last; i++) {
    const count = i === 1 && L ? 3 : 2, hh = h * hw[i]
    for (let j = 0; j < count; j++) {
      const off = j - (count - 1) / 2, v = o[i] + off * 2.6, s = hh * (0.42 - 0.1 * Math.abs(off))
      creases += `M${P2(P(v, -s))}Q${P2(P(v + 2.4, 0))} ${P2(P(v, s))}`
    }
  }
  // Highlight along the top of the finger, on the side facing the light (upper left).
  const ridge = `M${P2(P(L ? 6 : o[1] * 0.9, -h * 0.28))}` + o.slice(1, last).map((v, i) => `L${P2(P(v, -h * hw[i + 1] * 0.3))}`).join('') + `L${P2(P(oc, -rt * 0.3))}`
  return { outline, nail, creases, ridge, u, rt }
}

/** Back of the hand from the four knuckles (pinky first, m = 1 left hand, -1 right): over the knuckle
 * arch, down the index side over the thenar mound where the thumb leaves the hand, in to a wrist
 * narrower than the knuckles, and on down the forearm far below the view, then back up the pinky edge.
 * Also the soft relief on top: knuckle heads and the extensor tendons fanning towards the wrist. */
export function palm(m: 1 | -1, [p, r, md, i]: Pt[]) {
  const wrist = (r[0] + md[0]) / 2 - 4 * m, wy = md[1] + 150
  const outline = smooth([
    [p[0] - 15 * m, p[1] + 14], [p[0] - 6 * m, p[1] - 9], [r[0], r[1] - 13], [md[0], md[1] - 14], [i[0] + 4 * m, i[1] - 11],
    [i[0] + 15 * m, i[1] + 6], [i[0] + 17 * m, i[1] + 44], [i[0] + 8 * m, i[1] + 88], [wrist + 33 * m, wy], [wrist + 36 * m, wy + 260],
    [wrist - 36 * m, wy + 260], [wrist - 33 * m, wy], [p[0] + 2 * m, p[1] + 105], [p[0] - 12 * m, p[1] + 55],
  ])
  const W: Pt = [wrist, wy]
  const heads = [p, r, md, i].map((k) => `M${P2([k[0] - 3, k[1] - 2])}L${P2([k[0] + 3, k[1] - 2])}`).join('')
  const tendons = [p, r, md, i].map((k) => `M${P2([k[0], k[1] + 8])}L${P2([k[0] + (W[0] - k[0]) * 0.55, k[1] + (W[1] - k[1]) * 0.55])}`).join('')
  return { outline, heads, tendons }
}
