import { useState } from 'react'
import { PROMPTS, PROMPT_TOPICS } from '../content/prompts.ts'
import { SHELL, SHELL_TOPICS } from '../content/linux.ts'
import { promptRun, shellRun } from '../content/runs.ts'
import { DIFFICULTIES, type Exercise } from '../content/types.ts'
import { useData } from '../stats/store.ts'
import type { Play } from './App.tsx'
import { Icon } from './Icon.tsx'
import { cap, useT } from './i18n.ts'
import { playExercise, playQuick, playRandom } from './launch.ts'
import { LevelControl } from './LevelControl.tsx'

const lengthOf = (e: Exercise) => (e.text.length < 300 ? 'short' : e.text.length < 700 ? 'medium' : 'long')

const KINDS = {
  prompt: { items: PROMPTS, topics: PROMPT_TOPICS, intro: 'Realistic prompts: headings, lists, code spans and line breaks, typed exactly as written.' },
  linux: { items: SHELL, topics: SHELL_TOPICS, intro: 'Commands, pipelines and scripts, with every space and symbol kept. Each one is explained when you finish. All examples are safe to run.' },
}

/** One browser for both exercise collections (Claude prompts, Linux & Bash). */
export function ExerciseBrowser({ kind, play }: { kind: 'prompt' | 'linux'; play: Play }) {
  const t = useT()
  const { sessions } = useData()
  const { items, topics, intro } = KINDS[kind]
  const [f, setF] = useState({ topic: '', difficulty: '', length: '' })
  const done = new Set(sessions.filter((s) => s.complete && s.mode === kind).map((s) => s.contentId))
  const list = items.filter((e) => (!f.topic || e.topic === f.topic) && (!f.difficulty || e.difficulty === f.difficulty) && (!f.length || lengthOf(e) === f.length))

  const select = (key: keyof typeof f, label: string, options: string[]) => (
    <label>
      <span>{t(label)}</span>
      <select value={f[key]} onChange={(e) => setF({ ...f, [key]: e.target.value })}>
        <option value="">{t('All')}</option>
        {options.map((o) => <option key={o} value={o}>{cap(t(o))}</option>)}
      </select>
    </label>
  )

  return (
    <section aria-labelledby={`${kind}-h`}>
      <h2 id={`${kind}-h`} className="sr-only">{kind === 'prompt' ? t('Prompts') : t('Linux & Bash')}</h2>
      <div className="lib-intro">
        <p className="muted">{t(intro)}</p>
        <LevelControl cat={kind} onQuick={() => playQuick(play, kind)} />
      </div>
      <div className="filters">
        {select('topic', 'Topic', topics)}
        {select('difficulty', 'Difficulty', [...DIFFICULTIES])}
        {select('length', 'Length', ['short', 'medium', 'long'].filter((l) => items.some((e) => lengthOf(e) === l)))}
        <button disabled={!list.length} onClick={() => playRandom(play, list, kind === 'prompt' ? promptRun : shellRun)}><Icon name="words" size={16} /> {t('Random')}</button>
        {(f.topic || f.difficulty || f.length) && <button className="ghost" onClick={() => setF({ topic: '', difficulty: '', length: '' })}>{t('Clear filters')}</button>}
        <span className="muted small filters-count">{t('{shown} of {total} · {done} done', { shown: list.length, total: items.length, done: items.filter((e) => done.has(e.id)).length })}</span>
      </div>
      {list.length === 0 && <p className="muted">{t('Nothing matches these filters.')}</p>}
      <ul className="cards">
        {list.map((e) => (
          <li key={e.id} className="card">
            <div className="card-head">
              <h3>{e.title}</h3>
              {done.has(e.id) && <span className="done-tag" title={t('completed')}><Icon name="check" size={14} /><span className="sr-only">{t('completed')}</span></span>}
            </div>
            <p className="tags"><span>{t(e.topic)}</span><span className={`lvl lvl-${e.difficulty}`}>{cap(t(e.difficulty))}</span><span>{cap(t(lengthOf(e)))} · {t('{n} lines', { n: e.text.split('\n').length })}</span></p>
            <pre className={`preview${kind === 'linux' ? ' mono' : ''}`} dir="ltr" aria-hidden>{e.text.split('\n').slice(0, 3).join('\n')}</pre>
            <div className="row"><button onClick={() => playExercise(play, e, kind)}>{t('Type it')}</button></div>
          </li>
        ))}
      </ul>
    </section>
  )
}
