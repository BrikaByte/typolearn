import { useRef, useState } from 'react'
import { LAYOUTS } from '../content/keyboards.ts'
import { BOOKS } from '../content/books.ts'
import { LANGUAGES } from '../content/types.ts'
import { replaceData, resetAll, setSettings, useData, type Settings as S } from '../stats/store.ts'
import { exportBackup } from './backup.ts'
import { Choice } from './Choice.tsx'
import { cap, loadLang, UI_LANGS, useT } from './i18n.ts'
import { keySound } from './sound.ts'

export const THEMES = ['midnight', 'paper', 'minimal', 'sepia', 'forest', 'dusk', 'terminal', 'contrast']

type Opt = [string, string]
const opts = (...xs: string[]): Opt[] => xs.map((x) => [x, cap(x)])
const Label = ({ id, label, hint }: { id?: string; label: string; hint?: string }) => (
  <span className="setting-label"><span id={id}>{label}</span>{hint && <small>{hint}</small>}</span>
)

/** Edits freely, then saves the nearest allowed value on Enter or when you leave the field. */
function NumberField({ value, min, max, onSave }: { value: number; min: number; max: number; onSave: (v: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null)
  const commit = () => {
    if (draft?.trim()) onSave(Math.min(max, Math.max(min, Math.round(Number(draft)))))
    setDraft(null)
  }
  return <input type="number" min={min} max={max} value={draft ?? value} onChange={(e) => setDraft(e.target.value)} onBlur={commit} onKeyDown={(e) => { if (e.key === 'Enter') commit() }} />
}

export function Settings() {
  const { settings } = useData()
  const t = useT()
  const [note, setNote] = useState('')
  const [langFailed, setLangFailed] = useState(false)
  const wantedLang = useRef('')
  const pickLang = async (uiLang: string) => {
    wantedLang.current = uiLang
    const loaded = await loadLang(uiLang)
    if (wantedLang.current !== uiLang) return // a later pick wins, however slow this one was
    setLangFailed(!loaded)
    if (loaded) setSettings({ uiLang })
  }
  const file = useRef<HTMLInputElement>(null)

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
      <Choice aria-labelledby={`l-${key}`} options={options.map(([v, l]) => [v, t(l)] as const)} value={String(settings[key])}
        onPick={(v) => { setSettings({ [key]: parse(v) } as Partial<S>); if (key === 'sound' && (v === 'click' || v === 'soft')) keySound(v, true, settings.volume) }} />
    </div>
  )
  const toggle = (key: keyof S, label: string, hint?: string, disabled = false) => (
    <label className="setting check">
      <Label label={t(label)} hint={hint && t(hint)} />
      <input type="checkbox" checked={Boolean(settings[key])} disabled={disabled} onChange={(e) => setSettings({ [key]: e.target.checked })} />
    </label>
  )
  const num = (key: keyof S, label: string, min: number, max: number, hint?: string) => (
    <label className="setting">
      <Label label={t(label)} hint={hint && t(hint)} />
      <NumberField value={Number(settings[key])} min={min} max={max} onSave={(v) => setSettings({ [key]: v })} />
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
        <Label label={t('Language')} hint={t('For the app and the texts it picks for you. You can still choose another in the Library')} />
        <select value={settings.uiLang} onChange={(e) => void pickLang(e.target.value)}>
          {Object.entries(UI_LANGS).map(([id, name]) => <option key={id} value={id} lang={id}>{name}</option>)}
        </select>
      </label>
      {langFailed && <p role="status">{t('That language could not be loaded. Check your connection, then pick it again.')}</p>}
      <div className="setting">
        <Label id="l-theme" label={t('Theme')} />
        <Choice className="themes" aria-labelledby="l-theme" value={settings.theme} onPick={(theme) => setSettings({ theme })}
          options={THEMES.map((name) => [name, <><i /><span>{t(cap(name))}</span></>] as const)} attrs={(name) => ({ 'data-theme': name, className: 'swatch' })} />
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
      {toggle('ghost', 'Race your fastest run', 'A second, faint caret replays it when you type the same text again')}
      {pick('errorStyle', 'Show mistakes as', [['text', 'Red text'], ['background', 'Highlight']])}
      {toggle('distractionFree', 'Distraction-free', 'Hide everything but the text while typing')}
      {toggle('reduceMotion', 'Reduce animations', 'Calmer caret, hands and transitions. Also follows your system setting')}

      <h2 className="section-h">{t('Typing sessions')}</h2>
      {pick('testMode', 'End a session when', [['passage', 'The passage is done'], ['time', 'Time runs out']])}
      {pick('stopOnError', 'Stop on error', [['off', 'Off'], ['letter', 'First wrong letter'], ['word', 'End of a wrong word']])}
      {pick('backspace', 'Backspace', [['on', 'Right words are locked'], ['off', 'Free'], ['max', 'Not at all']])}
      {settings.testMode === 'time' && pick('duration', 'Time limit', [['15', '15s'], ['30', '30s'], ['60', '60s'], ['120', '2 min']], Number)}
      {settings.testMode === 'time' && num('duration', 'Custom time limit', 5, 3600, 'In seconds')}
      {pick('length', 'Passage length', opts('short', 'medium', 'long', 'full'))}
      {toggle('adaptive', 'Adaptive difficulty', 'Your level in each category rises after 5 fast, accurate sessions and drops if accuracy falls')}
      {toggle('autoIndent', 'Auto-indent code', 'Enter types the next line’s indentation')}
      <label className="setting">
        <Label label={t('Daily passage language')} hint={t('For the book in Challenge of the day')} />
        <select value={settings.dailyLang} onChange={(e) => setSettings({ dailyLang: e.target.value })}>
          <option value="auto">{t('Same as the app')}</option>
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
      {toggle('capitals', 'Random capitals', 'Capitalise some words at random')}

      <h2 className="section-h">{t('Sound')}</h2>
      {pick('sound', 'Key sounds', opts('off', 'click', 'soft'))}
      {pick('ambient', 'Background sound', [['off', 'Off'], ['brown', 'Brown noise'], ['rain', 'Rain']])}
      <label className="setting">
        <Label label={t('Volume')} />
        <input type="range" min={0} max={1} step={0.05} value={settings.volume} onChange={(e) => setSettings({ volume: Number(e.target.value) })} />
      </label>

      <h2 className="section-h">{t('After a session')}</h2>
      {toggle('showLearning', 'Explanations and questions', 'What the code and commands do, and comprehension questions after a book excerpt')}
      {toggle('showQuiz', 'Comprehension questions', 'After you finish a book excerpt', !settings.showLearning)}

      <h2 className="section-h">{t('Goals')}</h2>
      {num('dailyGoalMinutes', 'Daily goal', 1, 240, 'Minutes of typing a day')}
      {num('weeklyAlgoGoal', 'Algorithms per week', 0, 50, '0 turns this goal off')}
      {num('weeklyPassageGoal', 'Book passages per week', 0, 200, '0 turns this goal off')}

      <h2 className="section-h">{t('Your data')}</h2>
      <p className="muted">{t('Everything is stored in this browser. Nothing is sent anywhere.')}</p>
      <div className="row">
        <button onClick={() => { exportBackup(); setNote(t('Backup downloaded')) }}>{t('Export backup')}</button>
        <button onClick={() => file.current?.click()}>{t('Import backup')}</button>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => {
          const f = e.target.files?.[0]
          e.target.value = ''
          if (f) void importBackup(f)
        }} />
        {note && <span className="muted" role="status">{note}</span>}
      </div>

      <div className="danger-zone">
        <h2 className="section-h">{t('Delete everything')}</h2>
        <p className="muted">{t('Removes every session, your progress, bookmarks and settings from this browser.')}</p>
        <button className="danger" onClick={() => confirm(t('Delete all sessions, progress, bookmarks and settings? This cannot be undone.')) && resetAll()}>{t('Reset all data')}</button>
      </div>
    </section>
  )
}
