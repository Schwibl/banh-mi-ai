import { realizeNote } from '../game/realize'
import { logLine, monoLine, t, type Lang } from '../i18n'
import { playUnlock } from '../audio/sfx'

let toastTimer = 0
let toastKey = ''
let toastLang: Lang = 'en'
const toastQ: string[] = []
let monoLevel = 0
let monoSlot: 0 | 1 | 2 | -1 = -1
let monoTimer = 0
let realizeLevel = 0
let realizeTimer = 0
let realizeDone: (() => void) | null = null
let logLevel = 0
let logTimer = 0

export function showToast(lang: Lang, key: string): void {
  toastLang = lang
  if (toastKey) {
    toastQ.push(key)
    return
  }
  beginToast(lang, key)
}

function beginToast(lang: Lang, key: string): void {
  toastKey = key
  playUnlock()
  paintToast(lang)
  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => {
    const next = toastQ.shift()
    if (!next) {
      toastKey = ''
      hideToast()
      return
    }
    beginToast(toastLang, next)
  }, 4000)
}

export function showMono(lang: Lang, level: number, slot: 0 | 1 | 2): void {
  monoLevel = level
  monoSlot = slot
  if (realizeLevel >= 2) return
  paintMono(lang)
  window.clearTimeout(monoTimer)
  monoTimer = window.setTimeout(() => {
    monoSlot = -1
    hideMono()
  }, 4300)
}

export function showRealize(lang: Lang, level: number, done?: () => void): void {
  const text = realizeNote(lang, level)
  if (!text) return
  realizeLevel = level
  realizeDone = done ?? null
  hideMono()
  window.clearTimeout(monoTimer)
  paintRealize(lang)
  window.clearTimeout(realizeTimer)
  realizeTimer = window.setTimeout(() => {
    const next = realizeDone
    hideRealize()
    if (next) next()
  }, 5500)
}

export function showLog(lang: Lang, level: number): void {
  logLevel = level
  paintLog(lang)
  window.clearTimeout(logTimer)
  logTimer = window.setTimeout(() => {
    logLevel = 0
    hideLog()
  }, 4200)
}

export function realizeActive(): boolean {
  return realizeLevel >= 2
}

export function refreshNotes(lang: Lang): void {
  toastLang = lang
  if (toastKey) paintToast(lang)
  if (logLevel >= 1) paintLog(lang)
  if (realizeLevel >= 2) paintRealize(lang)
  else if (monoSlot === 0 || monoSlot === 1 || monoSlot === 2) paintMono(lang)
}

export function clearNotes(): void {
  toastKey = ''
  toastQ.length = 0
  monoSlot = -1
  logLevel = 0
  window.clearTimeout(toastTimer)
  window.clearTimeout(monoTimer)
  window.clearTimeout(logTimer)
  hideToast()
  hideMono()
  hideRealize()
  hideLog()
}

function paintToast(lang: Lang): void {
  const host = document.getElementById('toastHost')
  if (!host) return
  host.replaceChildren()
  const toast = document.createElement('div')
  toast.className = 'toast'
  const text = document.createElement('span')
  const small = document.createElement('small')
  small.textContent = t(lang, 'unlocked')
  const strong = document.createElement('strong')
  strong.textContent = t(lang, toastKey)
  text.append(small, strong)
  toast.append(text)
  host.append(toast)
}

function paintMono(lang: Lang): void {
  const host = document.getElementById('monoNote')
  const eye = document.getElementById('monoEye')
  const body = document.getElementById('monoText')
  const slot = monoSlot
  if (eye) eye.textContent = t(lang, 'innerVoice')
  if (body) body.textContent = slot === 0 || slot === 1 || slot === 2 ? monoLine(lang, monoLevel, slot) : ''
  if (host) host.hidden = false
}

function paintRealize(lang: Lang): void {
  const host = document.getElementById('realizeNote')
  const eye = document.getElementById('realizeEye')
  const body = document.getElementById('realizeText')
  if (eye) eye.textContent = t(lang, 'realizeEye')
  if (body) body.textContent = realizeNote(lang, realizeLevel)
  if (host) host.hidden = false
}

function hideToast(): void {
  document.getElementById('toastHost')?.replaceChildren()
}

function hideMono(): void {
  const host = document.getElementById('monoNote')
  if (host) host.hidden = true
}

function hideRealize(): void {
  window.clearTimeout(realizeTimer)
  realizeLevel = 0
  realizeDone = null
  const host = document.getElementById('realizeNote')
  if (host) host.hidden = true
}

function paintLog(lang: Lang): void {
  const host = document.getElementById('aiLog')
  const eye = document.getElementById('aiLogEye')
  const body = document.getElementById('aiLogText')
  if (eye) eye.textContent = t(lang, 'logEye')
  if (body) body.textContent = logLine(lang, logLevel)
  if (host) host.hidden = false
}

function hideLog(): void {
  const host = document.getElementById('aiLog')
  if (host) host.hidden = true
}
