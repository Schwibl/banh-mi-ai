import { coverArt } from '../art/cover'
import { formatInt, formatTime } from '../game/math'
import type { ScoreRow } from '../game/state'
import { t, type Lang } from '../i18n'
import { el } from './dom'

export function buildWin(main: HTMLElement): void {
  const sec = el('section', 'panel cover win')
  sec.id = 'win'
  sec.hidden = true
  const left = el('div', 'cover-left')
  const eye = el('span', 'eyebrow')
  eye.id = 'winEye'
  const h1 = el('h1')
  h1.id = 'winTitle'
  const art = el('div')
  art.innerHTML = coverArt(true)
  left.append(eye, h1, art)
  const right = el('div', 'cover-right')
  const h2 = el('h2')
  h2.id = 'winCongrats'
  const p = el('p')
  p.id = 'winText'
  const table = el('table')
  table.id = 'winTable'
  const again = el('button', 'primary big')
  again.type = 'button'
  again.id = 'again'
  const reboot = el('button', 'big')
  reboot.type = 'button'
  reboot.id = 'winReboot'
  const row = el('div', 'menu-buttons')
  const menu = el('button', 'big')
  menu.type = 'button'
  menu.id = 'winMenu'
  const ach = el('button', 'big')
  ach.type = 'button'
  ach.id = 'winAch'
  row.append(menu, ach)
  right.append(h2, p, table, again, reboot, row)
  sec.append(left, right)
  main.append(sec)
}

export function renderWin(lang: Lang, name: string, scores: ScoreRow[]): void {
  const set = (id: string, text: string) => {
    const n = document.getElementById(id)
    if (n) n.textContent = text
  }
  set('winEye', t(lang, 'winEyebrow'))
  set('winTitle', t(lang, 'winTitle'))
  set('winCongrats', t(lang, 'winCongrats').split('{name}').join(name))
  set('winText', t(lang, 'winText'))
  set('again', t(lang, 'again'))
  set('winReboot', t(lang, 'reboot'))
  set('winMenu', t(lang, 'menu'))
  set('winAch', t(lang, 'achievements'))
  fillScores(document.getElementById('winTable'), lang, scores, name)
}

export function formatScoreDate(seconds: number): string {
  const d = new Date(seconds * 1000)
  const dd = String(d.getUTCDate()).padStart(2, '0')
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0')
  return dd + '.' + mm + '.' + d.getUTCFullYear()
}

export function fillScores(table: HTMLElement | null, lang: Lang, scores: ScoreRow[], me: string): void {
  if (!table) return
  table.replaceChildren()
  table.classList.add('score-table')
  const keys = ['player', 'score', 'peak', 'clicks', 'date']
  const thead = document.createElement('thead')
  const hr = document.createElement('tr')
  for (const key of keys) {
    const th = document.createElement('th')
    th.textContent = t(lang, key)
    hr.append(th)
  }
  thead.append(hr)
  const body = document.createElement('tbody')
  if (!scores.length) {
    const tr = document.createElement('tr')
    const td = document.createElement('td')
    td.colSpan = 5
    td.textContent = t(lang, 'emptyScores')
    tr.append(td)
    body.append(tr)
  }
  for (const row of scores) {
    const tr = document.createElement('tr')
    if (row.name === me) tr.className = 'me'
    const vals = [
      row.name,
      formatTime(row.clearMs),
      formatInt(row.peakBps, lang),
      formatInt(row.clicks, lang),
      formatScoreDate(row.date)
    ]
    for (let i = 0; i < vals.length; i++) {
      const td = document.createElement('td')
      td.dataset.label = t(lang, keys[i])
      td.textContent = vals[i]
      tr.append(td)
    }
    body.append(tr)
  }
  table.append(thead, body)
}
