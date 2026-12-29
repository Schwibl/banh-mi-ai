import { ACHIEVEMENTS, countAch, hasAch, type AchBits } from '../game/achievements'
import { milkBonusPct, MILK_STEP } from '../game/ach-milk'
import type { ScoreRow } from '../game/state'
import { t, type Lang } from '../i18n'
import { el } from './dom'
import { fillScores } from './win'

let openerId = ''
let queuedOffline: (() => void) | null = null

export function rememberOpener(id: string): void {
  openerId = id
}

export function queueOffline(open: () => void): void {
  const dialog = document.getElementById('dialog') as HTMLDialogElement | null
  if (dialog?.open) {
    queuedOffline = open
    return
  }
  open()
}

export function restoreDialogFocus(): void {
  const next = queuedOffline
  queuedOffline = null
  if (next) {
    next()
    return
  }
  const opener = openerId ? document.getElementById(openerId) : null
  openerId = ''
  if (opener) opener.focus()
}

export function buildDialog(root: HTMLElement): void {
  const dialog = el('dialog')
  dialog.id = 'dialog'
  const h2 = el('h2')
  h2.id = 'dialogTitle'
  const content = el('div')
  content.id = 'dialogContent'
  const close = el('button', 'primary big')
  close.type = 'button'
  close.id = 'closeDialog'
  dialog.append(h2, content, close)
  root.append(dialog)
}

export function openAchievements(lang: Lang, bits: AchBits | number, opener = 'achievementsBtn'): void {
  const dialog = document.getElementById('dialog') as HTMLDialogElement
  const title = document.getElementById('dialogTitle')
  const content = document.getElementById('dialogContent')
  const close = document.getElementById('closeDialog')
  if (title) title.textContent = t(lang, 'achievements')
  if (close) close.textContent = t(lang, 'close')
  const n = countAch(bits)
  const bonus = document.createElement('p')
  bonus.className = 'ach-bonus'
  bonus.id = 'achBonus'
  bonus.textContent = t(lang, 'achHave').split('{n}').join(String(n)).split('{m}').join(String(ACHIEVEMENTS.length))
    + ' · ' + t(lang, 'achMilk').split('{n}').join(String(MILK_STEP * 100))
    + ' · ' + t(lang, 'achBonus') + ' +' + milkBonusPct(n) + '%'
  const list = document.createElement('ul')
  list.className = 'achievement-list'
  for (const id of ACHIEVEMENTS) {
    const li = document.createElement('li')
    const on = hasAch(bits, id)
    li.className = on ? '' : 'locked'
    li.textContent = t(lang, id) + ' ' + (on ? t(lang, 'done') : t(lang, 'locked'))
    list.append(li)
  }
  content?.replaceChildren(bonus, list)
  dialog.showModal()
  rememberOpener(opener)
}

export function openScores(lang: Lang, scores: ScoreRow[], name: string): void {
  const dialog = document.getElementById('dialog') as HTMLDialogElement
  const title = document.getElementById('dialogTitle')
  const content = document.getElementById('dialogContent')
  const close = document.getElementById('closeDialog')
  if (title) title.textContent = t(lang, 'highscores')
  if (close) close.textContent = t(lang, 'close')
  const table = document.createElement('table')
  fillScores(table, lang, scores, name)
  content?.replaceChildren(table)
  dialog.showModal()
  rememberOpener('highscoresBtn')
}
