import { useState } from 'react'
import { wordPool } from '../content/pools.ts'
import { LANGUAGES } from '../content/types.ts'
import { setSettings, useData } from '../stats/store.ts'
import type { Play } from './App.tsx'
import { useT } from './i18n.ts'
import { favouriteLang, playWords } from './launch.ts'
import { LevelControl } from './LevelControl.tsx'

const COUNTS = [10, 25, 50, 100]
const LANGS = Object.keys(LANGUAGES).filter((l) => wordPool(l).length >= 20)
// Monkeytype-style presets: expert adds punctuation and numbers, master adds random capitals.
const PRESETS = { plain: { punctuation: false, numbers: false, capitals: false }, expert: { punctuation: true, numbers: true, capitals: false }, master: { punctuation: true, numbers: true, capitals: true } }
type Preset = keyof typeof PRESETS

export function WordsBrowser({ play }: { play: Play }) {
  const t = useT()
  const { levels, settings } = useData()
  const level = levels.words?.level ?? 'beginner'
  const [lang, setLang] = useState(() => (LANGS.includes(favouriteLang()) ? favouriteLang() : LANGS[0] ?? 'en'))
  const [count, setCount] = useState(50)
  const opts = { punctuation: settings.punctuation, numbers: settings.numbers, capitals: settings.capitals }
  const preset = (Object.keys(PRESETS) as Preset[]).find((k) => JSON.stringify(PRESETS[k]) === JSON.stringify(opts))
  const poolSize = wordPool(lang, level).length

  return (
    <section aria-labelledby="words-h">
      <h2 id="words-h" className="sr-only">{t('Random words')}</h2>
      <div className="lib-intro">
        <p className="muted">{t('Random common words, Monkeytype-style: no passage to read ahead, just raw speed. Words come from the books in each language.')}</p>
        <LevelControl cat="words" />
      </div>
      <div className="filters">
        <label>
          <span>{t('Language')}</span>
          <select value={lang} onChange={(e) => setLang(e.target.value)}>
            {LANGS.map((l) => <option key={l} value={l}>{LANGUAGES[l].native}</option>)}
          </select>
        </label>
        <div className="filter-group">
          <span id="words-count">{t('Words per run')}</span>
          <div className="seg" role="radiogroup" aria-labelledby="words-count">
            {COUNTS.map((n) => (
              <button key={n} role="radio" aria-checked={count === n} className={count === n ? 'on' : ''} onClick={() => setCount(n)}>{n}</button>
            ))}
          </div>
        </div>
        <div className="filter-group">
          <span id="words-preset">{t('Word style')}</span>
          <div className="seg" role="radiogroup" aria-labelledby="words-preset">
            {(Object.keys(PRESETS) as Preset[]).map((k) => (
              <button key={k} role="radio" aria-checked={preset === k} className={preset === k ? 'on' : ''} onClick={() => setSettings(PRESETS[k])}>{t(k)}</button>
            ))}
          </div>
        </div>
        <label className="check"><input type="checkbox" checked={settings.punctuation} onChange={(e) => setSettings({ punctuation: e.target.checked })} /> {t('punctuation')}</label>
        <label className="check"><input type="checkbox" checked={settings.numbers} onChange={(e) => setSettings({ numbers: e.target.checked })} /> {t('numbers')}</label>
        <label className="check"><input type="checkbox" checked={settings.capitals} onChange={(e) => setSettings({ capitals: e.target.checked })} /> {t('capitals')}</label>
      </div>
      <div className="row">
        <button className="primary" disabled={!poolSize} onClick={() => playWords(play, lang, level, count, opts)}>{t('Start')}</button>
        <span className="muted">{t('{n} words at {level} level · pick a timer above the text (15s–2 min) for an endless stream', { n: poolSize, level: t(level) })}</span>
      </div>
    </section>
  )
}
