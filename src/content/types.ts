export const DIFFICULTIES = ['beginner', 'intermediate', 'advanced', 'expert'] as const
export type Difficulty = (typeof DIFFICULTIES)[number]

/** Add a language here and any book tagged with it shows up in filters and stats. */
export const LANGUAGES: Record<string, { name: string; native: string }> = {
  en: { name: 'English', native: 'English' },
  fr: { name: 'French', native: 'Français' },
  ar: { name: 'Arabic', native: 'العربية' },
  es: { name: 'Spanish', native: 'Español' },
  de: { name: 'German', native: 'Deutsch' },
}

export interface Vocab {
  word: string
  definition: string
  /** keyed by language code */
  translations: Record<string, string>
  example: string
}

export interface Question { q: string; options: string[]; answer: number }

export interface Book {
  id: string
  title: string
  author: string
  year: number
  lang: string
  genre: string
  difficulty: Difficulty
  /** where the public-domain text comes from */
  source: string
  sourceUrl: string
  text: string
  vocab: Vocab[]
  questions: Question[]
}

export const CODE_LANGS = {
  python: 'Python', javascript: 'JavaScript', java: 'Java', c: 'C', cpp: 'C++', go: 'Go', rust: 'Rust', bash: 'Bash',
} as const
export type CodeLang = keyof typeof CODE_LANGS

export interface Algorithm {
  id: string
  title: string
  topic: string
  difficulty: Difficulty
  explanation: string
  concepts: string[]
  time: string
  space: string
  refs: { label: string; url: string }[]
  code: Partial<Record<CodeLang, string>>
}

export interface LearningPath { id: string; title: string; description: string; steps: string[] }

/** A self-contained typing exercise (Claude prompts, shell commands). Text keeps its line breaks. */
export interface Exercise {
  id: string
  title: string
  topic: string
  difficulty: Difficulty
  text: string
  /** shown after completion */
  explanation?: string
  /** [fragment, what it does], shown after completion */
  breakdown?: [string, string][]
}
