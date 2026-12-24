import { DIFFICULTIES } from '../content/types.ts'
import type { LevelCategory } from '../stats/levels.ts'
import { setCategoryLevel } from '../stats/record.ts'
import { useData } from '../stats/store.ts'
import { Choice } from './Choice.tsx'
import { Icon } from './Icon.tsx'
import { cap, useT } from './i18n.ts'

/** Your level in a category: moves by itself when adaptive difficulty is on; picking one sets it by hand. */
export function LevelControl({ cat, onQuick }: { cat: LevelCategory; onQuick?: () => void }) {
  const { levels, settings } = useData()
  const t = useT()
  const level = levels[cat]?.level ?? 'beginner'
  const lastAuto = levels[cat]?.history.at(-1)?.auto ?? true
  return (
    <div className="level-control">
      <Choice className="seg seg-sm" aria-label={t('Your level')} options={DIFFICULTIES.map((d) => [d, cap(t(d))] as const)} value={level} onPick={(d) => setCategoryLevel(cat, d)} />
      <span className="muted small" title={settings.adaptive ? t('Moves up after 5 fast, accurate sessions at this level; down if accuracy drops') : t('Adaptive difficulty is off in Settings')}>
        {settings.adaptive ? (lastAuto ? t('Level adjusts to your results') : t('Set by you, then adjusts to your results')) : t('Level stays where you set it')}
      </span>
      {onQuick && <button className="primary" onClick={onQuick}><Icon name="play" size={14} /> {t('Start at my level')}</button>}
    </div>
  )
}
