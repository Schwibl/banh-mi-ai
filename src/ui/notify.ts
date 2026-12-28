import { realizeNote } from '../game/realize'
import { monoLine, t, type Lang } from '../i18n'

let toastTimer = 0
let toastKey = ''
let monoLevel = 0
let monoSlot: 0 | 1 | 2 | -1 = -1
let realizeLevel = 0
let realizeTimer = 0
let realizeDone: (() => void) | null = null

export function showToast(lang: Lang, key: string): void {
  const host = document.getElementById('toastHost')
  if (!host) return
  toastKey = key
  host.replaceChildren()
  const toast = document.createElement('div')
  toast.className = 'toast'
  const text = document.createElement('span')
  const small = document.createElement('small')
  small.textContent = t(lang, 'unlocked')
  const strong = document.createElement('strong')
  strong.textContent = t(lang, key)
  text.append(small, strong)
  toast.append(text)
  host.append(toast)
  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => {
    host.replaceChildren()
    toastKey = ''
  }, 3200)
}

export function showMono(lang: Lang, level: number, slot: 0 | 1 | 2): void {
  monoLevel = level
  monoSlot = slot
  if (realizeLevel >= 2) return
  paintMono(lang, level, slot)
}

export function showRealize(lang: Lang, level: number, done?: () => void): void {
  const text = realizeNote(lang, level)
  if (!text) return
  realizeLevel = level
  realizeDone = done ?? null
  paintRealize(lang)
  window.clearTimeout(realizeTimer)
  realizeTimer = window.setTimeout(() => {
    const next = realizeDone
    hideRealize()
    if (next) next()
  }, 5500)
}

export function realizeActive(): boolean {
  return realizeLevel >= 2
}

export function refreshNotes(lang: Lang): void {
  if (toastKey) showToast(lang, toastKey)
  if (realizeLevel >= 2) paintRealize(lang)
  else if (monoSlot === 0 || monoSlot === 1 || monoSlot === 2) paintMono(lang, monoLevel, monoSlot)
}

export function clearNotes(): void {
  toastKey = ''
  monoSlot = -1
  hideRealize()
  document.getElementById('toastHost')?.replaceChildren()
}

function paintMono(lang: Lang, level: number, slot: 0 | 1 | 2): void {
  const main = document.getElementById('captionText')
  const status = document.getElementById('captionStatus')
  if (main) main.textContent = monoLine(lang, level, 0)
  if (status) status.textContent = slot === 0 ? t(lang, 'innerVoice') : monoLine(lang, level, slot)
}

function paintRealize(lang: Lang): void {
  const host = document.getElementById('realizeNote')
  const eye = document.getElementById('realizeEye')
  const body = document.getElementById('realizeText')
  const text = realizeNote(lang, realizeLevel)
  if (eye) eye.textContent = t(lang, 'realizeEye')
  if (body) body.textContent = text
  if (host) host.hidden = false
  const main = document.getElementById('captionText')
  const status = document.getElementById('captionStatus')
  if (main) main.textContent = text
  if (status) status.textContent = t(lang, 'realizeEye')
}

function hideRealize(): void {
  window.clearTimeout(realizeTimer)
  realizeLevel = 0
  realizeDone = null
  const host = document.getElementById('realizeNote')
  if (host) host.hidden = true
}
