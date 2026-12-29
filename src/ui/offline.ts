import { formatInt } from '../game/math'
import { t, type Lang } from '../i18n'

function awayText(lang: Lang, awayMs: number): string {
  const hours = awayMs / 3600000
  if (hours >= 1) {
    const n = Math.max(1, Math.round(hours))
    const key = n === 1 ? 'offlineHour' : 'offlineHours'
    return t(lang, key).split('{n}').join(String(n))
  }
  const mins = Math.max(1, Math.round(awayMs / 60000))
  const key = mins === 1 ? 'offlineMin' : 'offlineMins'
  return t(lang, key).split('{n}').join(String(mins))
}

export function openOffline(lang: Lang, gain: number, awayMs: number): void {
  if (gain <= 0) return
  const dialog = document.getElementById('dialog') as HTMLDialogElement
  const title = document.getElementById('dialogTitle')
  const content = document.getElementById('dialogContent')
  const close = document.getElementById('closeDialog')
  if (title) title.textContent = t(lang, 'offlineTitle')
  if (close) close.textContent = t(lang, 'offlineClose')
  const card = document.createElement('div')
  card.className = 'offline-card'
  card.id = 'offlineCard'
  const face = document.createElement('div')
  face.className = 'offline-face'
  face.setAttribute('aria-hidden', 'true')
  face.textContent = ':)'
  const body = document.createElement('p')
  body.id = 'offlineBody'
  body.textContent = t(lang, 'offlineBody')
    .split('{n}').join(formatInt(gain, lang))
    .split('{t}').join(awayText(lang, awayMs))
  const smile = document.createElement('p')
  smile.textContent = t(lang, 'offlineSmile')
  card.append(face, body, smile)
  content?.replaceChildren(card)
  if (!dialog.open) dialog.showModal()
  close?.focus()
}
