import { useEffect, useMemo, useRef, useState } from 'react'
import { estimateDifficulty, type Run } from '../content/runs.ts'
import { CODE_LANGS, LANGUAGES, type CodeLang } from '../content/types.ts'
import { direction, prepareText } from '../engine/text.ts'
import { getData, MAX_CUSTOM_TEXT, update, useData } from '../stats/store.ts'
import type { Play } from './App.tsx'
import { Choice } from './Choice.tsx'
import { locale, useT } from './i18n.ts'

// shortcut: "auto" only tells Arabic-script text from Latin text; pick the language explicitly for per-language stats.
const detect = (text: string) => (direction(text) === 'rtl' ? 'ar' : 'en')

export function Custom({ play }: { play: Play }) {
  const t = useT()
  const { custom } = useData()
  const [draft, setDraft] = useState(custom.text)
  const draftRef = useRef(draft)
  const dirty = useRef(false)
  draftRef.current = draft
  const set = (p: Partial<typeof custom>) => update((d) => ({ custom: { ...d.custom, ...p } }))
  const save = (text: string) => {
    dirty.current = false
    if (text !== getData().custom.text) set({ text })
  }
  const change = (text: string) => {
    dirty.current = true
    setDraft(text)
  }
  // Old records may predate the cap; do not overwrite a draft that is being typed.
  useEffect(() => { if (!dirty.current) setDraft(custom.text) }, [custom.text])
  // Save after a pause instead of serializing the whole store on every keystroke.
  useEffect(() => {
    if (draft === custom.text) return
    const id = setTimeout(() => save(draft), 500)
    return () => clearTimeout(id)
  }, [draft]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => save(draftRef.current), []) // eslint-disable-line react-hooks/exhaustive-deps

  const codeLang = (custom.code && custom.lang in CODE_LANGS ? custom.lang : 'python') as CodeLang
  const kind = custom.code ? 'code' : custom.multiline ? 'formatted' : 'prose'
  const text = useMemo(() => prepareText(draft, kind !== 'prose'), [draft, kind])
  const level = useMemo(() => estimateDifficulty(text), [text])

  const start = () => {
    save(draft)
    const lang = custom.code ? `code:${codeLang}` : custom.lang === 'auto' || !LANGUAGES[custom.lang] ? detect(text) : custom.lang
    const run: Run = { mode: 'custom', text, lang, code: custom.code ? codeLang : undefined, multiline: kind === 'formatted', title: t('Custom text'), difficulty: level }
    play(run, () => run)
  }

  return (
    <section aria-labelledby="custom-h">
      <h2 id="custom-h" className="sr-only">{t('Custom text')}</h2>
      <p className="muted">{t('Paste anything you want to practise. It stays in this browser only.')}</p>
      <div className="filters">
        <div className="filter-group">
          <span id="custom-kind">{t('Treat as')}</span>
          <Choice aria-labelledby="custom-kind" options={[['prose', t('Prose')], ['formatted', t('Formatted')], ['code', t('Code')]] as const} value={kind}
            onPick={(k) => set({ code: k === 'code', multiline: k === 'formatted', lang: k === 'code' ? 'python' : custom.code ? 'auto' : custom.lang })}
            attrs={(k) => ({ title: t({ prose: 'one flowing paragraph', formatted: 'keep line breaks and indentation', code: 'keep whitespace, highlight syntax' }[k]) })} />
        </div>
        <label><span>{t('Language')}</span>
          {custom.code ? (
            <select value={codeLang} onChange={(e) => set({ lang: e.target.value })}>
              {(Object.keys(CODE_LANGS) as CodeLang[]).map((l) => <option key={l} value={l}>{CODE_LANGS[l]}</option>)}
            </select>
          ) : (
            <select value={custom.lang} onChange={(e) => set({ lang: e.target.value })}>
              <option value="auto">{t('Auto')}</option>
              {Object.entries(LANGUAGES).map(([k, v]) => <option key={k} value={k}>{v.native}</option>)}
            </select>
          )}
        </label>
      </div>
      <textarea
        className="custom-text"
        value={draft}
        maxLength={MAX_CUSTOM_TEXT}
        onChange={(e) => change(e.target.value)}
        onBlur={() => save(draft)}
        dir={custom.code ? 'ltr' : 'auto'}
        spellCheck={false}
        rows={10}
        aria-label={t('Text to practise')}
        placeholder={t('Paste or type text here…')}
      />
      {draft.length >= MAX_CUSTOM_TEXT && <p className="muted small custom-limit" role="status">{t('Only the first {n} characters were kept.', { n: MAX_CUSTOM_TEXT.toLocaleString(locale()) })}</p>}
      <div className="row">
        <button className="primary" onClick={start} disabled={!text}>{t('Start')}</button>
        {text && <span className="muted">{t('{n} characters · estimated {level}', { n: [...text].length.toLocaleString(locale()), level: t(level) })}</span>}
      </div>
    </section>
  )
}
