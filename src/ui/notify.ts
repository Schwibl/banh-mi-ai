import { monoLine, t, type Lang } from '../i18n'

let toastTimer = 0
let toastKey = ''
let monoLevel = 0
let monoSlot: 0 | 1 | 2 | -1 = -1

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
  const main = document.getElementById('captionText')
  const status = document.getElementById('captionStatus')
  if (main) main.textContent = monoLine(lang, level, 0)
  if (status) status.textContent = slot === 0 ? t(lang, 'innerVoice') : monoLine(lang, level, slot)
}

export function refreshNotes(lang: Lang): void {
  if (toastKey) showToast(lang, toastKey)
  if (monoSlot === 0 || monoSlot === 1 || monoSlot === 2) showMono(lang, monoLevel, monoSlot)
}

export function clearNotes(): void {
  toastKey = ''
  monoSlot = -1
  document.getElementById('toastHost')?.replaceChildren()
}
