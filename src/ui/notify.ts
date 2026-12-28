import { monoLine, t, type Lang } from '../i18n'

let toastTimer = 0
let monoTimer = 0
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
  const host = document.getElementById('monoHost')
  if (!host) return
  monoLevel = level
  monoSlot = slot
  host.replaceChildren()
  const card = document.createElement('div')
  card.className = 'monologue'
  card.id = 'monoCard'
  const small = document.createElement('small')
  small.textContent = t(lang, 'innerVoice')
  const strong = document.createElement('strong')
  strong.textContent = monoLine(lang, level, slot)
  card.append(small, strong)
  host.append(card)
  window.clearTimeout(monoTimer)
  monoTimer = window.setTimeout(() => {
    host.replaceChildren()
    monoSlot = -1
  }, 4200)
}

export function refreshNotes(lang: Lang): void {
  if (toastKey) showToast(lang, toastKey)
  if (monoSlot === 0 || monoSlot === 1 || monoSlot === 2) showMono(lang, monoLevel, monoSlot)
}

export function clearNotes(): void {
  toastKey = ''
  monoSlot = -1
  document.getElementById('toastHost')?.replaceChildren()
  document.getElementById('monoHost')?.replaceChildren()
}
