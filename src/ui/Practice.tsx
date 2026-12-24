import { useMemo, useState } from 'react'
import { BOOKS } from '../content/books.ts'
import { ALGORITHMS, KEYWORDS } from '../content/code.ts'
import { algoRun, bookRun, shellRun, type Run } from '../content/runs.ts'
import { pool } from '../content/pools.ts'
import { SHELL } from '../content/linux.ts'
import { CODE_LANGS, LANGUAGES, type CodeLang } from '../content/types.ts'
import { buildDrill, CATEGORY_LABELS, DRILL_SIZE, recommendLevel, topWords, weakest, weaknessScorer } from '../stats/analysis.ts'
import { getData, useData } from '../stats/store.ts'
import type { Play } from './App.tsx'
import { cap, useT } from './i18n.ts'
import { textLang } from './launch.ts'

const show = (k: string) => k.replace(/ /g, '␣').replace(/\n/g, '↵').replace(/\t/g, '⇥')

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)

export function Practice({ play }: { play: Play }) {
  const t = useT()
  const { profiles, sessions } = useData()
  const options = [...Object.keys(LANGUAGES), ...(Object.keys(CODE_LANGS) as CodeLang[]).map((l) => `code:${l}`)]
  const [lang, setLang] = useState(textLang)
  const code = lang.startsWith('code:') ? (lang.slice(5) as CodeLang) : undefined
  const profile = profiles[lang]
  const mine = sessions.filter((s) => s.lang === lang)
  const level = recommendLevel(mine, !!code)
  const words = useMemo(() => pool(lang), [lang])
  const score = useMemo(() => (profile ? weaknessScorer(profile) : null), [profile])
  const label = code ? CODE_LANGS[code] : LANGUAGES[lang]?.name ?? lang

  const drill = (): Run => {
    const p = getData().profiles[lang]
    const lvl = recommendLevel(getData().sessions.filter((s) => s.lang === lang), !!code)
    const size = DRILL_SIZE[lvl]
    return {
      mode: 'drill', lang, code, difficulty: lvl, title: t('{name} drill', { name: label }), subtitle: p ? t('built from your weak spots') : t('warm-up: no data yet'),
      text: buildDrill(p, words, code ? Math.round(size / 4) : size, code ? '\n' : ' '),
    }
  }

  const suggestion = useMemo(() => {
    if (code === 'bash') {
      const best = SHELL.find((e) => e.difficulty === level) ?? SHELL[0]
      return { title: best.title, run: () => shellRun(best) }
    }
    if (code) {
      const cands = ALGORITHMS.filter((a) => a.code[code] && a.difficulty === level)
      const best = cands.map((a) => ({ a, s: score ? score(a.code[code]!) : 0 })).sort((x, y) => x.s - y.s).at(-1)?.a
      return best && { title: best.title, run: () => algoRun(best, code) }
    }
    const cands = BOOKS.filter((b) => b.lang === lang)
    const best = cands.find((b) => b.difficulty === level) ?? cands[0]
    return best && { title: best.title, run: () => bookRun(best, getData().bookProgress[best.id] ?? 0, getData().settings.length) }
  }, [code, lang, level, profile])

  const recent = mine.slice(-10)
  const before = mine.slice(-20, -10)
  const trend = (k: 'wpm' | 'acc') => (before.length ? avg(recent.map((s) => s[k])) - avg(before.map((s) => s[k])) : null)

  const dWpm = Math.round(trend('wpm') ?? 0)
  const dAcc = Math.round((trend('acc') ?? 0) * 10) / 10

  return (
    <section aria-labelledby="practice-h">
      <h2 id="practice-h">{t('Smart drills')}</h2>
      <p className="muted">{t('Drills built from the keys, words and symbols you miss most. Recent sessions count more than old ones.')}</p>
      <div className="filters">
        <label><span>{t('Practise')}</span>
          <select value={lang} onChange={(e) => setLang(e.target.value)}>
            {options.map((o) => <option key={o} value={o}>{o.startsWith('code:') ? CODE_LANGS[o.slice(5) as CodeLang] : LANGUAGES[o].name}</option>)}
          </select>
        </label>
      </div>

      <div className="practice-actions">
        <button className="primary big-btn" onClick={() => play(drill(), drill)} disabled={!words.length}>{t('Start {name} drill', { name: label })}</button>
        {suggestion && <button onClick={() => play(suggestion.run())}>{t('Recommended: {title}', { title: suggestion.title })}</button>}
        <span className="muted">{t('Suggested level:')} <b className={`lvl lvl-${level}`}>{cap(t(level))}</b></span>
      </div>

      {!profile ? (
        <p className="muted">{t('No {lang} sessions yet. Type something in {lang} and your weak spots will show up here.', { lang: label })}</p>
      ) : (
        <div className="weak-grid">
          <Weak title={t('Keys')} items={weakest(profile.chars, 10).map((w) => [show(w.key), w.rate])} lang={code ? 'en' : lang} />
          <Weak title={t('Letter pairs')} items={weakest(profile.bigrams, 10).map((w) => [show(w.key), w.rate])} lang={code ? 'en' : lang} />
          <Weak title={code ? t('Tokens') : t('Words')} items={topWords(profile, 10).map((w) => [w, 0])} lang={code ? 'en' : lang} />
          <Weak title={t('Categories')} items={weakest(profile.cats, 8).map((w) => [t(CATEGORY_LABELS[w.key] ?? w.key), w.rate])} />
        </div>
      )}
      {trend('wpm') !== null && (
        <p className="muted">{t('Your last 10 compared with the 10 before: {speed}, {accuracy}.', { speed: dWpm ? t(dWpm > 0 ? '{n} wpm faster' : '{n} wpm slower', { n: Math.abs(dWpm) }) : t('the same speed'), accuracy: dAcc ? t(dAcc > 0 ? '{n} points more accurate' : '{n} points less accurate', { n: Math.abs(dAcc) }) : t('the same accuracy') })}</p>
      )}
      {code && <p className="muted small">{t('Code drills cover brackets, operators, semicolons and {words}… keywords.', { words: [...KEYWORDS[code]].slice(0, 4).join(', ') })}</p>}
    </section>
  )
}

function Weak({ title, items, lang }: { title: string; items: [string, number][]; lang?: string }) {
  const t = useT()
  return (
    <div className="weak">
      <h3>{title}</h3>
      {items.length === 0 ? <p className="muted small">{t('Nothing yet')}</p> : (
        <ul className="chips">
          {items.map(([k, rate]) => (
            <li key={k} className="chip" dir="auto" lang={lang} >
              {k}{rate > 0 && <small> {t('{n}% missed', { n: Math.round(rate * 100) })}</small>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
