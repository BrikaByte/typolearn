// Input rules that run before a keystroke reaches the session: stop-on-error and backspace confidence.
import { matches } from './text.ts'

export type StopOnError = 'off' | 'letter' | 'word'
export type Confidence = 'off' | 'on' | 'max'

const boundary = (g: string) => g === ' ' || g === '\n' || g === '\t'

/** Start of the word that ends at `end` (exclusive). */
const wordStart = (typed: string[], end: number) => {
  let i = end
  while (i > 0 && !boundary(typed[i - 1])) i--
  return i
}

/** True when every character of the word before `end` matches the target. */
const wordOk = (typed: string[], target: string[], end: number) => {
  const start = wordStart(typed, end)
  return start === wordStart(target, end) && typed.slice(start, end).every((g, i) => matches(target[start + i], g))
}

/**
 * How far back 'on' lets you delete. Finished words that are right are locked; a wrong word, and
 * everything typed after it up to the next right word, stays open for fixing.
 */
export function lockEnd(typed: string[], target: string[]) {
  let lock = wordStart(typed, typed.length)
  for (let at = lock; at > 0;) {
    const end = at - 1, start = wordStart(typed, end) // the word before `at` and the space, tab or newline closing it
    if (!matches(target[end], typed[end]) || !wordOk(typed, target, end)) lock = start
    else if (start < end) break
    at = start < end ? start : end
  }
  return lock
}

export interface RuleResult { typed: string[]; blocked: boolean }

/**
 * `typed` is the textarea value, `prev` the last accepted text. Returns the text to accept
 * (possibly clamped) and whether a key was refused, so the caller can flash.
 */
export function applyRules(prev: string[], typed: string[], target: string[], stop: StopOnError, confidence: Confidence): RuleResult {
  let out = typed
  let blocked = false

  if (confidence !== 'off' && out.length < prev.length) {
    const floor = confidence === 'max' ? prev.length : lockEnd(prev, target)
    if (out.length < floor) {
      out = prev.slice(0, floor)
      blocked = true
    }
  }

  if (stop !== 'off') {
    let p = 0
    while (p < prev.length && p < out.length && prev[p] === out[p]) p++
    if (p === prev.length && out.length > prev.length) {
      for (let i = p; i < out.length; i++) {
        if (stop === 'letter' && !matches(target[i], out[i])) return { typed: out.slice(0, i), blocked: true }
        if (stop === 'word' && boundary(out[i]) && !(boundary(target[i]) && wordOk(out, target, i))) {
          return { typed: out.slice(0, i), blocked: true }
        }
      }
    }
  }

  return { typed: out, blocked }
}
