import { useEffect, useRef } from 'react'

interface Props<T> {
  options: readonly (readonly [value: T, label: React.ReactNode])[]
  /** undefined, or a value not in the list: nothing is chosen */
  value: T | undefined
  onPick: (v: T) => void
  /** a tab strip instead of a radio group */
  tabs?: boolean
  className?: string
  /** extra attributes for one button */
  attrs?: (v: T) => React.ComponentProps<'button'> & { 'data-theme'?: string }
  'aria-label'?: string
  'aria-labelledby'?: string
}

/** One choice out of a few buttons, as a radio group or tabs. Tab stops once; the arrows, Home and End move and select. */
export function Choice<T extends string | number>({ options, value, onPick, tabs, className = 'seg', attrs, ...aria }: Props<T>) {
  const box = useRef<HTMLDivElement>(null)
  const at = options.findIndex(([v]) => v === value)
  // A strip that scrolls sideways must show the tab you are on.
  useEffect(() => { if (tabs) box.current?.children[at]?.scrollIntoView({ inline: 'center', block: 'nearest' }) }, [tabs, at])

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const here = [...e.currentTarget.children].indexOf(e.target as Element)
    const forward = getComputedStyle(e.currentTarget).direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
    const step = e.key === forward || e.key === 'ArrowDown' ? 1 : /^Arrow/.test(e.key) ? -1 : 0
    const to = e.key === 'Home' ? 0 : e.key === 'End' ? options.length - 1 : step ? (here + step + options.length) % options.length : -1
    if (to < 0 || e.ctrlKey || e.metaKey || e.altKey) return
    e.preventDefault()
    ;(e.currentTarget.children[to] as HTMLElement).focus()
    onPick(options[to][0])
  }

  return (
    <div ref={box} className={className} role={tabs ? 'tablist' : 'radiogroup'} onKeyDown={onKeyDown} {...aria}>
      {options.map(([v, label], i) => {
        const { className: extra = '', ...rest } = attrs?.(v) ?? {}
        return (
          <button key={v} role={tabs ? 'tab' : 'radio'} {...(tabs ? { 'aria-selected': i === at } : { 'aria-checked': i === at })}
            tabIndex={i === Math.max(0, at) ? 0 : -1} className={`${extra}${i === at ? ' on' : ''}`.trim()} onClick={() => onPick(v)} {...rest}>{label}</button>
        )
      })}
    </div>
  )
}
