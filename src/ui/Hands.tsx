// The Academy stage: an SVG keyboard with two hands resting on the home row, seen from above.
// The hand shapes come from handRig.ts; this file places them and animates them. Every fingertip,
// each hand and each finger's height above the keys is a critically damped spring, stepped in one
// requestAnimationFrame loop that writes path data straight to the DOM (no React render per frame).
// A finger lifts while it travels, presses the key it typed (its neighbours twitch with it), and the
// whole hand follows a reach far enough that the finger always stays attached. At rest the hands
// breathe and the fingertips drift slightly. With reduced motion the hands just snap into place.
// Nothing here claims to know which finger was actually used: it only shows the recommended one.
import { useEffect, useId, useLayoutEffect, useMemo, useRef } from 'react'
import type { Assist } from '../content/academy.ts'
import { HOME_IDS, FINGER_NAMES, type Finger, type Key, type Layout } from '../content/keyboards.ts'
import { useT } from './i18n.ts'
import { BONES, THUMB_W, digit, fitReach, palm, reach, type Pt } from './handRig.ts'

const U = 40 // key pitch in SVG units
const GAP = 4
const W = 600
const H = 340

const PAD = 9 // keyboard case around the keys
const CAP_SIDE = 6 // visible front of a keycap below its top face

type Side = 'l' | 'r'
const SIDE_FINGERS: Record<Side, Finger[]> = { l: ['lp', 'lr', 'lm', 'li'], r: ['rp', 'rr', 'rm', 'ri'] }
const SHIFT = 0.35 // fraction of a reach the whole hand follows (more when reaching down)
export const fingerVar = (f: Finger) => `var(--f-${f === 'th' ? 't' : f[1]})`

interface Rect { x: number; y: number; w: number; cx: number; cy: number; key: Key; mod?: boolean; iso?: boolean }
interface Geo { rects: Map<string, Rect>; knuckle: Record<string, Pt> }

/** A key the layout data does not list (modifiers); drawn for a realistic board, never a target except Shift. */
const mod = (id: string, label: string, width: number, finger: Finger): Key & { mod: true } => ({ id, chars: [], label, width, finger, mod: true })

/** The layout's typing keys placed on a full 15-unit, 60% board: ANSI or ISO (ISO has 12 keys after
 * tab, an extra key left of z, and an L-shaped Enter). Only drawing widths change, never the layout data. */
function boardRows(layout: Layout): (Key & { mod?: boolean })[][] {
  const [num, top, home, bottom] = layout.rows
  const iso = top.length - 1 === 12 // keys after tab
  const w = (k: Key, width: number) => ({ ...k, width })
  const topKeys = top.map((k, i) => (!iso && i === top.length - 1 ? w(k, 1.5) : k)) // ANSI: wide backslash
  const homeKeys = home.slice(0, -1), enter = home[home.length - 1]
  return [
    [...num, mod('bksp', 'backspace', 2, 'rp')],
    topKeys,
    [mod('caps', 'caps', 1.75, 'lp'), ...homeKeys, w(enter, 15 - 1.75 - homeKeys.length)],
    [mod('lshift', 'shift', iso ? 1.25 : 2.25, 'lp'), ...bottom, mod('rshift', 'shift', 2.75, 'rp')],
    [mod('lctrl', 'ctrl', 1.25, 'lp'), mod('lwin', '', 1.25, 'th'), mod('lalt', 'alt', 1.25, 'th'), w(layout.rows[4][0], 6.25),
      mod('ralt', 'alt', 1.25, 'th'), mod('rwin', '', 1.25, 'th'), mod('menu', '', 1.25, 'th'), mod('rctrl', 'ctrl', 1.25, 'rp')],
  ]
}

function geometry(layout: Layout): Geo {
  const rects: Geo['rects'] = new Map()
  const iso = layout.rows[1].length - 1 === 12
  boardRows(layout).forEach((row, r) => {
    let x = 0
    for (const key of row) {
      const w = key.width * U
      rects.set(key.id, { x: x + GAP / 2, y: r * U + GAP / 2, w: w - GAP, cx: x + w / 2, cy: r * U + U / 2, key, mod: key.mod, iso: iso && key.id === 'enter' })
      x += w
    }
  })
  const knuckle: Geo['knuckle'] = {}
  for (const side of ['l', 'r'] as Side[]) {
    for (const f of SIDE_FINGERS[side]) {
      const home = rects.get(HOME_IDS[f])!
      const [dx, dy] = BONES[f[1] as keyof typeof BONES].k
      knuckle[f] = [home.cx + (side === 'l' ? dx : -dx), home.cy + dy]
    }
    // Thumb: pivots low in the palm near the wrist and angles inward onto the space bar, its tip a
    // little inside the index knuckle, so the two thumbs sit side by side without touching.
    const [ix, iy] = knuckle[side === 'l' ? 'li' : 'ri'], m = side === 'l' ? 1 : -1
    const space = rects.get('space')!
    knuckle[`th${side}`] = [ix - 26 * m, iy + 88]
    knuckle[`tt${side}`] = [Math.min(Math.max(ix + 30 * m, space.x + 20), space.x + space.w - 20), space.cy - 6]
  }
  return { rects, knuckle }
}

/** Rounded orthogonal polygon. */
function rounded(pts: Pt[], r: number) {
  const n = pts.length
  let d = ''
  for (let i = 0; i < n; i++) {
    const [p, c, q] = [pts[(i - 1 + n) % n], pts[i], pts[(i + 1) % n]]
    const toward = (a: Pt, b: Pt): Pt => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = Math.min(r, l / 2) / l; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k] }
    const [a, b] = [toward(c, p), toward(c, q)]
    d += `${i ? 'L' : 'M'}${a[0].toFixed(1)} ${a[1].toFixed(1)}Q${c[0]} ${c[1]} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`
  }
  return d + 'Z'
}

/** Keycap outline: the whole cap (`top` 0) or its top face, inset on the sides and lifted off the front edge.
 * ISO Enter is an L spanning the end of the top row and the end of the home row. */
function capPath({ x, y, w, iso }: Rect, top: 0 | 1) {
  const [s, t, b] = top ? [3.5, 1.5, CAP_SIDE] : [0, 0, 0], h = U - GAP
  if (!iso) return rounded([[x + s, y + t], [x + w - s, y + t], [x + w - s, y + h - b], [x + s, y + h - b]], top ? 5 : 6.5)
  const l = 13.5 * U + GAP / 2 // the top part starts where the 12th key after tab ends
  return rounded([[l + s, y - U + t], [x + w - s, y - U + t], [x + w - s, y + h - b], [x + s, y + h - b], [x + s, y - GAP - b], [l + s, y - GAP - b]], top ? 5 : 6.5)
}

// ---------- Hand animation ----------

/** A digit slot: side + finger letter (p r m i, t for the thumb). */
type Slot = `${Side}${'p' | 'r' | 'm' | 'i' | 't'}`
const SLOTS: Record<Side, Slot[]> = { l: ['lt', 'lp', 'lr', 'lm', 'li'], r: ['rt', 'rp', 'rr', 'rm', 'ri'] }
const slotFinger = (s: Slot): Finger => (s[1] === 't' ? 'th' : s as Finger)
const NEIGHBOURS: Partial<Record<string, string[]>> = { p: ['r'], r: ['p', 'm'], m: ['r', 'i'], i: ['m'] }

/** Where everything should be, from the props: each hand's shift, each fingertip on the keys, and how high it hovers. */
interface Goals { hand: Record<Side, Pt>; tip: Record<Slot, Pt>; lift: Record<Slot, number> }
interface Spring { x: number; v: number }
interface Motion { hand: Record<Side, [Spring, Spring]>; tip: Record<Slot, [Spring, Spring, Spring]>; press: Partial<Record<Slot, number>>; lastHit: number }

const spring = (x: number): Spring => ({ x, v: 0 })
/** Critically damped spring: no overshoot, eases in and out. */
function step(s: Spring, to: number, w: number, dt: number) {
  s.v += (w * w * (to - s.x) - 2 * w * s.v) * dt
  s.x += s.v * dt
}
/** Key press over time (ms): quick strike down, softer release. */
const strike = (e: number) => (e < 0 || e > 210 ? 0 : e < 55 ? Math.sin((e / 55) * Math.PI / 2) : Math.cos(((e - 55) / 155) * Math.PI / 2) ** 2)

const motionQuery = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : undefined
const reducedMotion = () => !!motionQuery?.matches || document.documentElement.dataset.motion === 'reduced'

function Hands({ geo, goals, on, press, scores, faded }: {
  geo: Geo; goals: Goals; on: Set<Slot>; press: { slot: Slot; n: number } | null; scores?: Record<Finger, number>; faded: boolean
}) {
  const uid = useId().replace(/[^\w-]/g, '')
  const els = useRef<Record<string, SVGElement | null>>({})
  const ref = (k: string) => (el: SVGElement | null) => { els.current[k] = el }
  const goal = useRef(goals)
  goal.current = goals
  const motion = useRef<Motion | null>(null)
  const loop = useRef({ raf: 0, last: 0, visible: true, svg: null as SVGGElement | null })

  /** Write one frame: knuckles follow the hand, each digit runs from its knuckle to its fingertip. */
  const draw = (now: number, idle: number) => {
    const M = motion.current!, E = els.current, set = (k: string, a: string, v: string | number) => E[k]?.setAttribute(a, String(v))
    const calm = idle * Math.min(1, Math.max(0.25, (now - M.lastHit - 500) / 1500)) // idle motion fades in after typing stops
    const t = now / 1000
    for (const side of ['l', 'r'] as Side[]) {
      const m = side === 'l' ? 1 : -1, ph = side === 'l' ? 0 : 2.1
      const sw = SLOTS[side].reduce((n, s) => Math.max(n, strike(now - (M.press[s] ?? -1e9))), 0)
      const off: Pt = [M.hand[side][0].x + calm * 0.8 * Math.sin(t * 0.53 + ph), M.hand[side][1].x + calm * 1.6 * Math.sin(t * 0.9 + ph) + sw * 0.8]
      const rot = calm * 0.006 * Math.sin(t * 0.41 + ph) * m // radians, about the wrist
      const piv: Pt = [geo.knuckle[`${side}m`][0], H + 20]
      const place = ([x, y]: Pt): Pt => {
        const [ax, ay] = [x + off[0] - piv[0], y + off[1] - piv[1]], c = Math.cos(rot), s = Math.sin(rot)
        return [piv[0] + ax * c - ay * s, piv[1] + ax * s + ay * c]
      }
      SLOTS[side].forEach((slot, j) => {
        const f = slot[1], thumb = f === 't'
        const [sx, sy, sz] = M.tip[slot]
        const own = strike(now - (M.press[slot] ?? -1e9))
        const near = Math.max(0, ...(NEIGHBOURS[f] ?? []).map((g) => strike(now - (M.press[`${side}${g}` as Slot] ?? -1e9))))
        const p = Math.max(own, near * 0.3)
        const z = sz.x - 3.5 * p + calm * 0.7 * Math.sin(t * (0.8 + 0.17 * j) + j * 2.3 + ph)
        const g: Pt = [sx.x + calm * 0.5 * Math.sin(t * (1.1 + 0.13 * j) + j * 1.7), sy.x + calm * 0.6 * Math.sin(t * (0.7 + 0.21 * j) + j)]
        const T: Pt = [g[0], g[1] - 0.7 * z + p * 2] // a lifted fingertip looks higher, a pressed one sinks with the key
        const K = place(geo.knuckle[thumb ? `th${side}` : slot])
        const bone = thumb ? null : BONES[f as keyof typeof BONES]
        const dg = digit(K, T, thumb ? THUMB_W : bone!.w, bone?.L ?? null, thumb ? -3 * m : 0, thumb ? 3 * m : 0)
        for (const pass of ['l', 'f']) set(slot + pass, 'd', dg.outline)
        set(slot + 'n', 'd', dg.nail)
        set(slot + 'c', 'd', dg.creases)
        set(slot + 'h', 'd', dg.ridge)
        const gr = E[slot + 'g']
        if (gr) { gr.setAttribute('x1', K[0].toFixed(1)); gr.setAttribute('y1', K[1].toFixed(1)); gr.setAttribute('x2', T[0].toFixed(1)); gr.setAttribute('y2', T[1].toFixed(1)) }
        // Contact shadow stays on the key under the pad: it drifts off and softens as the finger lifts.
        const up = Math.max(0, z), pad: Pt = [g[0] - dg.u[0] * dg.rt * 0.5, g[1] - dg.u[1] * dg.rt * 0.5]
        set(slot + 's', 'cx', (pad[0] + 1.5 + up * 0.5).toFixed(1))
        set(slot + 's', 'cy', (pad[1] + 4 + up * 0.9).toFixed(1))
        set(slot + 's', 'rx', (dg.rt * (1.15 + up * 0.04) * (1 - p * 0.2)).toFixed(1))
        set(slot + 's', 'ry', (dg.rt * (0.8 + up * 0.03) * (1 - p * 0.2)).toFixed(1))
        set(slot + 's', 'opacity', Math.max(0.05, 0.3 - up * 0.03 + p * 0.2).toFixed(2))
        set(slot + 't', 'x', T[0].toFixed(1))
        set(slot + 't', 'y', (T[1] - 30).toFixed(1))
      })
      const pl = palm(m, SIDE_FINGERS[side].map((f) => place(geo.knuckle[f])))
      for (const pass of ['l', 'f']) set(side + 'palm' + pass, 'd', pl.outline)
      set(side + 'heads', 'd', pl.heads)
      set(side + 'tendons', 'd', pl.tendons)
    }
  }

  /** Move every spring towards its goal. Fingers are quicker than hands, so a finger leads a reach. */
  const advance = (dt: number) => {
    const M = motion.current!, G = goal.current
    for (const side of ['l', 'r'] as Side[]) {
      M.hand[side].forEach((s, i) => step(s, G.hand[side][i], 15, dt))
      for (const slot of SLOTS[side]) {
        const [x, y, z] = M.tip[slot], to = G.tip[slot]
        const travel = Math.hypot(to[0] - x.x, to[1] - y.x)
        step(x, to[0], 26, dt)
        step(y, to[1], 26, dt)
        step(z, G.lift[slot] + Math.min(7, travel * 0.2), 30, dt) // lift while travelling
      }
    }
  }

  const snap = () => {
    const G = goal.current
    const tip = {} as Motion['tip']
    for (const side of ['l', 'r'] as Side[]) for (const s of SLOTS[side]) tip[s] = [spring(G.tip[s][0]), spring(G.tip[s][1]), spring(G.lift[s])]
    motion.current = { hand: { l: [spring(G.hand.l[0]), spring(G.hand.l[1])], r: [spring(G.hand.r[0]), spring(G.hand.r[1])] }, tip, press: {}, lastHit: -1e9 }
  }

  const tick = (now: number) => {
    const L = loop.current
    L.raf = 0
    if (!L.visible || reducedMotion()) { L.last = 0; return }
    let dt = L.last ? Math.min(0.064, (now - L.last) / 1000) : 1 / 60
    L.last = now
    while (dt > 0) { const h = Math.min(dt, 1 / 120); advance(h); dt -= h }
    draw(now, 1)
    L.raf = requestAnimationFrame(tick)
  }
  const start = () => { if (!loop.current.raf) loop.current.raf = requestAnimationFrame(tick) }

  // Every render: with reduced motion, snap to the goals and draw once; otherwise make sure the loop runs.
  useLayoutEffect(() => {
    if (!motion.current || reducedMotion()) { snap(); draw(performance.now(), 0) }
    if (!reducedMotion()) start()
  })

  useEffect(() => {
    if (!press || !motion.current || reducedMotion()) return
    const now = performance.now()
    motion.current.press[press.slot] = now
    motion.current.lastHit = now
  }, [press?.n]) // eslint-disable-line react-hooks/exhaustive-deps

  // Pause while scrolled out of view; rAF already pauses in background tabs.
  useEffect(() => {
    const L = loop.current
    const io = L.svg && typeof IntersectionObserver === 'function'
      ? new IntersectionObserver(([e]) => { L.visible = e.isIntersecting; if (L.visible) start() })
      : undefined
    if (io && L.svg) io.observe(L.svg)
    return () => { io?.disconnect(); cancelAnimationFrame(L.raf); L.raf = 0 }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const hand = (side: Side) => {
    const digits = SLOTS[side]
    return (
      <g key={side} className="hand">
        <g className="hand-shade">{digits.map((s) => <ellipse key={s} ref={ref(s + 's')} />)}</g>
        {/* Outline pass: one wide stroke under the skin pass leaves a single outline around the whole hand. */}
        <g className="hand-line" filter={`url(#hs${uid})`}>
          {digits.map((s) => <path key={s} ref={ref(s + 'l')} />)}
          <path ref={ref(side + 'palml')} />
        </g>
        <g className="hand-fill">
          {digits.map((s) => {
            const f = slotFinger(s), score = s[1] === 't' ? undefined : scores?.[f]
            return (
              <g key={s} className={`finger${on.has(s) ? ' on' : ''}`} style={{ '--fc': fingerVar(f), ...(score !== undefined && { '--fill': `${15 + score * 0.7}%` }) } as React.CSSProperties}>
                <linearGradient id={`g${s}${uid}`} ref={ref(s + 'g')} gradientUnits="userSpaceOnUse">
                  <stop offset="0" className="s0" /><stop offset=".5" className="s0" /><stop offset="1" className="s1" />
                </linearGradient>
                <path ref={ref(s + 'f')} fill={`url(#g${s}${uid})`} />
              </g>
            )
          })}
          <path className="palm" ref={ref(side + 'palmf')} fill={`url(#pg${uid})`} />
          <g className="hand-soft">
            <path className="tendons" ref={ref(side + 'tendons')} />
            <path className="heads" ref={ref(side + 'heads')} />
            {digits.map((s) => <path key={s} className="ridge" ref={ref(s + 'h')} strokeWidth={(s[1] === 't' ? THUMB_W : BONES[s[1] as keyof typeof BONES].w) * 0.26} />)}
          </g>
          {digits.map((s) => {
            const f = slotFinger(s), score = s[1] === 't' ? undefined : scores?.[f]
            return (
              <g key={s} className={`finger${on.has(s) ? ' on' : ''}`} style={{ '--fc': fingerVar(f) } as React.CSSProperties}>
                <path className="crease" ref={ref(s + 'c')} />
                <path className="nail" ref={ref(s + 'n')} />
                {score !== undefined && <text className="score" textAnchor="middle" ref={ref(s + 't')}>{score}</text>}
              </g>
            )
          })}
        </g>
      </g>
    )
  }

  return (
    <g className={`hands${faded ? ' faded' : ''}`} aria-hidden ref={(el) => { loop.current.svg = el }}>
      <defs>
        <filter id={`hs${uid}`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#000" floodOpacity="0.35" />
        </filter>
        <radialGradient id={`pg${uid}`} cx=".5" cy=".42" r=".55">
          <stop offset="0" className="p0" /><stop offset="1" className="s0" />
        </radialGradient>
      </defs>
      {hand('l')}{hand('r')}
    </g>
  )
}

interface Props {
  layout: Layout
  /** key to reach for (null: hands rest) */
  target?: { key: Key; shift: boolean } | null
  assist?: Assist
  /** last key pressed, for the flash; `n` changes on every press */
  hit?: { id: string; n: number; ok: boolean } | null
  /** which thumb takes the space bar: the hand that did not type the previous letter */
  spaceHand?: Side
  labels?: boolean
  keyboard?: boolean
  /** Finger Mastery view: 0-100 per finger, drawn as fill strength and a number */
  scores?: Record<Finger, number>
  label?: string
}

export function KeyStage({ layout, target, assist = 'full', hit, spaceHand = 'r', labels = true, keyboard = true, scores, label }: Props) {
  const tr = useT()
  const geo = useMemo(() => geometry(layout), [layout])
  const t = target ? geo.rects.get(target.key.id) : undefined
  const active = target?.key.finger
  const hands = !!scores || assist === 'full' || assist === 'partial'
  const flowOpacity = assist === 'full' ? 1 : assist === 'partial' ? 0.35 : 0
  const reachF = !scores && assist === 'full' && t && active && active !== 'th' ? active : undefined
  // Shift is held by the little finger of the other hand.
  const modKey = target?.shift && active && active !== 'th'
    ? { key: geo.rects.get(active[0] === 'l' ? 'rshift' : 'lshift')!.key, finger: (active[0] === 'l' ? 'rp' : 'lp') as Finger }
    : undefined
  const tapper = hit ? geo.rects.get(hit.id)?.key.finger : undefined

  const center = (r: Rect): Pt => [r.cx, r.cy]
  const goals = ((): Goals => {
    const g = { hand: {}, tip: {}, lift: {} } as Goals
    const modGoal = !scores && assist === 'full' && modKey ? geo.rects.get(modKey.key.id) : undefined
    for (const side of ['l', 'r'] as Side[]) {
      // The whole hand moves part of the way towards a reach (so the other fingers lift off with it),
      // and further if the finger could not reach otherwise.
      let shift: Pt = [0, 0]
      const stretch = (f: Finger, T: Pt) => {
        const [kx, ky] = geo.knuckle[f], e = fitReach([kx + shift[0], ky + shift[1]], T, reach(BONES[f[1] as keyof typeof BONES].L) * 0.95)
        shift = [shift[0] + e[0], shift[1] + e[1]]
      }
      if (reachF && reachF[0] === side) {
        const [hx, hy] = center(geo.rects.get(HOME_IDS[reachF])!), [tx, ty] = center(t!)
        shift = [(tx - hx) * SHIFT, (ty - hy) * (ty > hy ? 0.5 : SHIFT)]
        stretch(reachF, [tx, ty])
      }
      if (modGoal && modKey!.finger[0] === side) stretch(modKey!.finger, center(modGoal))
      g.hand[side] = shift
      const lifted = Math.min(5, Math.hypot(shift[0], shift[1]) * 0.12)
      for (const f of SIDE_FINGERS[side]) {
        const goal = reachF === f ? t : modGoal && modKey!.finger === f ? modGoal : undefined
        const [hx, hy] = center(geo.rects.get(HOME_IDS[f])!)
        g.tip[f as Slot] = goal ? center(goal) : [hx + shift[0] * 0.85, hy + shift[1] * 0.85]
        g.lift[f as Slot] = goal ? 0 : lifted
      }
      const [tx, ty] = geo.knuckle[`tt${side}`]
      g.tip[`${side}t`] = [tx + shift[0] * 0.7, ty + shift[1] * 0.7]
      g.lift[`${side}t`] = 0
    }
    return g
  })()
  const on = new Set<Slot>()
  if (active === 'th') on.add(`${spaceHand}t`)
  else if (active) on.add(active as Slot)
  if (modKey) on.add(modKey.finger as Slot)
  const press = hit && tapper ? { slot: (tapper === 'th' ? `${spaceHand}t` : tapper) as Slot, n: hit.n } : null

  // FingerFlow: dotted arc from the finger's home key to the target, bulging away from the hand.
  let flow: React.ReactNode = null
  if (t && active && active !== 'th' && flowOpacity > 0) {
    const home = geo.rects.get(HOME_IDS[active])!
    if (home.key.id === t.key.id) {
      flow = <circle className="flow-home" cx={t.cx} cy={t.cy} r={U * 0.42} style={{ '--fc': fingerVar(active), opacity: flowOpacity } as React.CSSProperties} />
    } else {
      const mx = (home.cx + t.cx) / 2, my = (home.cy + t.cy) / 2
      const side = active[0] === 'l' ? -1 : 1
      const d = `M${home.cx} ${home.cy} Q${mx + side * 14} ${my - 6} ${t.cx} ${t.cy}`
      flow = (
        <g className="flow" style={{ '--fc': fingerVar(active), opacity: flowOpacity } as React.CSSProperties}>
          <circle cx={home.cx} cy={home.cy} r={4} />
          <path d={d} />
        </g>
      )
    }
  }

  const hitRect = hit && geo.rects.get(hit.id)
  return (
    <svg className={`stage-svg${keyboard ? '' : ' hands-only'}`} viewBox={!keyboard ? `0 40 ${W} ${H - 40}` : `${-PAD} ${-PAD} ${W + 2 * PAD} ${(hands ? H : 5 * U + PAD) + PAD}`} role="img"
      aria-label={label ?? (target ? tr('Press {key} with your {finger}{shift}', { key: target.key.label, finger: tr(FINGER_NAMES[target.key.finger]), shift: target.shift ? ` ${tr('while holding Shift')}` : '' }) : tr('Keyboard with hands on the home row'))}>
      {keyboard && (
        <g className="kb" lang={layout.id === 'arabic' ? 'ar' : undefined}>
          <rect className="kb-case" x={-PAD + 2} y={-PAD + 2} width={W + 2 * PAD - 4} height={5 * U + 2 * PAD - 4} rx={14} />
          {[...geo.rects.values()].map((r) => {
            const { x, y, w, cx, cy, key } = r
            const isTarget = t?.key.id === key.id || modKey?.key.id === key.id
            const zone = assist === 'full' && labels && !(r.mod && key.finger === 'th')
            const big = [...key.label].length === 1
            const second = !r.mod && big && key.chars[1] && key.chars[1] !== key.label.toUpperCase() && !/\p{M}/u.test(key.chars[1]) ? key.chars[1] : ''
            return (
              <g key={key.id} className={`k${isTarget ? ' target' : ''}${zone ? ' zone' : ''}${r.mod ? ' mod' : ''}${hit?.id === key.id ? ` press${hit.n % 2}` : ''}`}
                style={{ '--fc': fingerVar(modKey?.key.id === key.id ? modKey.finger : key.finger) } as React.CSSProperties}>
                <path className="cap-side" d={capPath(r, 0)} />
                <path className="cap-top" d={capPath(r, 1)} />
                {labels && key.label !== 'space' && (big
                  ? <text x={cx} y={second ? cy + 7 : cy + 2} textAnchor="middle">{key.label}</text>
                  : <text x={r.iso ? x + w - 8 : x + 8} y={cy + 1} textAnchor={r.iso ? 'end' : 'start'} className="small">{key.label}</text>)}
                {labels && second && <text x={cx} y={cy - 6} textAnchor="middle" className="second">{second}</text>}
                {(key.id === HOME_IDS.li || key.id === HOME_IDS.ri) && <rect className="nub" x={cx - 5} y={cy + 8} width={10} height={2} rx={1} />}
              </g>
            )
          })}
          {hitRect && <path key={hit.n} className={`hit${hit.ok ? '' : ' bad'}`} d={capPath(hitRect, 1)} />}
        </g>
      )}
      {hands && <Hands geo={geo} goals={goals} on={on} press={press} scores={scores} faded={assist === 'partial' && !scores} />}
      {flow}
    </svg>
  )
}

/** Coloured dot + finger name, the text twin of the hands. */
export function FingerTag({ finger, shift }: { finger: Finger; shift?: boolean }) {
  const t = useT()
  const other = finger[0] === 'l' ? 'right' : 'left'
  return (
    <span className="finger-tag">
      <i style={{ background: fingerVar(finger) }} aria-hidden />{t(FINGER_NAMES[finger])}{shift && <> + Shift <small>({t('{side} pinky', { side: t(other) })})</small></>}
    </span>
  )
}
