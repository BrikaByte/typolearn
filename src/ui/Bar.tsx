import { Icon } from './Icon.tsx'
import { useT } from './i18n.ts'

export function Bar({ label, value, goal }: { label: string; value: number; goal: number }) {
  const t = useT()
  const p = Math.min(1, value / goal)
  return (
    <div className={`goal-bar${p >= 1 ? ' met' : ''}`}>
      <span>{p >= 1 && <Icon name="check" size={14} />} {label} <small className="muted">{t('{done} of {goal}', { done: Math.floor(value), goal })}</small></span>
      <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={goal} aria-valuenow={Math.floor(value)}><div style={{ width: `${p * 100}%` }} /></div>
    </div>
  )
}
