import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { useT } from './i18n.ts'
import { niceTicks, smoothPath } from './chartMath.ts'

interface Props {
  values: number[]
  label: string
  unit: string
  /** label for each point (a date, "at 12s"), shown in the tooltip and under the first and last point */
  pointLabel?: (i: number) => string
  min?: number
  max?: number
  /** series colour, a theme variable: var(--accent) speed, var(--ok) accuracy, var(--f) consistency */
  color?: string
  /** optional reference line, e.g. a goal */
  target?: { value: number; label: string }
}

const H = 170
const PAD = { t: 20, r: 14, b: 22, l: 40 }

/** The one line chart used everywhere: one series (never two y-scales), round-number grid, average line,
 * hover/touch/arrow-key crosshair with the exact value. Drawn at the container's real pixel width. */
export function LineChart({ values, label, unit, pointLabel, min, max, color = 'var(--accent)', target }: Props) {
  const t = useT()
  const gid = 'cg' + useId().replace(/[^\w-]/g, '')
  const box = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(0) // 0 until measured: the first drawn frame already has the real width, so nothing animates in from a guess
  const [hover, setHover] = useState<number | null>(null)
  const n = values.length
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const fit = (px: number) => setW(Math.max(200, Math.round(px)))
    fit(el.clientWidth) // measure before first paint; the observer only tracks later resizes
    const ro = new ResizeObserver(([e]) => fit(e.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [n > 0]) // the plot (and its ref) only exists once there is data
  useEffect(() => setHover((h) => (h !== null && h >= n ? null : h)), [n])
  if (!n) return <div className="chart-empty">{t('{label}: not enough data yet', { label })}</div>

  const avg = values.reduce((a, b) => a + b, 0) / n
  const dataLo = Math.min(...values, target?.value ?? Infinity), dataHi = Math.max(...values, target?.value ?? -Infinity)
  // A flat series still gets a band around it, so the line sits mid-chart instead of on an edge.
  const flat = dataHi - dataLo < 1e-9 ? Math.max(1, Math.abs(dataHi) * 0.1) : 0
  const ticks = niceTicks(min ?? dataLo - flat, max ?? dataHi + flat).filter((v) => (min === undefined || v >= min) && (max === undefined || v <= max))
  const lo = Math.min(ticks[0], min ?? Infinity), hi = Math.max(ticks[ticks.length - 1], max ?? -Infinity)
  const iw = w - PAD.l - PAD.r, ih = H - PAD.t - PAD.b
  const x = (i: number) => PAD.l + (n === 1 ? iw / 2 : (i / (n - 1)) * iw)
  const y = (v: number) => PAD.t + ih - ((v - lo) / (hi - lo || 1)) * ih
  const pts = values.map((v, i) => [x(i), y(v)] as [number, number])
  const line = smoothPath(pts)
  const area = n > 1 ? `${line}L${f1(x(n - 1))},${PAD.t + ih}L${f1(x(0))},${PAD.t + ih}Z` : ''
  const fmt = (v: number) => `${Math.round(v)}${unit}`
  const pct = unit === '%'
  const dots = n <= 40 // every point is a dot on short series; long ones show only the active and latest point
  const pick = (clientX: number, el: Element) => {
    const r = el.getBoundingClientRect()
    setHover(n === 1 ? 0 : Math.max(0, Math.min(n - 1, Math.round(((clientX - r.left - PAD.l) / iw) * (n - 1)))))
  }
  const hv = hover ?? null
  const tipX = hv === null ? 0 : x(hv)
  const tipAlign = tipX < 90 ? 'start' : tipX > w - 90 ? 'end' : 'mid'

  return (
    <figure className="chart" style={{ '--c': color } as React.CSSProperties}
      aria-label={`${label}: ${n} ${n === 1 ? 'point' : 'points'}, latest ${fmt(values[n - 1])}, best ${fmt(Math.max(...values))}, average ${fmt(avg)}`}>
      <figcaption>
        <span>{label}</span>
        <span className="chart-legend">
          {n > 1 && <span><i className="sw-avg" />{t('average')} {fmt(avg)}</span>}
          {target && <span><i className="sw-target" />{target.label}</span>}
        </span>
      </figcaption>
      <div ref={box} className="chart-plot" tabIndex={0} role="img" aria-roledescription="chart"
        aria-label={hv === null ? undefined : `${fmt(values[hv])} ${pointLabel?.(hv) ?? ''}`}
        onPointerMove={(e) => pick(e.clientX, e.currentTarget)} onPointerDown={(e) => pick(e.clientX, e.currentTarget)}
        onPointerLeave={() => setHover(null)} onBlur={() => setHover(null)}
        onKeyDown={(e) => {
          const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
          if (!step) return
          e.preventDefault()
          setHover((h) => Math.max(0, Math.min(n - 1, (h ?? (step > 0 ? -1 : n)) + step)))
        }}>
        {w > 0 && <svg width={w} height={H} viewBox={`0 0 ${w} ${H}`} aria-hidden>
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--c)" stopOpacity=".28" />
              <stop offset="1" stopColor="var(--c)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {ticks.map((v) => (
            <g key={v} className="tick">
              <line x1={PAD.l} x2={w - PAD.r} y1={f1(y(v))} y2={f1(y(v))} className={v === lo ? 'base' : 'grid'} />
              <text x={PAD.l - 8} y={y(v) + 4} textAnchor="end">{v}{pct ? '%' : ''}</text>
            </g>
          ))}
          {!pct && unit.trim() && <text className="xlab" x={PAD.l - 8} y={8} textAnchor="end">{unit.trim()}</text>}
          {pointLabel && <>
            <text className="xlab" x={x(0)} y={H - 4} textAnchor={n === 1 ? 'middle' : 'start'}>{pointLabel(0)}</text>
            {n > 1 && <text className="xlab" x={x(n - 1)} y={H - 4} textAnchor="end">{pointLabel(n - 1)}</text>}
          </>}
          {area && <path className="area" d={area} fill={`url(#${gid})`} />}
          {n > 1 && <line className="avg" x1={PAD.l} x2={w - PAD.r} y1={f1(y(avg))} y2={f1(y(avg))} />}
          {target && <line className="target" x1={PAD.l} x2={w - PAD.r} y1={f1(y(target.value))} y2={f1(y(target.value))} />}
          {n > 1 && <path className="line" d={line} />}
          {hv !== null && <line className="cross" x1={f1(tipX)} x2={f1(tipX)} y1={PAD.t} y2={PAD.t + ih} />}
          {pts.map(([px, py], i) => (dots || i === n - 1 || i === hv) && (
            <circle key={i} className={`pt${i === hv ? ' on' : ''}`} cx={f1(px)} cy={f1(py)} r={i === hv ? 5 : n > 1 && dots ? 2.6 : 4} />
          ))}
        </svg>}
        {hv !== null && (
          <span className={`chart-tip ${tipAlign}`} style={{ left: tipX, top: Math.max(0, y(values[hv]) - 40) }}>
            <b>{fmt(values[hv])}</b>{pointLabel && <> · {pointLabel(hv)}</>}
          </span>
        )}
      </div>
    </figure>
  )
}

const f1 = (v: number) => v.toFixed(1)
