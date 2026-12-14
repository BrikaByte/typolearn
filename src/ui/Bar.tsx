import { Icon } from './Icon.tsx'

export function Bar({ label, value, goal }: { label: string; value: number; goal: number }) {
  const p = Math.min(1, value / goal)
  return (
    <div className={`goal-bar${p >= 1 ? ' met' : ''}`}>
      <span>{p >= 1 && <Icon name="check" size={14} />} {label}</span>
      <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={goal} aria-valuenow={Math.round(value)}><div style={{ width: `${p * 100}%` }} /></div>
    </div>
  )
}
