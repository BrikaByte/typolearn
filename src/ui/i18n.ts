// UI translation. The English string is the key, so an untranslated string falls back to English.
// Content (book excerpts, prompts, code, shell exercises) is never translated.
import { getData, useData } from '../stats/store.ts'

export const UI_LANGS = { en: 'English', fr: 'Français', ar: 'العربية', es: 'Español', de: 'Deutsch' } as const

export type Vars = Record<string, string | number>
type Dict = Record<string, string>

const DICTS: Record<string, Dict> = { en: {} }
const LOADERS: Record<string, () => Promise<Dict>> = {
  fr: () => import('./lang/fr.ts').then((m) => m.fr),
  ar: () => import('./lang/ar.ts').then((m) => m.ar),
  es: () => import('./lang/es.ts').then((m) => m.es),
  de: () => import('./lang/de.ts').then((m) => m.de),
}

/** Fetches a language once; false when that fails (offline, first visit) and the page stays in English. */
export async function loadLang(lang: string): Promise<boolean> {
  try { if (!DICTS[lang] && LOADERS[lang]) DICTS[lang] = await LOADERS[lang]() } catch { /* English */ }
  return lang in DICTS
}

/** The language the page is really in, for its direction, its lang attribute and its dates. */
export const shownLang = (lang: string) => (lang in DICTS ? lang : 'en')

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

/** Locale for dates and numbers: the interface language, with the same digits as the rest of the page. */
export const locale = () => { const l = shownLang(getData().settings.uiLang); return l === 'ar' ? 'ar-u-nu-latn' : l }
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** For label builders outside React (run titles, drills); reads the current setting. */
export const tt = (s: string, vars?: Vars) => translate(s, getData().settings.uiLang, vars)
