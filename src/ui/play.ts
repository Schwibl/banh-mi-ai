import { breadIcon } from '../art/cover'
import { t, type Lang } from '../i18n'
import { el } from './dom'
import { mountGolden } from './golden'
import { buildShopChrome } from './shop-head'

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
  const levelLab = el('span', 'mono')
  levelLab.id = 'levelOf'
  const rate = el('span', 'mono')
  rate.id = 'rate'
  const target = el('span', 'mono')
  target.id = 'target'
  const baked = el('span', 'mono')
  baked.id = 'bakedPct'
  const boost = el('span', 'boost-chip')
  boost.id = 'boostChip'
  boost.hidden = true
  const combo = el('span', 'combo-badge')
  combo.id = 'comboBadge'
  combo.classList.add('combo-badge--idle')
  combo.setAttribute('role', 'status')
  combo.setAttribute('aria-hidden', 'true')
  const comboCount = el('strong')
  comboCount.id = 'comboCount'
  const comboMul = el('span')
  comboMul.id = 'comboMul'
  combo.append(comboCount, comboMul)
  top.append(levelLab, rate, target, baked, boost, combo)
  const bar = el('div', 'progress')
  bar.id = 'progress'
  bar.setAttribute('role', 'progressbar')
  bar.setAttribute('aria-valuemin', '0')
  bar.setAttribute('aria-valuemax', '100')
  const fill = el('span')
  fill.id = 'progressFill'
  bar.append(fill)
  const quotaRow = el('div', 'quota-row')
  const quota = el('span', 'mono')
  quota.id = 'quota'
  quotaRow.append(quota)
  const quotaHint = el('div', 'quota-hint')
  quotaHint.id = 'quotaHint'
  quotaHint.hidden = true
  const quotaBar = el('div', 'progress quota-bar')
  quotaBar.id = 'quotaBar'
  quotaBar.setAttribute('role', 'progressbar')
  quotaBar.setAttribute('aria-valuemin', '0')
  quotaBar.setAttribute('aria-valuemax', '100')
  const quotaFill = el('span')
  quotaFill.id = 'quotaFill'
  quotaBar.append(quotaFill)
  prog.append(top, bar, quotaRow, quotaHint, quotaBar)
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
  const pops = el('div', 'popup-layer')
  pops.id = 'goldenPops'
  pops.setAttribute('aria-hidden', 'true')
  const stack = el('div', 'note-stack')
  stack.id = 'noteStack'
  stack.setAttribute('aria-live', 'polite')
  const realize = el('div', 'realize')
  realize.id = 'realizeNote'
  realize.hidden = true
  const realizeEye = el('small')
  realizeEye.id = 'realizeEye'
  const realizeText = el('strong')
  realizeText.id = 'realizeText'
  realize.append(realizeEye, realizeText)
  const mono = el('div', 'monologue')
  mono.id = 'monoNote'
  mono.hidden = true
  const monoEye = el('small')
  monoEye.id = 'monoEye'
  const monoText = el('strong')
  monoText.id = 'monoText'
  mono.append(monoEye, monoText)
  const log = el('div', 'ai-log')
  log.id = 'aiLog'
  log.hidden = true
  const logEye = el('small')
  logEye.id = 'aiLogEye'
  const logText = el('strong')
  logText.id = 'aiLogText'
  log.append(logEye, logText)
  const toastHost = el('div', 'toast-dock')
  toastHost.id = 'toastHost'
  stack.append(realize, log, mono, toastHost)
  scene.append(canvas, fx, stack, pops)
  mountGolden(scene)
  const hint = el('p', 'slow-hint')
  hint.id = 'slowHint'
  hint.hidden = true
  scene.append(hint)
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
  buildShopChrome(shop)
  shop.append(shopGroup('click', 'clickTitle', 'clickShop'), shopGroup('auto', 'autoTitle', 'autoShop'))
  grid.append(col, shop)
  sec.append(hud, grid)
  main.append(sec)
}

function shopGroup(kind: string, titleId: string, itemsId: string): HTMLElement {
  const g = el('section', 'panel shop-group ' + kind)
  const head = el('div', 'shop-head')
  const h = el('h2')
  h.id = titleId
  head.append(h)
  const items = el('div', 'shop-items')
  items.id = itemsId
  const cue = el('div', 'shop-cue')
  const fade = el('div', 'shop-fade')
  fade.setAttribute('aria-hidden', 'true')
  const hint = el('div', 'shop-hint')
  cue.append(fade, hint)
  g.append(head, items, cue)
  return g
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
