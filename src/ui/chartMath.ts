// Pure helpers for the shared LineChart (kept apart so node --test can run them).

/** About four round-number ticks covering lo..hi (1, 2, 2.5 or 5 times a power of ten apart). */
export function niceTicks(lo: number, hi: number): number[] {
  const raw = (hi - lo) / 4 || 1, mag = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw)!
  const out: number[] = []
  for (let v = Math.floor(lo / step) * step; v < hi + step - 1e-9; v += step) out.push(+v.toFixed(6))
  return out
}

/** Monotone cubic through the points (Fritsch-Carlson): smooth, but never overshoots a value or invents a peak. */
export function smoothPath(pts: [number, number][]): string {
  const n = pts.length, f = (v: number) => v.toFixed(1)
  if (n < 3) return pts.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)},${f(y)}`).join('')
  const s = pts.slice(1).map(([x, y], i) => (y - pts[i][1]) / (x - pts[i][0]))
  const m = pts.map((_, i) => (i === 0 ? s[0] : i === n - 1 ? s[n - 2] : s[i - 1] * s[i] <= 0 ? 0 : (s[i - 1] + s[i]) / 2))
  for (let i = 0; i < n - 1; i++) {
    if (s[i] === 0) { m[i] = m[i + 1] = 0; continue }
    const a = m[i] / s[i], b = m[i + 1] / s[i], h = a * a + b * b
    if (h > 9) { const k = 3 / Math.sqrt(h); m[i] = k * a * s[i]; m[i + 1] = k * b * s[i] }
  }
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`
  for (let i = 0; i < n - 1; i++) {
    const [[x0, y0], [x1, y1]] = [pts[i], pts[i + 1]], dx = (x1 - x0) / 3
    d += `C${f(x0 + dx)},${f(y0 + m[i] * dx)} ${f(x1 - dx)},${f(y1 - m[i + 1] * dx)} ${f(x1)},${f(y1)}`
  }
  return d
}
