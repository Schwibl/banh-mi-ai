import { coverArt } from '../art/cover'
import { t, type Lang } from '../i18n'
import { el } from './dom'

export function buildTitle(main: HTMLElement): void {
  const sec = el('section', 'panel cover')
  sec.id = 'title'
  const left = el('div', 'cover-left')
  const eye = el('span', 'eyebrow')
  eye.id = 'titleEye'
  const h1 = el('h1')
  h1.id = 'titleBrand'
  const art = el('div')
  art.id = 'titleArt'
  art.innerHTML = coverArt(false)
  left.append(eye, h1, art)
  const right = el('div', 'cover-right')
  const h2 = el('h2')
  h2.id = 'titleWelcome'
  const p = el('p')
  p.id = 'titleIntro'
  const start = el('button', 'primary big')
  start.type = 'button'
  start.id = 'toMenu'
  const note = el('p', 'cover-note')
  note.id = 'titleNote'
  right.append(h2, p, start, note)
  sec.append(left, right)
  main.append(sec)
}

export function buildMenu(main: HTMLElement): void {
  const sec = el('section', 'panel cover')
  sec.id = 'menu'
  sec.hidden = true
  const left = el('div', 'cover-left')
  const h1 = el('h1')
  h1.id = 'menuBrand'
  const art = el('div')
  art.innerHTML = coverArt(false)
  left.append(h1, art)
  const right = el('div', 'cover-right')
  const h2 = el('h2')
  h2.id = 'menuTitle'
  const p = el('p')
  p.id = 'menuText'
  const note = el('div', 'save-note')
  note.id = 'saveNote'
  note.hidden = true
  note.setAttribute('role', 'status')
  const noteText = el('p')
  noteText.id = 'saveNoteText'
  const noteRow = el('div', 'menu-buttons')
  const fresh = el('button', 'primary')
  fresh.type = 'button'
  fresh.id = 'saveFreshBtn'
  const wait = el('button')
  wait.type = 'button'
  wait.id = 'saveWaitBtn'
  noteRow.append(fresh, wait)
  note.append(noteText, noteRow)
  const stack = el('div', 'menu-stack')
  const cont = el('button', 'primary big')
  cont.type = 'button'
  cont.id = 'continueBtn'
  const neu = el('button', 'big')
  neu.type = 'button'
  neu.id = 'newGameBtn'
  const row = el('div', 'menu-buttons')
  const ach = el('button')
  ach.type = 'button'
  ach.id = 'achievementsBtn'
  const hi = el('button')
  hi.type = 'button'
  hi.id = 'highscoresBtn'
  row.append(ach, hi)
  const extra = el('div', 'menu-buttons')
  const stats = el('button')
  stats.type = 'button'
  stats.id = 'statsBtn'
  const weights = el('button')
  weights.type = 'button'
  weights.id = 'weightsBtn'
  weights.hidden = true
  extra.append(stats, weights)
  const reboot = el('button', 'big')
  reboot.type = 'button'
  reboot.id = 'rebootBtn'
  reboot.hidden = true
  stack.append(cont, neu, row, extra, reboot)
  right.append(h2, p, note, stack)
  sec.append(left, right)
  main.append(sec)
}

export function buildName(main: HTMLElement): void {
  const sec = el('section', 'panel cover')
  sec.id = 'name'
  sec.hidden = true
  const left = el('div', 'cover-left')
  const h1 = el('h1')
  h1.id = 'nameBrand'
  const art = el('div')
  art.innerHTML = coverArt(false)
  left.append(h1, art)
  const right = el('div', 'cover-right')
  const h2 = el('h2')
  h2.id = 'nameTitle'
  const p = el('p')
  p.id = 'nameText'
  const form = el('form')
  form.id = 'startForm'
  const label = el('label', 'field')
  label.htmlFor = 'nameInput'
  const span = el('span')
  span.id = 'nameLabel'
  const input = el('input')
  input.id = 'nameInput'
  input.maxLength = 20
  input.autocomplete = 'off'
  input.required = true
  label.append(span, input)
  const go = el('button', 'primary big')
  go.type = 'submit'
  go.id = 'startBtn'
  form.append(label, go)
  right.append(h2, p, form)
  sec.append(left, right)
  main.append(sec)
}

export function syncCover(lang: Lang, hasRun: boolean, held = false, copied = true): void {
  const set = (id: string, key: string) => {
    const n = document.getElementById(id)
    if (n) n.textContent = t(lang, key)
  }
  set('titleEye', 'coverEyebrow')
  set('titleBrand', 'brand')
  set('titleWelcome', 'welcome')
  set('titleIntro', 'intro')
  set('toMenu', 'play')
  set('titleNote', 'coverNote')
  set('menuBrand', 'brand')
  set('menuTitle', 'menuTitle')
  set('menuText', 'menuText')
  set('continueBtn', 'continueRun')
  set('newGameBtn', 'newGame')
  set('achievementsBtn', 'achievements')
  set('highscoresBtn', 'highscores')
  set('statsBtn', 'stats')
  set('weightsBtn', 'weightsShop')
  set('rebootBtn', 'reboot')
  set('saveNoteText', copied ? 'saveCrumb' : 'saveCrumbLost')
  set('saveFreshBtn', 'saveFresh')
  set('saveWaitBtn', 'saveWait')
  set('nameBrand', 'brand')
  set('nameTitle', 'nameTitle')
  set('nameText', 'nameText')
  set('nameLabel', 'yourName')
  set('startBtn', 'start')
  const cont = document.getElementById('continueBtn') as HTMLButtonElement | null
  if (cont) cont.hidden = !hasRun
  const note = document.getElementById('saveNote')
  if (note) note.hidden = !held
  const input = document.getElementById('nameInput') as HTMLInputElement | null
  if (input) input.placeholder = t(lang, 'defaultName')
}
