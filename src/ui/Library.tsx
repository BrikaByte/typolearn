import type { Play } from './App.tsx'
import { BookBrowser } from './BookBrowser.tsx'
import { CodeBrowser } from './CodeBrowser.tsx'
import { Custom } from './Custom.tsx'
import { ExerciseBrowser } from './ExerciseBrowser.tsx'
import { Icon, type IconName } from './Icon.tsx'
import { useT } from './i18n.ts'
import { WordsBrowser } from './WordsBrowser.tsx'

export const SHELVES: [id: string, label: string, icon: IconName][] = [
  ['words', 'Words', 'words'], ['books', 'Books', 'book'], ['code', 'Code', 'code'], ['prompts', 'Prompts', 'prompt'], ['shell', 'Linux & Bash', 'terminal'], ['custom', 'Custom', 'custom'],
]

export function Library({ shelf, go, play }: { shelf: string; go: (shelf: string) => void; play: Play }) {
  const t = useT()
  return (
    <section aria-labelledby="library-h">
      <header className="page-head">
        <div>
          <h1 id="library-h">{t('Library')}</h1>
          <p className="lead">{t('Everything you can type: random words, public-domain books, real code, prompts, shell commands, or your own text.')}</p>
        </div>
      </header>
      <div className="tabs" role="tablist" aria-label={t('Library sections')}>
        {SHELVES.map(([id, label, icon]) => (
          <button key={id} role="tab" aria-selected={shelf === id} className={shelf === id ? 'on' : ''} onClick={() => go(id)}>
            <Icon name={icon} size={16} />{t(label)}
          </button>
        ))}
      </div>
      <div role="tabpanel" aria-label={t(SHELVES.find((s) => s[0] === shelf)?.[1] ?? '')}>
        {shelf === 'books' && <BookBrowser play={play} />}
        {shelf === 'words' && <WordsBrowser play={play} />}
        {shelf === 'code' && <CodeBrowser play={play} />}
        {shelf === 'prompts' && <ExerciseBrowser kind="prompt" play={play} />}
        {shelf === 'shell' && <ExerciseBrowser kind="linux" play={play} />}
        {shelf === 'custom' && <Custom play={play} />}
      </div>
    </section>
  )
}

