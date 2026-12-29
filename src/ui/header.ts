import { t, type Lang } from '../i18n'
import { logoArt } from '../art/cover'
import { el } from './dom'

export function buildHeader(root: HTMLElement): void {
  const header = el('header', 'topbar')
  const brand = el('div', 'brand')
  const logo = el('span')
  logo.id = 'logo'
  logo.innerHTML = logoArt()
  const name = el('span')
  name.id = 'brandName'
  brand.append(logo, name)
  const chip = el('div', 'level-chip')
  chip.id = 'levelChip'
  chip.hidden = true
  const num = el('span', 'num')
  num.id = 'levelNum'
  const title = el('span')
  title.id = 'levelTitle'
  chip.append(num, title)
  const settings = el('div', 'settings')
  const langs = el('div', 'segmented')
  langs.id = 'langs'
  langs.setAttribute('role', 'group')
  const en = el('button', '', 'EN')
  en.type = 'button'
  en.dataset.lang = 'en'
  en.lang = 'en'
  const ru = el('button', '', 'RU')
  ru.type = 'button'
  ru.dataset.lang = 'ru'
  ru.lang = 'ru'
  langs.append(en, ru)
  const motion = el('button', 'motion')
  motion.type = 'button'
  motion.id = 'motion'
  const sound = el('button', 'sound')
  sound.type = 'button'
  sound.id = 'soundBtn'
  const music = el('button', 'music')
  music.type = 'button'
  music.id = 'musicBtn'
  const menu = el('button', '', '')
  menu.type = 'button'
  menu.id = 'menuBtn'
  menu.hidden = true
  settings.append(langs, motion, sound, music, menu)
  header.append(brand, chip, settings)
  root.append(header)
}

export function syncHeader(lang: Lang, reduced: boolean, level: number, levelName: string, playing: boolean, menuOpen = playing): void {
  const brand = document.getElementById('brandName')
  if (brand) brand.textContent = t(lang, 'brand')
  document.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.lang === lang))
  })
  const motion = document.getElementById('motion')
  if (motion) {
    motion.setAttribute('aria-pressed', String(reduced))
    motion.setAttribute('aria-label', reduced ? t(lang, 'motionReduced') : t(lang, 'motionFull'))
    motion.textContent = window.innerWidth < 1000
      ? (reduced ? t(lang, 'motionShortReduced') : t(lang, 'motionShortFull'))
      : (reduced ? t(lang, 'motionReduced') : t(lang, 'motionFull'))
  }
  const chip = document.getElementById('levelChip')
  const menu = document.getElementById('menuBtn')
  if (chip) chip.hidden = !playing
  if (menu) {
    menu.hidden = !menuOpen
    menu.textContent = t(lang, 'menu')
  }
  const num = document.getElementById('levelNum')
  const title = document.getElementById('levelTitle')
  if (num) num.textContent = String(level).padStart(2, '0')
  if (title) title.textContent = levelName
}
