import { useMemo, useState } from 'react'
import { LAYOUTS, keyIndex, layoutFor, type Key } from '../content/keyboards.ts'
import { pool } from '../content/pools.ts'
import { MODE_LABELS, type Mode, type Run } from '../content/runs.ts'
import { CODE_LANGS, LANGUAGES, type CodeLang } from '../content/types.ts'
import { buildDrill, weakest, type Counts } from '../stats/analysis.ts'
import { dayKey } from '../stats/goals.ts'
import { setSettings, useData, type Data } from '../stats/store.ts'
import type { Play } from './App.tsx'
import { tt, useT } from './i18n.ts'
import { favouriteCode, favouriteLang } from './launch.ts'

const SYMBOLS = [...'{}[]()<>;:|&$#@%^*_-+=/\\\'"`~!?,.']
const MIN_ATTEMPTS = 5 // fewer than this and a percentage would be noise
const RED_AT = 0.12 // miss rate drawn at full intensity

const isLang = (k: string) => !k.startsWith('mode:')
const sourceName = (k: string) =>
  k === 'all' ? 'All typing' : k.startsWith('mode:') ? MODE_LABELS[k.slice(5) as Mode] ?? k
    : k.startsWith('code:') ? CODE_LANGS[k.slice(5) as CodeLang] ?? k : LANGUAGES[k]?.name ?? k
const show = (c: string) => (c === ' ' ? 'space' : c === '\n' ? 'enter' : c === '\t' ? 'tab' : c)

function sum(list: (Counts | undefined)[]): Counts {
  const out: Counts = {}
  for (const c of list) for (const [k, [n, e]] of Object.entries(c ?? {})) out[k] = [(out[k]?.[0] ?? 0) + n, (out[k]?.[1] ?? 0) + e]
  return out
}

/** Counts for a source over the days in [from, to) days ago. */
function between(keyDays: Data['keyDays'], source: string, from: number, to: number): Counts {
  const lo = dayKey(Date.now() - to * 86400000), hi = dayKey(Date.now() - from * 86400000)
  return sum(Object.entries(keyDays).filter(([d]) => d > lo && d <= hi).flatMap(([, bySource]) =>
    Object.entries(bySource).filter(([k]) => (source === 'all' ? isLang(k) : k === source)).map(([, c]) => c)))
}

interface Stat { attempts: number; errors: number }
const keyStat = (counts: Counts, chars: string[]): Stat =>
  chars.reduce((s, c) => ({ attempts: s.attempts + (counts[c]?.[0] ?? 0), errors: s.errors + (counts[c]?.[1] ?? 0) }), { attempts: 0, errors: 0 })
const smoothed = (s: Stat) => s.errors / (s.attempts + 3)
const pct = (s: Stat) => (s.attempts >= MIN_ATTEMPTS ? `${Math.round((100 * s.errors) / s.attempts)}%` : '')

/** A drill of words or code lines that contain the key's characters, from the first pool with enough of them. */
function keyDrill(chars: string[], source: string): Run | null {
  const human = source === 'all' || source.startsWith('mode:') ? favouriteLang() : source
  const order = [human, `code:${favouriteCode()}`, 'code:bash', ...Object.keys(CODE_LANGS).map((l) => `code:${l}`)]
  for (const lang of [...new Set(order)]) {
    const items = pool(lang).filter((t) => chars.some((c) => t.includes(c)))
    if (items.length < 8) continue
    const code = lang.startsWith('code:') ? (lang.slice(5) as CodeLang) : undefined
    const profile = { chars: Object.fromEntries(chars.map((c) => [c, [1, 1]])) as Counts, bigrams: {}, words: {}, cats: {}, sessions: 1 }
    return {
      mode: 'drill', lang, code, title: tt('Key drill: {chars}', { chars: chars.filter((c) => c.trim()).join(' ') }), subtitle: sourceName(lang),
      text: buildDrill(profile, items, code ? 10 : 28, code ? '\n' : ' '),
    }
  }
  return null
}

export function Heatmap({ play }: { play: Play }) {
  const t = useT()
  const { profiles, keyDays, settings } = useData()
  const sources = ['all', ...Object.keys(profiles).filter(isLang).sort(), ...Object.keys(profiles).filter((k) => !isLang(k)).sort()]
  const [source, setSource] = useState('all')
  const [picked, setPicked] = useState<Key | null>(null)
  const counts = useMemo(() => (source === 'all' ? sum(Object.entries(profiles).filter(([k]) => isLang(k)).map(([, p]) => p.chars)) : profiles[source]?.chars ?? {}), [profiles, source])
  const bigrams = source === 'all' ? sum(Object.entries(profiles).filter(([k]) => isLang(k)).map(([, p]) => p.bigrams)) : profiles[source]?.bigrams ?? {}
  const recent = useMemo(() => between(keyDays, source, 0, 14), [keyDays, source])
  const before = useMemo(() => between(keyDays, source, 14, 42), [keyDays, source])

  const layoutId = settings.layout !== 'auto' && LAYOUTS[settings.layout] ? settings.layout : layoutFor(source === 'all' || !isLang(source) ? favouriteLang() : source)
  const layout = LAYOUTS[layoutId]
  const onKeyboard = keyIndex(layout)
  const others = Object.keys(counts).filter((c) => !onKeyboard(c) && !SYMBOLS.includes(c))
  const keys = layout.rows.flat().map((k) => ({ k, s: keyStat(counts, k.chars) })).filter((x) => x.s.attempts >= MIN_ATTEMPTS)
  const worst = keys.sort((a, b) => smoothed(b.s) - smoothed(a.s)).slice(0, 8)
  const improved = layout.rows.flat().map((k) => {
    const a = keyStat(before, k.chars), b = keyStat(recent, k.chars)
    return { k, delta: a.attempts >= 20 && b.attempts >= 20 ? a.errors / a.attempts - b.errors / b.attempts : 0 }
  }).filter((x) => x.delta > 0.005).sort((a, b) => b.delta - a.delta).slice(0, 5)

  if (!Object.keys(profiles).length) return <p className="muted">{t('Type a few sessions and your keyboard heatmap appears here.')}</p>

  const cell = (k: Key, s: Stat) => {
    const r = Math.min(1, smoothed(s) / RED_AT)
    const label = t('{key}: {rate}', { key: k.chars.map(show).join(' '), rate: s.attempts >= MIN_ATTEMPTS ? t('{pct} missed of {n}', { pct: pct(s), n: Math.round(s.attempts) }) : t('not enough data') })
    return (
      <button key={k.id} className={`key${picked?.id === k.id ? ' on' : ''}${s.attempts < MIN_ATTEMPTS ? ' empty' : ''}${r >= 0.66 ? ' hot' : ''}`}
        style={{ '--w': k.width, '--r': s.attempts >= MIN_ATTEMPTS ? r : 0 } as React.CSSProperties}
        onClick={() => setPicked(picked?.id === k.id ? null : k)} aria-label={label} aria-pressed={picked?.id === k.id}>
        <span className="key-label" lang={layoutId === 'arabic' ? 'ar' : undefined}>
          {k.chars[1] && k.chars[1] !== k.label.toUpperCase() && k.width === 1 && <small>{k.chars[1]}</small>}
          {k.label}
        </span>
        <span className="key-pct">{pct(s)}</span>
      </button>
    )
  }
  const detail = picked && (() => {
    const s = keyStat(counts, picked.chars), a = keyStat(before, picked.chars), b = keyStat(recent, picked.chars)
    const drillable = picked.chars.some((c) => c.trim())
    return (
      <div className="key-detail" role="region" aria-label={t('Key {key}', { key: picked.label })}>
        <b className="key-detail-chars" dir="ltr">{picked.chars.map(show).join('  ')}</b>
        <span>{s.attempts >= MIN_ATTEMPTS ? t('{pct} missed · {n} typed (recent sessions weigh more)', { pct: pct(s), n: Math.round(s.attempts) }) : t('Not enough data yet')}</span>
        {a.attempts >= 20 && b.attempts >= 20 && <span className="muted">{t('Days 15–42: {old}% → last 14 days: {now}%', { old: Math.round((100 * a.errors) / a.attempts), now: Math.round((100 * b.errors) / b.attempts) })}</span>}
        {drillable && <button className="primary" onClick={() => { const r = keyDrill(picked.chars, source); if (r) play(r, () => keyDrill(picked.chars, source)) }}>{t('Practise this key')}</button>}
      </div>
    )
  })()

  return (
    <div className="heatmap">
      <div className="filters">
        <label><span>{t('Typing from')}</span>
          <select value={source} onChange={(e) => (setSource(e.target.value), setPicked(null))}>
            {sources.map((k) => <option key={k} value={k}>{t(sourceName(k))}</option>)}
          </select>
        </label>
        <label><span>{t('Keyboard')}</span>
          <select value={settings.layout} onChange={(e) => setSettings({ layout: e.target.value })}>
            <option value="auto">{t('Auto ({name})', { name: LAYOUTS[layoutFor(favouriteLang())].name })}</option>
            {Object.values(LAYOUTS).map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
        </label>
        <div className="legend" aria-label={t('Colour scale: 0% to {n}% or more missed', { n: RED_AT * 100 })}>
          <span>0%</span><i aria-hidden /><span>{t('{n}%+ missed', { n: RED_AT * 100 })}</span>
        </div>
      </div>

      <div className="keyboard-scroll">
        <div className="keyboard" dir="ltr">
          {layout.rows.map((row, i) => <div key={i} className="krow">{row.map((k) => cell(k, keyStat(counts, k.chars)))}</div>)}
        </div>
      </div>
      {detail}

      <h3 className="section-h">{t('Programming symbols')}</h3>
      <div className="symbols" dir="ltr">
        {SYMBOLS.map((c) => {
          const k = { id: `sym-${c}`, chars: [c], label: c, width: 1, finger: 'th' as const }
          return cell(k, keyStat(counts, [c]))
        })}
      </div>

      <div className="two-col">
        <div>
          <h3 className="section-h">{t('Most missed keys')}</h3>
          {worst.length ? (
            <table className="t">
              <thead><tr><th scope="col">{t('Key')}</th><th scope="col">{t('Missed')}</th><th scope="col">{t('Typed')}</th></tr></thead>
              <tbody>{worst.map(({ k, s }) => <tr key={k.id}><th scope="row" dir="ltr">{k.chars.map(show).join(' ')}</th><td>{pct(s)}</td><td>{Math.round(s.attempts)}</td></tr>)}</tbody>
            </table>
          ) : <p className="muted small">{t('Not enough data yet.')}</p>}
        </div>
        <div>
          <h3 className="section-h">{t('Problem pairs')}</h3>
          <ul className="chips">{weakest(bigrams, 10).map((w) => <li key={w.key} className="chip" dir="auto">{w.key.replace(/ /g, '␣').replace(/\n/g, '↵')} <small>{Math.round(w.rate * 100)}%</small></li>)}</ul>
          {improved.length > 0 && (
            <>
              <h3 className="section-h">{t('Improving')} <small className="muted">{t('last 14 days vs the 4 weeks before')}</small></h3>
              <ul className="chips">{improved.map(({ k, delta }) => <li key={k.id} className="chip">{k.label} <small>−{(delta * 100).toFixed(1)} {t('pts')}</small></li>)}</ul>
            </>
          )}
          {others.length > 0 && (
            <>
              <h3 className="section-h">{t('Other characters')}</h3>
              <ul className="chips">
                {others.map((c) => ({ c, s: keyStat(counts, [c]) })).filter((x) => x.s.attempts >= MIN_ATTEMPTS).sort((a, b) => smoothed(b.s) - smoothed(a.s)).slice(0, 12)
                  .map(({ c, s }) => <li key={c} className="chip" dir="auto">{c} <small>{pct(s)}</small></li>)}
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
