import { breadIcon } from '../art/cover'
import { t, type Lang } from '../i18n'
import { el } from './dom'

export function buildPlay(main: HTMLElement): void {
  const sec = el('section')
  sec.id = 'play'
  sec.hidden = true
  const hud = el('div', 'hud')
  const total = el('div', 'panel total')
  const icon = el('span')
  icon.innerHTML = breadIcon()
  const box = el('div')
  const lab = el('div', 'label')
  lab.id = 'totalLabel'
  const strong = el('strong')
  strong.id = 'total'
  strong.textContent = '0'
  box.append(lab, strong)
  total.append(icon, box)
  const prog = el('div', 'panel progress-panel')
  const top = el('div', 'progress-top')
  const rate = el('span', 'mono')
  rate.id = 'rate'
  const target = el('span', 'mono')
  target.id = 'target'
  top.append(rate, target)
  const bar = el('div', 'progress')
  bar.id = 'progress'
  bar.setAttribute('role', 'progressbar')
  bar.setAttribute('aria-valuemin', '0')
  bar.setAttribute('aria-valuemax', '100')
  const fill = el('span')
  fill.id = 'progressFill'
  bar.append(fill)
  prog.append(top, bar)
  hud.append(total, prog)
  const grid = el('div', 'play-grid')
  const col = el('div', 'scene-column')
  const scene = el('div', 'scene')
  scene.id = 'scene'
  const canvas = el('canvas', 'world')
  canvas.id = 'world'
  canvas.tabIndex = 0
  canvas.setAttribute('role', 'button')
  const fx = el('div', 'fx-layer')
  fx.id = 'fx'
  fx.setAttribute('aria-hidden', 'true')
  const toastHost = el('div')
  toastHost.id = 'toastHost'
  toastHost.setAttribute('aria-live', 'polite')
  const monoHost = el('div')
  monoHost.id = 'monoHost'
  monoHost.setAttribute('aria-live', 'polite')
  scene.append(canvas, fx, toastHost, monoHost)
  const tools = el('div', 'scene-toolbar')
  const actions = el('div', 'scene-actions')
  const bake = el('button', 'primary')
  bake.type = 'button'
  bake.id = 'bake'
  const chaos = el('button', 'chaos')
  chaos.type = 'button'
  chaos.id = 'chaos'
  const chaosLabel = el('span')
  chaosLabel.id = 'chaosLabel'
  chaos.append(chaosLabel)
  actions.append(bake, chaos)
  tools.append(actions)
  col.append(scene, tools)
  const shop = el('aside', 'shop')
  shop.id = 'shop'
  const clickG = el('section', 'panel shop-group click')
  const clickH = el('div', 'shop-head')
  const clickT = el('h2')
  clickT.id = 'clickTitle'
  clickH.append(clickT)
  const clickItems = el('div', 'shop-items')
  clickItems.id = 'clickShop'
  clickG.append(clickH, clickItems)
  const autoG = el('section', 'panel shop-group auto')
  const autoH = el('div', 'shop-head')
  const autoT = el('h2')
  autoT.id = 'autoTitle'
  autoH.append(autoT)
  const autoItems = el('div', 'shop-items')
  autoItems.id = 'autoShop'
  autoG.append(autoH, autoItems)
  shop.append(clickG, autoG)
  grid.append(col, shop)
  sec.append(hud, grid)
  main.append(sec)
}

export function syncPlayChrome(lang: Lang): void {
  const set = (id: string, key: string) => {
    const n = document.getElementById(id)
    if (n) n.textContent = t(lang, key)
  }
  set('totalLabel', 'total')
  set('bake', 'bake')
  set('chaosLabel', 'chaosBtn')
  set('clickTitle', 'clickUpgrades')
  set('autoTitle', 'autoUpgrades')
  const canvas = document.getElementById('world')
  if (canvas) canvas.setAttribute('aria-label', t(lang, 'sceneLabel'))
}
