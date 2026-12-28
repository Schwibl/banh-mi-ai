import { coverArt } from '../art/cover'
import { t, type Lang } from '../i18n'
import { el } from './dom'

export function buildIntro(main: HTMLElement): void {
  const sec = el('section', 'panel cover intro')
  sec.id = 'intro'
  sec.hidden = true
  const left = el('div', 'cover-left')
  const badge = el('div', 'intro-badge')
  badge.id = 'introBadge'
  badge.innerHTML = coverArt(false)
  left.append(badge)
  const right = el('div', 'cover-right intro-card')
  const eye = el('span', 'eyebrow')
  eye.id = 'introEye'
  const h2 = el('h2')
  h2.id = 'introTitle'
  const p = el('p')
  p.id = 'introText'
  const go = el('button', 'primary big')
  go.type = 'button'
  go.id = 'introStartBtn'
  right.append(eye, h2, p, go)
  sec.append(left, right)
  main.append(sec)
}

export function syncIntro(lang: Lang): void {
  const set = (id: string, key: string) => {
    const n = document.getElementById(id)
    if (n) n.textContent = t(lang, key)
  }
  set('introEye', 'introEye')
  set('introTitle', 'introTitle')
  set('introText', 'introBody')
  set('introStartBtn', 'introStart')
}
