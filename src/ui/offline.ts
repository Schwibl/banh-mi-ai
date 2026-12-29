import { formatInt } from '../game/math'
import { OFFLINE_CAP_MS } from '../game/offline'
import { t, type Lang } from '../i18n'

function pluralKey(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return one
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few
  return many
}

function awayText(lang: Lang, awayMs: number): string {
  const hours = awayMs / 3600000
  if (hours >= 1) {
    const n = Math.max(1, Math.round(hours))
    const key = pluralKey(n, 'offlineHour', 'offlineHoursFew', 'offlineHours')
    return t(lang, key).split('{n}').join(String(n))
  }
  const mins = Math.max(1, Math.round(awayMs / 60000))
  const key = pluralKey(mins, 'offlineMin', 'offlineMinsFew', 'offlineMins')
  return t(lang, key).split('{n}').join(String(mins))
}

export function openOffline(lang: Lang, gain: number, awayMs: number): void {
  if (gain < 1) return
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
  const key = awayMs > OFFLINE_CAP_MS ? 'offlineBodyCap' : 'offlineBody'
  body.textContent = t(lang, key)
    .split('{n}').join(formatInt(gain, lang))
    .split('{t}').join(awayText(lang, awayMs))
  const smile = document.createElement('p')
  smile.textContent = t(lang, 'offlineSmile')
  card.append(face, body, smile)
  content?.replaceChildren(card)
  if (!dialog.open) dialog.showModal()
  close?.focus()
}
