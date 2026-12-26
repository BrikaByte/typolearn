import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// Everything the app needs lives in the browser, so it should also open with no connection.
// This writes a service worker that precaches the built files and serves them cache-first.
// Navigations stay network-first, so a new deploy is picked up on the next page load.
const PUBLIC_FILES = ['favicon.svg', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'manifest.webmanifest', 'learn-touch-typing.html', 'type-real-books.html', 'typing-practice-for-programmers.html', 'arabic-touch-typing.html']

function offline(): Plugin {
  let base = '/'
  return {
    name: 'typolearn-offline',
    apply: 'build',
    configResolved(c) {
      base = c.base.endsWith('/') ? c.base : `${c.base}/`
    },
    generateBundle(_, bundle) {
      const files = [...new Set(['index.html', ...Object.keys(bundle), ...PUBLIC_FILES])].map((f) => base + f.replace(/^\//, ''))
      const version = Date.now().toString(36)
      const index = `${base}index.html`
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: [
          `const CACHE = 'typolearn-${version}'`,
          `const FILES = ${JSON.stringify(files)}`,
          `const INDEX = ${JSON.stringify(index)}`,
          `self.addEventListener('install', (e) => {`,
          `  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()))`,
          `})`,
          `self.addEventListener('activate', (e) => {`,
          `  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()))`,
          `})`,
          `self.addEventListener('fetch', (e) => {`,
          `  const req = e.request`,
          `  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return`,
          `  if (req.mode === 'navigate') {`,
          `    e.respondWith(fetch(req).then((r) => {`,
          `      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(INDEX, copy)) }`,
          `      return r`,
          `    }).catch(() => caches.match(INDEX).then((r) => r || Response.error())))`,
          `    return`,
          `  }`,
          // A host that answers with Vary: Origin would otherwise never match its own precached files.
          `  e.respondWith(caches.match(req, { ignoreVary: true }).then((r) => r || fetch(req)))`,
          `})`,
        ].join('\n'),
      })
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [react(), offline()],
  build: {
    chunkSizeWarningLimit: 500,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react') || id.includes('react-dom')) return 'react'
            if (id.includes('vite')) return 'vite'
            return 'vendor'
          }
        }
      }
    }
  }
})
