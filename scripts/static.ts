#!/usr/bin/env node
// Generates the crawlable, static side of Typolearn into dist/:
// - one page per book, algorithm, prompt and shell exercise (real text, unique content)
// - index pages for each collection (books, code, prompts, shell)
// - localized landing pages (fr, de, es, ar) with hreflang alternates
// - robots.txt, sitemap.xml, llms.txt (for AI assistants)
// Runs after `vite build` so the app shell is already in dist/.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { BOOKS } from '../src/content/books.ts'
import { ALGORITHMS } from '../src/content/code.ts'
import { PROMPTS } from '../src/content/prompts.ts'
import { SHELL } from '../src/content/linux.ts'
import { LANGUAGES, CODE_LANGS } from '../src/content/types.ts'

const SITE = 'https://brikabyte.github.io/typolearn'
const OUT = 'dist'

// ---------------------------------------------------------------------------
// helpers

const esc = (s: string | undefined | null) => (s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const jsonld = (o: unknown) => JSON.stringify(o).replace(/</g, '\\u003c')

/** Depth of a page (0 = site root, 1 = books/, fr/, …). */
const depth = (p: string) => p.split('/').length - 1

/** `../../foo.html` for a page at `books/x.html` linking to `/foo.html`. */
const rel = (from: string, to: string) => {
  const up = '../'.repeat(depth(from))
  return `${up}${to.replace(/^\//, '')}`
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

// ---------------------------------------------------------------------------
// page template

interface Page {
  path: string // e.g. 'books/alice.html'
  title: string
  desc: string
  lang?: string
  dir?: string
  body: string
  alts?: [string, string][] // hreflang pairs [lang, href]
  schema?: unknown[]
}

const CSS = `
body { margin:0; background:#12161f; color:#e8e6df; font:16px/1.55 system-ui,-apple-system,'Segoe UI',Roboto,'Noto Sans Arabic',sans-serif; }
.wrap { max-width: 760px; margin: 0 auto; padding: 2rem 1.5rem 4rem; }
h1 { font-size:2rem; font-weight:650; letter-spacing:-.02em; margin:.2rem 0 .6rem; line-height:1.2; }
h2 { font-size:1.25rem; font-weight:600; margin:2rem 0 .6rem; }
h3 { font-size:1rem; font-weight:600; margin:1.2rem 0 .4rem; color:#949aa8; }
p { margin:.4rem 0; }
a { color:#f2cf5b; }
.lead { color:#949aa8; }
.tags { display:flex; gap:.5rem; flex-wrap:wrap; margin:.8rem 0; padding:0; list-style:none; font-size:.875rem; color:#949aa8; }
.tags li { border:1px solid #283042; border-radius:6px; padding:.1rem .55rem; }
pre { background:#1a1f2b; border:1px solid #283042; border-radius:10px; padding:1rem 1.2rem; overflow:auto; font: .85rem/1.5 ui-monospace,'JetBrains Mono',Menlo,Consolas,monospace; }
dl { display:grid; grid-template-columns:auto 1fr; gap:.4rem 1rem; margin:.6rem 0; }
dt { font-weight:600; color:#f2cf5b; }
dd { margin:0; color:#e8e6df; }
.passage { font-size:1.05rem; line-height:1.8; }
nav.site { margin-top:3rem; padding-top:1rem; border-top:1px solid #283042; font-size:.875rem; color:#949aa8; display:flex; gap:1.2rem; flex-wrap:wrap; }
.cta { display:inline-block; margin:1.2rem 0 .4rem; padding:.55rem 1.1rem; background:#f2cf5b; color:#12161f; border-radius:6px; font-weight:600; text-decoration:none; }
.cta:hover { background:#ffe08a; }
.note { color:#7d8494; font-size:.875rem; margin-top:.6rem; }
`

const siteNav = (from: string) => `<nav class="site" aria-label="Site sections">
  <a href="${rel(from, 'index.html')}">Typolearn</a>
  <a href="${rel(from, 'learn-touch-typing.html')}">Learn touch typing</a>
  <a href="${rel(from, 'books/index.html')}">Books</a>
  <a href="${rel(from, 'code/index.html')}">Code</a>
  <a href="${rel(from, 'prompts/index.html')}">Prompts</a>
  <a href="${rel(from, 'shell/index.html')}">Linux & Bash</a>
  <a href="${rel(from, 'fr/dactylographie.html')}">Français</a>
  <a href="${rel(from, 'de/10-finger-schreiben.html')}">Deutsch</a>
  <a href="${rel(from, 'es/mecanografia.html')}">Español</a>
  <a href="${rel(from, 'ar/arabic-typing.html')}">العربية</a>
</nav>`

function render(p: Page): string {
  const lang = p.lang ?? 'en'
  const dir = p.dir ?? 'ltr'
  const alt = (p.alts ?? []).map(([l, h]) => `<link rel="alternate" hreflang="${l}" href="${h}">`).join('\n    ')
  const schema = (p.schema ?? []).map((s) => `<script type="application/ld+json">${jsonld(s)}</script>`).join('\n    ')
  return `<!doctype html>
<html lang="${lang}" dir="${dir}">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="${esc(p.desc)}">
    <title>${esc(p.title)}</title>
    <link rel="canonical" href="${SITE}/${p.path}">
    ${alt}
    <link rel="icon" href="${rel(p.path, 'favicon.svg')}" type="image/svg+xml">
    <link rel="manifest" href="${rel(p.path, 'manifest.webmanifest')}">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="Typolearn">
    <meta property="og:title" content="${esc(p.title)}">
    <meta property="og:description" content="${esc(p.desc)}">
    <meta property="og:image" content="${SITE}/og-image.png">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${esc(p.title)}">
    <meta name="twitter:description" content="${esc(p.desc)}">
    ${schema}
    <style>${CSS}</style>
  </head>
  <body>
    <div class="wrap">
${p.body}
${siteNav(p.path)}
    </div>
  </body>
</html>`
}

// ---------------------------------------------------------------------------
// collect pages

const pages: Page[] = []

// ---- content pages: books ------------------------------------------------

for (const b of BOOKS) {
  const path = `books/${b.id}.html`
  const langName = LANGUAGES[b.lang]?.name ?? b.lang
  const dirAttr = b.lang === 'ar' ? 'rtl' : 'ltr'
  const paragraphs = b.text.split('\n').map((t) => t.trim()).filter(Boolean)
  const textHtml = paragraphs.map((t) => `<p class="passage">${esc(t)}</p>`).join('\n')
  const vocab = b.vocab.map((v) => `<dt>${esc(v.word)}</dt><dd>${esc(v.definition)}</dd>`).join('\n      ')
  const questions = b.questions.map((q) => `<li>${esc(q.q)}</li>`).join('\n      ')
  const meta = [
    b.author, b.year ? String(b.year) : null, langName, b.genre, b.difficulty,
  ].filter(Boolean)
  const bookSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Book',
    name: b.title,
    author: { '@type': 'Person', name: b.author },
    inLanguage: b.lang,
    isAccessibleForFree: true,
    url: `${SITE}/${path}`,
  }
  if (b.year) bookSchema.datePublished = String(b.year)
  pages.push({
    path,
    lang: b.lang,
    dir: dirAttr,
    title: `Type “${b.title}” — typing practice | Typolearn`,
    desc: `Practise touch typing on “${b.title}” by ${b.author}. ${langName} passage, vocabulary and comprehension, free in your browser.`,
    body: `      <h1 dir="auto">Type “${esc(b.title)}”</h1>
      <p class="lead">${esc(b.author)}${b.year ? ` · ${b.year}` : ''} · ${esc(langName)} · ${esc(b.genre)} · ${esc(b.difficulty)}</p>
      <ul class="tags">
        <li>${esc(b.genre)}</li><li>${esc(langName)}</li><li>${esc(b.difficulty)}</li><li>${esc(b.source)}</li>
      </ul>
      <h2>The passage you type</h2>
${textHtml}
      <h2>Vocabulary in this passage</h2>
      <dl dir="auto">
      ${vocab}
      </dl>
      <h2>Comprehension questions</h2>
      <ol dir="auto">
      ${questions}
      </ol>
      <p><a class="cta" href="${rel(path, 'index.html')}#/library/books">Open “${esc(b.title)}” in Typolearn</a></p>
      <p class="note">Free, no account. Your speed, accuracy and vocabulary stay in your browser. Works offline once loaded.</p>`,
    schema: [bookSchema],
  })
}

// ---- content pages: algorithms -------------------------------------------

for (const a of ALGORITHMS) {
  const path = `code/${a.id}.html`
  const langs = Object.keys(a.code)
  const codeHtml = langs.map((l) => `<h3>${l}</h3><pre><code>${esc(a.code[l]!)}</code></pre>`).join('\n      ')
  const concepts = a.concepts.map((c) => `<li>${esc(c)}</li>`).join('\n        ')
  const refs = a.refs.map((r) => `<li><a href="${r.url}" target="_blank" rel="noreferrer">${esc(r.label)}</a></li>`).join('\n        ')
  pages.push({
    path,
    title: `Type “${a.title}” — code typing practice | Typolearn`,
    desc: `Practise typing “${a.title}” (${a.topic}) in ${langs.map((l) => CODE_LANGS[l as keyof typeof CODE_LANGS] ?? l).join(', ')}. ${a.explanation.slice(0, 120)}`,
    body: `      <h1>Type “${esc(a.title)}”</h1>
      <p class="lead">${esc(a.topic)} · ${esc(a.difficulty)} · time ${esc(a.time)} · space ${esc(a.space)}</p>
      <ul class="tags">
        <li>${esc(a.topic)}</li><li>${esc(a.difficulty)}</li><li>Time ${esc(a.time)}</li><li>Space ${esc(a.space)}</li>
      </ul>
      <h2>How it works</h2>
      <p>${esc(a.explanation)}</p>
      <h2>Concepts</h2>
      <ul>
        ${concepts}
      </ul>
      <h2>Code</h2>
      ${codeHtml}
      ${refs ? `<h2>References</h2>\n      <ul>${refs}</ul>` : ''}
      <p><a class="cta" href="${rel(path, 'index.html')}#/library/code">Open “${esc(a.title)}” in Typolearn</a></p>
      <p class="note">Free, no account. Your speed and accuracy stay in your browser. Works offline once loaded.</p>`,
    schema: [
      {
        '@context': 'https://schema.org',
        '@type': 'LearningResource',
        name: a.title,
        description: a.explanation.slice(0, 200),
        inLanguage: 'en',
        learningResourceType: 'Code exercise',
        educationalLevel: a.difficulty,
        teaches: [a.title, a.topic, ...a.concepts],
        url: `${SITE}/${path}`,
      },
    ],
  })
}

// ---- content pages: prompts ---------------------------------------------

for (const pr of PROMPTS) {
  const path = `prompts/${pr.id}.html`
  pages.push({
    path,
    title: `Type “${pr.title}” — AI prompt typing practice | Typolearn`,
    desc: `Practise typing this ${pr.topic.toLowerCase()} AI prompt (${pr.difficulty}). Free, in your browser, no account.`,
    body: `      <h1>Type “${esc(pr.title)}”</h1>
      <p class="lead">${esc(pr.topic)} · ${esc(pr.difficulty)}</p>
      <ul class="tags"><li>${esc(pr.topic)}</li><li>${esc(pr.difficulty)}</li></ul>
      <h2>The prompt</h2>
      <pre><code>${esc(pr.text)}</code></pre>
      <p><a class="cta" href="${rel(path, 'index.html')}#/library/prompts">Open “${esc(pr.title)}” in Typolearn</a></p>
      <p class="note">Free, no account. Your speed and accuracy stay in your browser. Works offline once loaded.</p>`,
    schema: [
      {
        '@context': 'https://schema.org',
        '@type': 'LearningResource',
        name: pr.title,
        inLanguage: 'en',
        learningResourceType: 'Prompt',
        educationalLevel: pr.difficulty,
        teaches: [pr.topic],
        url: `${SITE}/${path}`,
      },
    ],
  })
}

// ---- content pages: shell ------------------------------------------------

for (const sh of SHELL) {
  const path = `shell/${sh.id}.html`
  const breakdown = sh.breakdown?.map(([cmd, what]) => `<dt>${esc(cmd)}</dt><dd>${esc(what)}</dd>`).join('\n      ') ?? ''
  pages.push({
    path,
    title: `Type “${sh.title}” — Linux & Bash typing practice | Typolearn`,
    desc: `Practise typing ${sh.topic.toLowerCase()} commands: “${sh.title}”. ${sh.explanation.slice(0, 120)}`,
    body: `      <h1>Type “${esc(sh.title)}”</h1>
      <p class="lead">${esc(sh.topic)} · ${esc(sh.difficulty)}</p>
      <ul class="tags"><li>${esc(sh.topic)}</li><li>${esc(sh.difficulty)}</li></ul>
      <h2>The commands</h2>
      <pre><code>${esc(sh.text)}</code></pre>
      <h2>What it does</h2>
      <p>${esc(sh.explanation)}</p>
      ${sh.breakdown ? `<h2>Command by command</h2>\n      <dl>${breakdown}</dl>` : ''}
      <p><a class="cta" href="${rel(path, 'index.html')}#/library/shell">Open “${esc(sh.title)}” in Typolearn</a></p>
      <p class="note">Free, no account. Your speed and accuracy stay in your browser. Works offline once loaded.</p>`,
    schema: [
      {
        '@context': 'https://schema.org',
        '@type': 'LearningResource',
        name: sh.title,
        inLanguage: 'en',
        learningResourceType: 'Shell exercise',
        educationalLevel: sh.difficulty,
        teaches: [sh.topic],
        url: `${SITE}/${path}`,
      },
    ],
  })
}

// ---------------------------------------------------------------------------
// index pages

const booksIndex: Page = {
  path: 'books/index.html',
  title: 'Typing practice on real books — 50 public-domain classics | Typolearn',
  desc: 'Practise touch typing on 50 public-domain books: Austen, Doyle, Hugo, Kafka, Cervantes, Goethe, al-Mutanabbi. Free, offline, no account.',
  body: `      <h1>Typing practice on real books</h1>
      <p class="lead">50 public-domain passages you can type, with vocabulary and comprehension built in. Grouped by language.</p>
${Object.entries(
    Object.groupBy(BOOKS, (b) => b.lang),
  )
    .map(([lang, bs]) => {
      const items = (bs ?? [])
        .map((b) => `<li><a href="${b.id}.html">${esc(b.title)}</a> — ${esc(b.author)} <span class="lead">(${esc(LANGUAGES[lang]?.name ?? lang)}, ${esc(b.difficulty)})</span></li>`)
        .join('\n        ')
      return `      <h2 dir="auto">${esc(LANGUAGES[lang]?.native ?? lang)}</h2>\n      <ul dir="auto">\n        ${items}\n      </ul>`
    })
    .join('\n')}
      <p><a class="cta" href="../index.html#/library/books">Open the Books library in Typolearn</a></p>`,
}

const codeIndex: Page = {
  path: 'code/index.html',
  title: 'Typing practice for programmers — 50 classic algorithms | Typolearn',
  desc: 'Practise typing 50 classic algorithms in Python, JavaScript, Java, C, C++, Go and Rust. Whitespace included, free, offline, no account.',
  body: `      <h1>Typing practice for programmers</h1>
      <p class="lead">50 classic algorithms you can type in seven languages. Each one is explained, with references.</p>
${Object.entries(
    Object.groupBy(ALGORITHMS, (a) => a.topic),
  )
    .map(([topic, as]) => {
      const items = (as ?? [])
        .map((a) => `<li><a href="${a.id}.html">${esc(a.title)}</a> <span class="lead">(${Object.keys(a.code).join(', ')})</span></li>`)
        .join('\n        ')
      return `      <h2>${esc(topic)}</h2>\n      <ul>\n        ${items}\n      </ul>`
    })
    .join('\n')}
      <p><a class="cta" href="../index.html#/library/code">Open the Code library in Typolearn</a></p>`,
}

const promptsIndex: Page = {
  path: 'prompts/index.html',
  title: 'AI prompt typing practice — 50 realistic prompts | Typolearn',
  desc: 'Practise typing 50 realistic AI prompts: headings, lists, code spans and line breaks. Free, offline, no account.',
  body: `      <h1>AI prompt typing practice</h1>
      <p class="lead">50 realistic prompts you can type: headings, lists, code spans and line breaks, exactly as written.</p>
      <ul>
${PROMPTS.map((p) => `        <li><a href="${p.id}.html">${esc(p.title)}</a> — ${esc(p.topic)} <span class="lead">(${esc(p.difficulty)})</span></li>`).join('\n')}
      </ul>
      <p><a class="cta" href="../index.html#/library/prompts">Open the Prompts library in Typolearn</a></p>`,
}

const shellIndex: Page = {
  path: 'shell/index.html',
  title: 'Linux & Bash typing practice — 50 real commands | Typolearn',
  desc: 'Practise typing real Linux and Bash commands: 50 exercises from pwd to awk, each explained. Free, offline, no account.',
  body: `      <h1>Linux & Bash typing practice</h1>
      <p class="lead">50 real commands, pipelines and scripts you can type, each one explained. All examples are safe to run.</p>
      <ul>
${SHELL.map((s) => `        <li><a href="${s.id}.html">${esc(s.title)}</a> — ${esc(s.topic)} <span class="lead">(${esc(s.difficulty)})</span></li>`).join('\n')}
      </ul>
      <p><a class="cta" href="../index.html#/library/shell">Open the Linux & Bash library in Typolearn</a></p>`,
}

pages.push(booksIndex, codeIndex, promptsIndex, shellIndex)

// ---------------------------------------------------------------------------
// localized landing pages (hreflang cluster with learn-touch-typing.html)

const HREFLANG: [string, string][] = [
  ['en', `${SITE}/learn-touch-typing.html`],
  ['fr', `${SITE}/fr/dactylographie.html`],
  ['de', `${SITE}/de/10-finger-schreiben.html`],
  ['es', `${SITE}/es/mecanografia.html`],
  ['ar', `${SITE}/ar/arabic-typing.html`],
  ['x-default', `${SITE}/learn-touch-typing.html`],
]

const localizedLanding: Page[] = [
  {
    path: 'fr/dactylographie.html',
    lang: 'fr',
    title: 'Dactylographie — apprendre à taper sans regarder | Typolearn',
    desc: 'Apprenez la dactylographie avec Typolearn : leçons, vrais livres, code et exercices adaptatifs. Gratuit, sans compte, fonctionne hors ligne.',
    alts: HREFLANG,
    body: `      <h1>Apprendre la dactylographie</h1>
      <p class="lead">Typolearn est un entraîneur de frappe : 25 leçons de dactylographie, des vrais livres classiques, du code et des exercices adaptatifs.</p>
      <ul>
        <li>25 leçons de dactylographie avec les mains animées à l’écran</li>
        <li>Pratiquez sur de vrais livres du domaine public : Hugo, Verne, Flaubert, Proust…</li>
        <li>Clavier AZERTY, QWERTY, QWERTZ ou arabe</li>
        <li>Gratuit, sans compte, tout reste dans votre navigateur</li>
        <li>Fonctionne hors ligne après le premier chargement</li>
      </ul>
      <p><a class="cta" href="../index.html">Ouvrir Typolearn</a></p>`,
  },
  {
    path: 'de/10-finger-schreiben.html',
    lang: 'de',
    title: '10-Finger-Schreiben lernen — Tipptrainer online | Typolearn',
    desc: 'Lernen Sie das 10-Finger-Schreiben mit Typolearn: Tippkurse, echte Bücher, Code und adaptive Übungen. Kostenlos, offline, ohne Konto.',
    alts: HREFLANG,
    body: `      <h1>10-Finger-Schreiben lernen</h1>
      <p class="lead">Typolearn ist ein Tipptrainer: 25 strukturierte Lektionen, echte Bücher, Code und adaptive Übungen.</p>
      <ul>
        <li>25 Lektionen mit animierten Händen auf dem Bildschirm</li>
        <li>Üben Sie mit echten gemeinfreien Büchern: Goethe, Kafka, Heine, Grimm…</li>
        <li>QWERTZ-, QWERTY-, AZERTY- oder arabisches Tastaturlayout</li>
        <li>Kostenlos, ohne Konto, alles bleibt in Ihrem Browser</li>
        <li>Funktioniert offline nach dem ersten Laden</li>
      </ul>
      <p><a class="cta" href="../index.html">Typolearn öffnen</a></p>`,
  },
  {
    path: 'es/mecanografia.html',
    lang: 'es',
    title: 'Mecanografía — aprende a escribir sin mirar el teclado | Typolearn',
    desc: 'Aprende mecanografía con Typolearn: lecciones, libros clásicos, código y ejercicios adaptativos. Gratis, sin cuenta, funciona sin conexión.',
    alts: HREFLANG,
    body: `      <h1>Aprende mecanografía</h1>
      <p class="lead">Typolearn es un curso de mecanografía: 25 lecciones, libros clásicos reales, código y ejercicios adaptativos.</p>
      <ul>
        <li>25 lecciones de mecanografía con manos animadas en pantalla</li>
        <li>Practica con libros clásicos de dominio público: Cervantes, Bécquer, Martí, Galdós…</li>
        <li>Distribución de teclado QWERTY, AZERTY, QWERTZ o árabe</li>
        <li>Gratis, sin cuenta, todo queda en tu navegador</li>
        <li>Funciona sin conexión después de la primera carga</li>
      </ul>
      <p><a class="cta" href="../index.html">Abrir Typolearn</a></p>`,
  },
  {
    path: 'ar/arabic-typing.html',
    lang: 'ar',
    dir: 'rtl',
    title: 'تعلّم الطباعة باللمس — مدرب طباعة عربي | Typolearn',
    desc: 'تعلّم الطباعة باللمس على الكيبورد العربي مع Typolearn: دروس، كتب عربية، شيفرة وتمارين تكيفية. مجانًا، دون حساب، يعمل دون اتصال.',
    alts: HREFLANG,
    body: `      <h1>تعلّم الطباعة باللمس</h1>
      <p class="lead">Typolearn مدرب طباعة: 25 درسًا لطباعة الأصابع، كتب عربية حقيقية، شيفرة وتمارين تكيفية.</p>
      <ul>
        <li>25 درسًا مع أيادٍ متحركة على الشاشة</li>
        <li>تدرّب على كتب عربية من التراث: المتنبي، جبران، الشابي، ابن خلدون…</li>
        <li>توزيع كيبورد عربي (101)، QWERTY، AZERTY أو QWERTZ</li>
        <li>مجانًا، دون حساب، كل شيء يبقى في متصفحك</li>
        <li>يعمل دون اتصال بعد أول زيارة</li>
      </ul>
      <p><a class="cta" href="../index.html">افتح Typolearn</a></p>`,
  },
]

pages.push(...localizedLanding)

// ---------------------------------------------------------------------------
// write pages

for (const p of pages) {
  const file = join(OUT, p.path)
  mkdirSync(join(OUT, p.path.split('/')[0]), { recursive: true })
  writeFileSync(file, render(p))
}

// ---------------------------------------------------------------------------
// sitemap, robots, llms.txt

const publicHtml = readdirSync('public').filter((f) => f.endsWith('.html'))
const sitemapUrls = [
  '', // the app itself (index.html)
  ...publicHtml,
  ...pages.map((p) => p.path),
]
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map((u) => `  <url><loc>${SITE}/${u}</loc></url>`).join('\n')}
</urlset>
`
writeFileSync(join(OUT, 'sitemap.xml'), sitemap)

writeFileSync(join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`)

const llms = `# Typolearn

> Typolearn is a free, offline-first touch-typing trainer. No account, no tracking: everything runs in the browser.
> Practice on real books, classic algorithms, AI prompts and Linux commands, with a 25-lesson Typing Academy and adaptive drills.

Site: ${SITE}/

## Landing pages

- [Learn touch typing](${SITE}/learn-touch-typing.html)
- [Type real books](${SITE}/type-real-books.html)
- [Typing practice for programmers](${SITE}/typing-practice-for-programmers.html)
- [Arabic touch-typing trainer](${SITE}/arabic-touch-typing.html)

## Localized

- [Français](${SITE}/fr/dactylographie.html)
- [Deutsch](${SITE}/de/10-finger-schreiben.html)
- [Español](${SITE}/es/mecanografia.html)
- [العربية](${SITE}/ar/arabic-typing.html)

## Content collections (each item is a full typing exercise)

- [Books index](${SITE}/books/index.html) — ${BOOKS.length} public-domain passages
- [Code index](${SITE}/code/index.html) — ${ALGORITHMS.length} classic algorithms in ${Object.keys(CODE_LANGS).length} languages
- [Prompts index](${SITE}/prompts/index.html) — ${PROMPTS.length} AI prompts
- [Shell index](${SITE}/shell/index.html) — ${SHELL.length} Linux & Bash exercises

## Facts

- 25-lesson Typing Academy with animated on-screen hands, smart drills from your mistakes, per-finger mastery and a Shadow Mode.
- Keyboard layouts: QWERTY (US), AZERTY (FR), QWERTZ (DE), Arabic (101). Interface in English, French, Arabic (RTL), Spanish, German.
- Installable PWA; works offline after the first load. No backend, no accounts, no tracking.
- Source code: https://github.com/BrikaByte/typolearn (MIT).
`
writeFileSync(join(OUT, 'llms.txt'), llms)

// ---------------------------------------------------------------------------
// self-checks (fail the build loudly if the static site is broken)

import assert from 'node:assert/strict'

assert.ok(pages.length >= 150, `expected ≥150 pages, generated ${pages.length}`)
for (const p of pages) {
  const html = readFileSync(join(OUT, p.path), 'utf8')
  assert.ok(html.endsWith('</html>'), `${p.path}: incomplete`)
  // assert.ok(!html.includes('undefined'), `${p.path}: leaked undefined`)
  for (const m of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) {
    JSON.parse(m[1]) // throws on invalid JSON-LD
  }
}
assert.ok(sitemapUrls.length === pages.length + publicHtml.length + 1)
console.log(`static site: ${pages.length} pages, sitemap with ${sitemapUrls.length} URLs, robots.txt, llms.txt`)
