import { DIFFICULTIES } from '../content/types.ts'
import type { LevelCategory } from '../stats/levels.ts'
import { setCategoryLevel } from '../stats/record.ts'
import { useData } from '../stats/store.ts'
import { Icon } from './Icon.tsx'
import { useT } from './i18n.ts'

/** Your level in a category: moves by itself when adaptive difficulty is on; picking one sets it by hand. */
export function LevelControl({ cat, onQuick }: { cat: LevelCategory; onQuick?: () => void }) {
  const { levels, settings } = useData()
  const t = useT()
  const level = levels[cat]?.level ?? 'beginner'
  const lastAuto = levels[cat]?.history.at(-1)?.auto ?? true
  return (
    <div className="level-control">
      <div className="seg seg-sm" role="radiogroup" aria-label={t('Your level')}>
        {DIFFICULTIES.map((d) => (
          <button key={d} role="radio" aria-checked={level === d} className={level === d ? 'on' : ''} onClick={() => setCategoryLevel(cat, d)}>{t(d)}</button>
        ))}
      </div>
      <span className="muted small" title={settings.adaptive ? t('Moves up after 5 fast, accurate sessions at this level; down if accuracy drops') : t('Adaptive difficulty is off in Settings')}>
        {settings.adaptive ? (lastAuto ? t('adaptive') : t('set by you · adapts from here')) : t('fixed')}
      </span>
      {onQuick && <button className="primary" onClick={onQuick}><Icon name="play" size={14} /> {t('Start at my level')}</button>}
    </div>
  )
}
