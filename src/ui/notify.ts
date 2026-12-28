import { t, type Lang } from '../i18n'

let toastTimer = 0
let monoTimer = 0

export function showToast(lang: Lang, key: string): void {
  const host = document.getElementById('toastHost')
  if (!host) return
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
  toastTimer = window.setTimeout(() => host.replaceChildren(), 3200)
}

export function showMono(lang: Lang, line: string): void {
  const host = document.getElementById('monoHost')
  if (!host) return
  host.replaceChildren()
  const card = document.createElement('div')
  card.className = 'monologue'
  card.id = 'monoCard'
  const small = document.createElement('small')
  small.textContent = t(lang, 'innerVoice')
  const strong = document.createElement('strong')
  strong.textContent = line
  card.append(small, strong)
  host.append(card)
  window.clearTimeout(monoTimer)
  monoTimer = window.setTimeout(() => host.replaceChildren(), 4200)
}

export function clearNotes(): void {
  document.getElementById('toastHost')?.replaceChildren()
  document.getElementById('monoHost')?.replaceChildren()
}
