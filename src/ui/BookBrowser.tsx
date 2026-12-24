import { useMemo, useState } from 'react'
import { BOOKS } from '../content/books.ts'
import { bookRun, prepared, type Length } from '../content/runs.ts'
import { DIFFICULTIES, LANGUAGES, type Book } from '../content/types.ts'
import { setSettings, update, useData } from '../stats/store.ts'
import type { Play } from './App.tsx'
import { Icon } from './Icon.tsx'
import { cap, useT } from './i18n.ts'
import { playBook, playQuick, playRandom, textLang } from './launch.ts'
import { LevelControl } from './LevelControl.tsx'

const LENGTHS: [Length, string][] = [['short', 'Short'], ['medium', 'Medium'], ['long', 'Long'], ['full', 'Whole excerpt']]
const NO_FILTER = { lang: '', author: '', genre: '', difficulty: '', marked: false }
const uniq = (xs: string[]) => [...new Set(xs)].sort()

export function BookBrowser({ play }: { play: Play }) {
  const t = useT()
  const { settings, bookProgress, bookmarks, completedBooks } = useData()
  const [f, setF] = useState(() => ({ ...NO_FILTER, lang: textLang() }))
  const inLang = BOOKS.filter((b) => !f.lang || b.lang === f.lang)
  const totals = useMemo(() => Object.fromEntries(BOOKS.map((b) => [b.id, prepared(b).length])), [])
  const books = BOOKS.filter((b) =>
    (!f.lang || b.lang === f.lang) && (!f.author || b.author === f.author) && (!f.genre || b.genre === f.genre)
    && (!f.difficulty || b.difficulty === f.difficulty) && (!f.marked || bookmarks.includes(b.id)))

  const start = (b: Book, offset: number) => playBook(play, b, offset)
  const toggleMark = (id: string) =>
    update((d) => ({ bookmarks: d.bookmarks.includes(id) ? d.bookmarks.filter((x) => x !== id) : [...d.bookmarks, id] }))

  const pickFilter = (key: keyof typeof f, v: string) => {
    const next = { ...f, [key]: v }
    // A filter with no book in the new language would leave an empty list.
    if (key === 'lang' && v) for (const k of ['author', 'genre', 'difficulty'] as const) if (!BOOKS.some((b) => b.lang === v && b[k] === f[k])) next[k] = ''
    setF(next)
  }
  const select = (key: keyof typeof f, label: string, options: [string, string][]) => (
    <label>
      <span>{t(label)}</span>
      <select value={String(f[key])} onChange={(e) => pickFilter(key, e.target.value)}>
        <option value="">{t('All')}</option>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </label>
  )

  return (
    <section aria-labelledby="books-h">
      <h2 id="books-h" className="sr-only">{t('Books')}</h2>
      <div className="lib-intro">
        <p className="muted">{t('Public-domain passages. Type them, then check what you understood.')}</p>
        <LevelControl cat="book" onQuick={() => playQuick(play, 'book', f.lang || undefined)} />
      </div>
      <div className="filters">
        {select('lang', 'Language', Object.keys(LANGUAGES).filter((l) => BOOKS.some((b) => b.lang === l)).map((l) => [l, LANGUAGES[l].native]))}
        {select('author', 'Author', uniq(inLang.map((b) => b.author)).map((a) => [a, a]))}
        {select('genre', 'Genre', uniq(inLang.map((b) => b.genre)).map((g) => [g, t(g)]))}
        {select('difficulty', 'Difficulty', DIFFICULTIES.filter((d) => inLang.some((b) => b.difficulty === d)).map((d) => [d, cap(t(d))]))}
        <label className="check"><input type="checkbox" checked={f.marked} onChange={(e) => setF({ ...f, marked: e.target.checked })} /> {t('Bookmarked')}</label>
        <button disabled={!books.length} onClick={() => playRandom(play, books, (b) => bookRun(b, bookProgress[b.id] ?? 0, settings.length))}><Icon name="words" size={16} /> {t('Random')}</button>
        {(f.lang || f.author || f.genre || f.difficulty || f.marked) && <button className="ghost" onClick={() => setF(NO_FILTER)}>{t('Clear filters')}</button>}
      </div>
      <label className="setting-inline passage-length">
          <span>{t('Passage length')}</span>
          <select value={settings.length} onChange={(e) => setSettings({ length: e.target.value as Length })}>
            {LENGTHS.map(([v, l]) => <option key={v} value={v}>{t(l)}</option>)}
          </select>
      </label>

      {books.length === 0 && <p className="muted">{t('No book matches these filters.')}</p>}
      <ul className="cards">
        {books.map((b) => {
          const pos = bookProgress[b.id] ?? 0
          const pct = Math.round((pos / totals[b.id]) * 100)
          const marked = bookmarks.includes(b.id)
          return (
            <li key={b.id} className="card">
              <div className="card-head">
                <h3 dir="auto" lang={b.lang}>{b.title}</h3>
                <button className={`icon${marked ? ' on' : ''}`} onClick={() => toggleMark(b.id)} aria-pressed={marked} aria-label={marked ? t('Remove bookmark: {title}', { title: b.title }) : t('Bookmark {title}', { title: b.title })}>
                  <Icon name="star" filled={marked} />
                </button>
              </div>
              <p className="muted" dir="auto">{b.author}{b.year ? ` · ${b.year}` : ''}</p>
              <p className="tags">
                <span>{LANGUAGES[b.lang]?.name ?? b.lang}</span><span>{t(b.genre)}</span><span className={`lvl lvl-${b.difficulty}`}>{cap(t(b.difficulty))}</span>
                {completedBooks.includes(b.id) && <span className="done-tag"><Icon name="check" size={13} /> {t('read')}</span>}
              </p>
              {pos > 0 && <div className="mini-progress" title={t('{pct}% through', { pct })}><div style={{ width: `${pct}%` }} /></div>}
              <div className="row">
                {pos > 0 && <button onClick={() => start(b, pos)}>{t('Resume {pct}%', { pct })}</button>}
                <button className={pos > 0 ? 'ghost' : ''} onClick={() => start(b, 0)}>{pos > 0 ? t('From start') : t('Start')}</button>
                <a className="src" href={b.sourceUrl} target="_blank" rel="noreferrer">{t('Source')}</a>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
