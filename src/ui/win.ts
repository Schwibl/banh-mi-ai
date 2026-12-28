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
  right.append(h2, p, table, again)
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
  fillScores(document.getElementById('winTable'), lang, scores, name)
}

export function fillScores(table: HTMLElement | null, lang: Lang, scores: ScoreRow[], me: string): void {
  if (!table) return
  table.replaceChildren()
  const thead = document.createElement('thead')
  const hr = document.createElement('tr')
  for (const key of ['player', 'score', 'peak', 'clicks', 'date']) {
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
      new Date(row.date).toLocaleDateString(lang === 'ru' ? 'ru' : 'en')
    ]
    for (const v of vals) {
      const td = document.createElement('td')
      td.textContent = v
      tr.append(td)
    }
    body.append(tr)
  }
  table.append(thead, body)
}
