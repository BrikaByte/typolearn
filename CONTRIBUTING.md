# Contributing to Typolearn

Thanks for helping out! Bug reports, ideas and pull requests are all welcome.

## Setup

```sh
git clone https://github.com/BrikaByte/typolearn.git
cd typolearn
npm install
npm run dev
```

Requires Node.js 22 or newer.

## Before opening a pull request

```sh
npm test        # unit tests must pass
npm run build   # type-check and build must succeed
```

CI runs both on every pull request.

## Guidelines

- **Keep it small.** One fix or feature per pull request.
- **No backend, no tracking.** Everything must keep working offline in the browser.
- **Avoid new dependencies** unless they replace a lot of code.
- **Add a test** (`*.test.ts` next to the file) for new logic in `engine/`, `content/` or `stats/`.
- **Content must be public domain** or your own writing. Cite the source (for books: author, year, Project Gutenberg number).

## Good first contributions

- New book passages, code exercises or Linux exercises in `src/content/`
- A new UI translation in `src/ui/lang/`
- A new keyboard layout in `src/content/keyboards.ts`

## Reporting bugs

Open an issue with steps to reproduce, what you expected, what happened, and your browser and keyboard layout.

By contributing you agree that your work is released under the [MIT License](LICENSE).
