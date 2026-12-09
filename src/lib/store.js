import { useEffect, useState } from 'react'
import { figure, flatlay, garments, svgUrl } from './figure'

export const HISTORY_KEY = 'tryon.preview.history'
export const PRODUCTS_KEY = 'tryon.preview.products'

// Example entries so a new account's dashboard isn't empty. Marked as samples.
const day = 86400000
export const sampleHistory = () => [
  ['Belted trench', 'Belt it at the waist', garments.trench, 1],
  ['Rib-knit cardigan', 'Wear it open, sleeves pushed up', garments.knit, 3],
  ['Rust slip dress', '', garments.slip, 6],
].map(([name, prompt, g, ago], i) => ({
  id: `sample-${i}`, ts: Date.now() - ago * day, name, prompt, status: 'COMPLETED', sample: true,
  person: svgUrl(figure(null)), garment: svgUrl(flatlay(g)), result: svgUrl(figure(g)),
}))

// Small persisted lists for preview mode (history, products).
// Replaced by API calls to the Express backend in Milestone 3.
export function useStoredList(key, seed = []) {
  const [list, setList] = useState(() => {
    try { const v = JSON.parse(localStorage.getItem(key)); return Array.isArray(v) ? v : seed } catch { return seed }
  })
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(list)) } catch { /* full or blocked: keep in memory */ }
  }, [key, list])
  return [list, setList]
}

export const ACCEPT = ['image/jpeg', 'image/png', 'image/webp']
export const MAX_MB = 10

// Checks type, size and resolution. Resolves with the loaded image or rejects with a message.
export function checkImage(file) {
  return new Promise((resolve, reject) => {
    if (!file) return reject('No file selected.')
    if (!ACCEPT.includes(file.type)) return reject('Use a JPG, PNG or WebP image.')
    if (file.size > MAX_MB * 1024 * 1024) return reject(`That file is ${(file.size / 1048576).toFixed(1)} MB. The limit is ${MAX_MB} MB.`)
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      if (img.naturalWidth < 256 || img.naturalHeight < 256) { URL.revokeObjectURL(url); return reject('The image is too small. Use one at least 256 px on each side.') }
      resolve({ url, img })
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject("We couldn't read that image. Try another file.") }
    img.src = url
  })
}

// Downscaled JPEG data URL, small enough to keep in history.
export function thumb(img, max = 320) {
  const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight))
  const c = document.createElement('canvas')
  c.width = Math.round(img.naturalWidth * s)
  c.height = Math.round(img.naturalHeight * s)
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
  return c.toDataURL('image/jpeg', 0.78)
}

export function download(url, name) {
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
}

export const fmtDate = (ts) => new Date(ts).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
