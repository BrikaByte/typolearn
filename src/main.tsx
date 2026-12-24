import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { getData } from './stats/store.ts'
import { App } from './ui/App.tsx'
import { loadLang } from './ui/i18n.ts'
import './styles.css'

loadLang(getData().settings.uiLang).then(() => createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>))

// Offline install: the build writes sw.js and this caches the app on first visit.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {})
  })
}
