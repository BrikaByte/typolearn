import type { IconName } from './Icon.tsx'

/** The Library's sections. Apart from Library.tsx so routing does not load that page. */
export const SHELVES: [id: string, label: string, icon: IconName][] = [
  ['words', 'Words', 'words'], ['books', 'Books', 'book'], ['code', 'Code', 'code'], ['prompts', 'Prompts', 'prompt'], ['shell', 'Linux & Bash', 'terminal'], ['custom', 'Custom', 'custom'],
]
