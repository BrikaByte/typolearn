import { useRef, useState } from 'react'
import { LAYOUTS } from '../content/keyboards.ts'
import { BOOKS } from '../content/books.ts'
import { LANGUAGES } from '../content/types.ts'
import { getData, replaceData, resetAll, setSettings, useData, type Settings as S } from '../stats/store.ts'
import { UI_LANGS, useT } from './i18n.ts'
import { keySound } from './sound.ts'

export const THEMES = ['midnight', 'paper', 'minimal', 'sepia', 'forest', 'dusk', 'terminal', 'contrast']

type Opt = [string, string]
const opts = (...xs: string[]): Opt[] => xs.map((x) => [x, x[0].toUpperCase() + x.slice(1)])
const Label = ({ id, label, hint }: { id?: string; label: string; hint?: string }) => (
  <span className="setting-label"><span id={id}>{label}</span>{hint && <small>{hint}</small>}</span>
)

export function Settings() {
  const { settings } = useData()
  const t = useT()
  const [note, setNote] = useState('')
  const file = useRef<HTMLInputElement>(null)

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify(getData())], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `typolearn-${new Date().toISOString().slice(0, 10)}.json`
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 0)
    setNote(t('Backup downloaded'))
  }

  const importBackup = async (f: File) => {
    if (!confirm(t('Replace all progress in this browser with the backup? Export the current data first if you might want it back.'))) return
    try {
      replaceData(JSON.parse(await f.text()))
      setNote(t('Backup restored'))
    } catch {
      setNote(t('That file is not a Typolearn backup'))
    }
  }

  const pick = <K extends keyof S>(key: K, label: string, options: Opt[], parse: (v: string) => S[K] = (v) => v as S[K], hint?: string) => (
    <div className="setting">
      <Label id={`l-${key}`} label={t(label)} hint={hint && t(hint)} />
      <div className="seg" role="radiogroup" aria-labelledby={`l-${key}`}>
        {options.map(([v, l]) => (
          <button key={v} role="radio" aria-checked={String(settings[key]) === v} className={String(settings[key]) === v ? 'on' : ''}
            onClick={() => { setSettings({ [key]: parse(v) } as Partial<S>); if (key === 'sound' && (v === 'click' || v === 'soft')) keySound(v, true, settings.volume) }}>{t(l)}</button>
        ))}
      </div>
    </div>
  )
  const toggle = (key: keyof S, label: string, hint?: string) => (
    <label className="setting check">
      <Label label={t(label)} hint={hint && t(hint)} />
      <input type="checkbox" checked={Boolean(settings[key])} onChange={(e) => setSettings({ [key]: e.target.checked })} />
    </label>
  )
  const num = (key: keyof S, label: string, min: number, max: number, hint?: string) => (
    <label className="setting">
      <Label label={t(label)} hint={hint && t(hint)} />
      <input type="number" min={min} max={max} value={Number(settings[key])}
        onChange={(e) => { const v = Number(e.target.value); if (v >= min && v <= max) setSettings({ [key]: v }) }} />
    </label>
  )

  return (
    <section aria-labelledby="settings-h" className="settings">
      <header className="page-head">
        <div>
          <h1 id="settings-h">{t('Settings')}</h1>
          <p className="lead">{t('Saved in this browser as you change them.')}</p>
        </div>
      </header>

      <h2 className="section-h">{t('Appearance')}</h2>
      <label className="setting">
        <Label label={t('Interface language')} hint={t('Translates the interface only; your typing content stays in its own language')} />
        <select value={settings.uiLang} onChange={(e) => setSettings({ uiLang: e.target.value })}>
          {Object.entries(UI_LANGS).map(([id, name]) => <option key={id} value={id} lang={id}>{name}</option>)}
        </select>
      </label>
      <div className="setting">
        <Label id="l-theme" label={t('Theme')} />
        <div className="themes" role="radiogroup" aria-labelledby="l-theme">
          {THEMES.map((name) => (
            <button key={name} data-theme={name} role="radio" aria-checked={settings.theme === name} className={`swatch${settings.theme === name ? ' on' : ''}`} onClick={() => setSettings({ theme: name })}>
              <i /><span>{t(name[0].toUpperCase() + name.slice(1))}</span>
            </button>
          ))}
        </div>
      </div>
      {pick('font', 'Typing font', opts('mono', 'sans', 'serif', 'custom'))}
      {settings.font === 'custom' && (
        <label className="setting">
          <Label label={t('Font name')} hint={t('Any font installed on this device')} />
          <input type="text" value={settings.customFont} placeholder={t('e.g. Iosevka, Fira Code')} onChange={(e) => setSettings({ customFont: e.target.value })} />
        </label>
      )}
      <label className="setting">
        <Label label={t('Font size')} hint={`${settings.fontSize}px`} />
        <input type="range" min={16} max={40} value={settings.fontSize} onChange={(e) => setSettings({ fontSize: Number(e.target.value) })} />
      </label>
      {pick('caret', 'Caret', opts('line', 'block', 'underline', 'off'))}
      {toggle('smoothCaret', 'Smooth caret', 'The caret glides between letters')}
      {pick('errorStyle', 'Show mistakes as', [['text', 'Red text'], ['background', 'Highlight']])}
      {toggle('distractionFree', 'Distraction-free', 'Hide everything but the text while typing')}
      {toggle('reduceMotion', 'Reduce animations', 'Calmer caret, hands and transitions. Also follows your system setting')}

      <h2 className="section-h">{t('Typing sessions')}</h2>
      {pick('testMode', 'End a session when', [['passage', 'The passage is done'], ['time', 'Time runs out']])}
      {pick('stopOnError', 'Stop on error', [['off', 'Off'], ['letter', 'First wrong letter'], ['word', 'End of a wrong word']])}
      {pick('confidence', 'Backspace', [['off', 'Free'], ['on', 'Not past this word'], ['max', 'Not at all']])}
      {settings.testMode === 'time' && pick('duration', 'Time limit', [['15', '15s'], ['30', '30s'], ['60', '60s'], ['120', '2 min']], Number)}
      {settings.testMode === 'time' && num('duration', 'Custom time limit', 5, 3600, 'In seconds')}
      {pick('length', 'Passage length', opts('short', 'medium', 'long', 'full'))}
      {toggle('adaptive', 'Adaptive difficulty', 'Your level in each category rises after 5 fast, accurate sessions and drops if accuracy falls')}
      {toggle('autoIndent', 'Auto-indent code', 'Enter types the next line’s indentation')}
      <label className="setting">
        <Label label={t('Daily passage language')} hint={t('For the book in Challenge of the day')} />
        <select value={settings.dailyLang} onChange={(e) => setSettings({ dailyLang: e.target.value })}>
          <option value="auto">{t('The one you practise most')}</option>
          {Object.keys(LANGUAGES).filter((l) => BOOKS.some((b) => b.lang === l)).map((l) => <option key={l} value={l}>{LANGUAGES[l].native}</option>)}
        </select>
      </label>
      <label className="setting">
        <Label label={t('Keyboard layout')} hint={t('Used by the heatmap and the Academy')} />
        <select value={settings.layout} onChange={(e) => setSettings({ layout: e.target.value })}>
          <option value="auto">{t('Match the language')}</option>
          {Object.values(LAYOUTS).map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
      </label>
      {toggle('showKeymap', 'Show the keyboard while typing', 'Highlights the next key and the finger to use. Turn it off for a screen with only the text.')}

      <h2 className="section-h">{t('Random words')}</h2>
      <p className="muted small">{t('Used by the Words shelf and Quick start.')}</p>
      {toggle('punctuation', 'Punctuation', 'Add sentence punctuation to random words')}
      {toggle('numbers', 'Numbers', 'Mix in numbers, some with a decimal')}
      {toggle('capitals', 'Random capitals', 'Capitalise some words at random (master style)')}

      <h2 className="section-h">{t('Sound')}</h2>
      {pick('sound', 'Key sounds', opts('off', 'click', 'soft'))}
      {pick('ambient', 'Background sound', [['off', 'Off'], ['brown', 'Brown noise'], ['rain', 'Rain']])}
      <label className="setting">
        <Label label={t('Volume')} />
        <input type="range" min={0} max={1} step={0.05} value={settings.volume} onChange={(e) => setSettings({ volume: Number(e.target.value) })} />
      </label>

      <h2 className="section-h">{t('After a session')}</h2>
      {toggle('showLearning', 'Explanations and questions', 'What the code and commands do, and comprehension questions after a book excerpt')}
      {toggle('showQuiz', 'Comprehension questions', 'After you finish a book excerpt')}

      <h2 className="section-h">{t('Goals')}</h2>
      {num('dailyGoalMinutes', 'Daily goal', 1, 240, 'Minutes of typing a day')}
      {num('weeklyAlgoGoal', 'Algorithms per week', 0, 50, '0 turns this goal off')}
      {num('weeklyPassageGoal', 'Book passages per week', 0, 200, '0 turns this goal off')}

      <h2 className="section-h">{t('Your data')}</h2>
      <p className="muted">{t('Everything is stored in this browser. Nothing is sent anywhere.')}</p>
      <div className="row">
        <button onClick={exportBackup}>{t('Export backup')}</button>
        <button onClick={() => file.current?.click()}>{t('Import backup')}</button>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => {
          const f = e.target.files?.[0]
          e.target.value = ''
          if (f) void importBackup(f)
        }} />
        <button className="danger" onClick={() => confirm(t('Delete all sessions, progress, bookmarks and settings? This cannot be undone.')) && resetAll()}>{t('Reset all data')}</button>
        {note && <span className="muted" role="status">{note}</span>}
      </div>
    </section>
  )
}
