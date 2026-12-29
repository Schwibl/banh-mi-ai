import { formatInt } from '../game/math'
import { t, type Lang } from '../i18n'

function pluralKey(lang: Lang, n: number, one: string, few: string, many: string): string {
  if (lang !== 'ru') return n === 1 ? one : many
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return one
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few
  return many
}

function genitiveKey(lang: Lang, n: number, one: string, many: string): string {
  if (lang !== 'ru') return n === 1 ? one : many
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return one
  return many
}

export function countText(lang: Lang, n: number, hours: boolean): string {
  const key = hours
    ? pluralKey(lang, n, 'offlineHour', 'offlineHoursFew', 'offlineHours')
    : pluralKey(lang, n, 'offlineMin', 'offlineMinsFew', 'offlineMins')
  return t(lang, key).split('{n}').join(String(n))
}

export function genitiveText(lang: Lang, n: number, hours: boolean): string {
  const key = hours
    ? genitiveKey(lang, n, 'offlineHourGen', 'offlineHoursGen')
    : genitiveKey(lang, n, 'offlineMinGen', 'offlineMinsGen')
  return t(lang, key).split('{n}').join(String(n))
}

export function awayText(lang: Lang, awayMs: number): string {
  const hours = awayMs / 3600000
  if (hours >= 1) return countText(lang, Math.max(1, Math.round(hours)), true)
  return countText(lang, Math.max(1, Math.round(awayMs / 60000)), false)
}

export function capText(lang: Lang, capMs: number): string {
  const hours = capMs / 3600000
  if (hours >= 1) {
    if (Math.abs(hours - Math.round(hours)) > 0.05) {
      const n = hours.toFixed(1)
      if (lang === 'ru') return n.split('.').join(',') + ' часа'
      return n + ' hours'
    }
    return genitiveText(lang, Math.max(1, Math.round(hours)), true)
  }
  return genitiveText(lang, Math.max(1, Math.round(capMs / 60000)), false)
}

export function openOffline(lang: Lang, gain: number, awayMs: number, capMs: number): void {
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
  const key = awayMs > capMs ? 'offlineBodyCap' : 'offlineBody'
  body.textContent = t(lang, key)
    .split('{n}').join(formatInt(gain, lang))
    .split('{t}').join(awayText(lang, awayMs))
    .split('{c}').join(capText(lang, capMs))
  const smile = document.createElement('p')
  smile.textContent = t(lang, 'offlineSmile')
  card.append(face, body, smile)
  content?.replaceChildren(card)
  if (!dialog.open) dialog.showModal()
  close?.focus()
}
