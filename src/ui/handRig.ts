// Geometry of the Academy hands: a flat 2D illustration seen from above. Pure functions: Hands.tsx animates them.
// Each finger is a chain of three phalanges from its knuckle; a bent phalanx is seen foreshortened, so
// one curl value decides how far the finger reaches. The finger is drawn as ONE rounded, gently tapered
// shape, with a line at each joint and a flat nail.
export type Pt = [number, number]

/** Finger width, phalanx lengths (proximal → distal) and the knuckle's offset from the fingertip at rest
 * (x towards the other hand, y towards the wrist). Proportions follow real hands: fingers almost touch,
 * middle longest, pinky shortest with its knuckle furthest back; the hand leans in from the elbow. */
export const BONES = {
  p: { w: 31, L: [64, 36, 29], k: [-17, 116] as Pt },
  r: { w: 35, L: [74, 45, 32], k: [-10, 106] as Pt },
  m: { w: 36, L: [80, 49, 34], k: [-5, 101] as Pt },
  i: { w: 36, L: [73, 43, 32], k: [1, 107] as Pt },
}
export const THUMB_W = 42
export const SINK = 10 // finger length hidden under the palm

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
  /** one short line across the finger at each joint */
  joints: string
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

  // Half-width along the finger: flared where the fingers join, a little fuller at each joint, then a round tip.
  const rt = h * (L ? 0.8 : 0.7)
  const oc = d - rt // centre of the fingertip's round end
  const shape: Pt[] = L
    ? [[-SINK, 1.04], [o[1] * 0.4, 1.12], [o[1] * 0.72, 0.96], [o[1], 0.98], [(o[1] + o[2]) / 2, 0.9], [o[2], 0.89]]
    : [[-4, 1.15], [o[1] * 0.5, 1], [o[1], 0.92], [(o[1] + d) / 2, 0.84]]
  const prof: Pt[] = []
  for (const [v, k] of shape) if (!prof.length || (v - prof[prof.length - 1][0] > 7 && oc - v > 7)) prof.push([v, h * k])
  prof.push([oc, rt])
  const cap = [40, 90, 140].map((a): Pt => P(oc + rt * Math.sin(rad(a)), rt * Math.cos(rad(a))))
  const outline = smooth([...prof.map(([v, s]) => P(v, s)), ...cap, ...[...prof].reverse().map(([v, s]) => P(v, -s))])

  // Nail: near the tip, shorter the more the last phalanx points down (seen end-on).
  const on = d - 2.6, nl = Ls[last - 1] * (L ? 0.5 * Math.max(0.4, cs[last - 1]) : 0.45), nw = rt * (L ? 0.6 : 0.45)
  const N = (v: number, s: number) => P(v, s + nailSide)
  const nail = smooth([N(on - nl, nw * 0.85), N(on - nl * 0.45, nw), N(on - 1.4, nw * 0.72), N(on, 0),
    N(on - 1.4, -nw * 0.72), N(on - nl * 0.45, -nw), N(on - nl, -nw * 0.85), N(on - nl - 1.4, 0)])

  let joints = ''
  for (let i = 1; i < last; i++) {
    const s = h * 0.42
    joints += `M${P2(P(o[i], -s))}Q${P2(P(o[i] + 2.5, 0))} ${P2(P(o[i], s))}`
  }
  return { outline, nail, joints }
}

/** Back of the hand from the four knuckles (pinky first, m = 1 left hand, -1 right): over the webs between
 * the fingers, down the index side into the ball of the thumb, and on to a wrist that leans out to
 * the elbow, below the view. Wound like the digits, so all of them can share one filled path. */
export function palm(m: 1 | -1, [p, r, md, i]: Pt[]) {
  const web = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2 + 2 * m, (a[1] + b[1]) / 2 - 34]
  const wrist = md[0] - 12 * m, wy = md[1] + 192
  const pts: Pt[] = [
    [p[0] - 21 * m, p[1] + 16], [p[0] - 15 * m, p[1] - 20], web(p, r), web(r, md), web(md, i), [i[0] + 17 * m, i[1] - 18],
    [i[0] + 19 * m, i[1] + 14], [i[0] + 22 * m, i[1] + 48], [i[0] + 19 * m, i[1] + 88], [i[0] + 7 * m, i[1] + 126], [wrist + 46 * m, wy], [wrist + 44 * m, wy + 200],
    [wrist - 54 * m, wy + 200], [wrist - 52 * m, wy], [p[0] - 11 * m, p[1] + 106], [p[0] - 20 * m, p[1] + 58],
  ]
  return smooth(m === 1 ? pts.reverse() : pts)
}

/** Soft marks on the back of the hand: a crease over each knuckle. */
export const knuckles = (ks: Pt[]) => ks.map(([x, y]) => `M${P2([x - 9, y + 1])}Q${P2([x, y - 5])} ${P2([x + 9, y + 1])}`).join('')
