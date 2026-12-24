import { useState } from 'react'
import { ALGORITHMS, PATHS, algoById } from '../content/code.ts'
import { algoRun } from '../content/runs.ts'
import { CODE_LANGS, DIFFICULTIES, type Algorithm, type CodeLang } from '../content/types.ts'
import { useData } from '../stats/store.ts'
import type { Play } from './App.tsx'
import { Icon } from './Icon.tsx'
import { cap, useT } from './i18n.ts'
import { playList, playQuick, playRandom } from './launch.ts'
import { LevelControl } from './LevelControl.tsx'

export function CodeBrowser({ play }: { play: Play }) {
  const t = useT()
  const { completedAlgos } = useData()
  const [lang, setLang] = useState<CodeLang>('python')
  const [topic, setTopic] = useState('')
  const [difficulty, setDifficulty] = useState('')
  const has = (a: Algorithm) => !!a.code[lang]
  const list = ALGORITHMS.filter((a) => has(a) && (!topic || a.topic === topic) && (!difficulty || a.difficulty === difficulty))
  const done = (id: string) => completedAlgos.includes(`${id}:${lang}`)

  /** Plays `seq[i]`, then continues through the rest of the sequence. */
  const start = (seq: Algorithm[], i: number) => playList(play, seq, i, (a) => algoRun(a, lang))

  return (
    <section aria-labelledby="code-h">
      <h2 id="code-h" className="sr-only">{t('Code')}</h2>
      <div className="lib-intro">
        <p className="muted">{t('Type classic algorithms exactly, whitespace included, then read how they work.')}</p>
        <LevelControl cat="code" onQuick={() => playQuick(play, 'code')} />
      </div>
      <div className="filters">
        <label><span>{t('Language')}</span>
          <select value={lang} onChange={(e) => setLang(e.target.value as CodeLang)}>
            {(Object.keys(CODE_LANGS) as CodeLang[]).filter((l) => ALGORITHMS.some((a) => a.code[l])).map((l) => <option key={l} value={l}>{CODE_LANGS[l]} ({ALGORITHMS.filter((a) => a.code[l]).length})</option>)}
          </select>
        </label>
        <label><span>{t('Topic')}</span>
          <select value={topic} onChange={(e) => setTopic(e.target.value)}>
            <option value="">{t('All')}</option>
            {[...new Set(ALGORITHMS.map((a) => a.topic))].map((x) => <option key={x} value={x}>{t(x)}</option>)}
          </select>
        </label>
        <label><span>{t('Difficulty')}</span>
          <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
            <option value="">{t('All')}</option>
            {DIFFICULTIES.map((d) => <option key={d} value={d}>{cap(t(d))}</option>)}
          </select>
        </label>
        <button disabled={!list.length} onClick={() => playRandom(play, list, (a) => algoRun(a, lang))}><Icon name="words" size={16} /> {t('Random')}</button>
        {(topic || difficulty) && <button className="ghost" onClick={() => { setTopic(''); setDifficulty('') }}>{t('Clear filters')}</button>}
      </div>

      <h3 className="section-h">{t('Learning paths')}</h3>
      <ul className="paths">
        {PATHS.map((p) => {
          const steps = p.steps.map((id) => algoById(id)!).filter(has)
          if (!steps.length) return null
          const next = Math.max(0, steps.findIndex((a) => !done(a.id)))
          const n = steps.filter((a) => done(a.id)).length
          return (
            <li key={p.id} className="path">
              <div>
                <h4>{t(p.title)} <small className="muted">{n}/{steps.length}</small></h4>
                <p className="muted">{t(p.description)}</p>
                <ol className="steps">{steps.map((a) => <li key={a.id} className={done(a.id) ? 'done' : ''}>{a.title}</li>)}</ol>
              </div>
              <button onClick={() => start(steps, next)}>{n === steps.length ? t('Again') : n ? t('Continue') : t('Start')}</button>
            </li>
          )
        })}
      </ul>

      <h3 className="section-h">{t('All algorithms')}</h3>
      {list.length === 0 && <p className="muted">{t('Nothing matches in {lang}.', { lang: CODE_LANGS[lang] })}</p>}
      <ul className="cards">
        {list.map((a, i) => (
          <li key={a.id} className="card">
            <div className="card-head"><h4>{a.title}</h4>{done(a.id) && <span className="done-tag" title={t('completed in this language')}><Icon name="check" size={14} /><span className="sr-only">{t('completed')}</span></span>}</div>
            <p className="tags"><span>{t(a.topic)}</span><span className={`lvl lvl-${a.difficulty}`}>{cap(t(a.difficulty))}</span><span>{a.time}</span></p>
            <p className="muted small">{t('Also in {langs}', { langs: (Object.keys(a.code) as CodeLang[]).filter((l) => l !== lang).map((l) => CODE_LANGS[l]).join(', ') })}</p>
            <div className="row"><button onClick={() => start(list, i)}>{t('Type it')}</button></div>
          </li>
        ))}
      </ul>
    </section>
  )
}
