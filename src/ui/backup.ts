import { getData, getDamaged } from '../stats/store.ts'

function download(name: string, json: string) {
  const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `${name}-${new Date().toISOString().slice(0, 10)}.json`
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 0)
}

export const exportBackup = () => download('typolearn', JSON.stringify(getData()))
export const exportDamaged = () => download('typolearn-damaged', getDamaged() ?? '')
