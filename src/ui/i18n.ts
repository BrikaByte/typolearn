// UI translation. The English string is the key, so an untranslated string falls back to English.
// Content (book excerpts, prompts, code, shell exercises) is never translated.
import { getData, useData } from '../stats/store.ts'
import { de } from './lang/de.ts'
import { es } from './lang/es.ts'
import { fr } from './lang/fr.ts'
import { ar } from './lang/ar.ts'

export const UI_LANGS = { en: 'English', fr: 'Français', ar: 'العربية', es: 'Español', de: 'Deutsch' } as const

export type Vars = Record<string, string | number>
type Dict = Record<string, string>

const DICTS: Record<string, Dict> = { en: {}, fr, ar, es, de }

/** Fills `{name}` placeholders; unknown placeholders are left alone. */
export function translate(s: string, lang: string, vars?: Vars): string {
  const out = DICTS[lang]?.[s] ?? s
  return vars ? out.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : out
}

/** For components: follows the interface-language setting. */
export function useT() {
  const { settings } = useData()
  return (s: string, vars?: Vars) => translate(s, settings.uiLang, vars)
}

/** For label builders outside React (run titles, drills); reads the current setting. */
export const tt = (s: string, vars?: Vars) => translate(s, getData().settings.uiLang, vars)
