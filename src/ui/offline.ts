import { formatInt } from '../game/math'
import { t, type Lang } from '../i18n'

export function openOffline(lang: Lang, gain: number): void {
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
  body.textContent = t(lang, 'offlineBody').split('{n}').join(formatInt(gain, lang))
  const smile = document.createElement('p')
  smile.textContent = t(lang, 'offlineSmile')
  card.append(face, body, smile)
  content?.replaceChildren(card)
  dialog.showModal()
}
