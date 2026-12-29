import { formatInt } from '../game/math'
import { nextMilestone } from '../game/milestones'
import type { RunState } from '../game/state'
import { shownPower } from '../game/stats'
import { bulkCost, buyCount, UPGRADES } from '../game/upgrades'
import { t, type Lang } from '../i18n'

export function shopCost(run: RunState, index: number): { n: number; cost: number; afford: boolean } {
  const u = UPGRADES[index]
  const owned = run.upgrades[index]
  const n = buyCount(run.buyMode, u, owned, run.total)
  const show = n > 0 ? n : run.buyMode === 1 ? 10 : 1
  const cost = bulkCost(u, owned, Math.min(show, Math.max(0, 255 - owned) || 1))
  return { n, cost, afford: n > 0 }
}

export function mileText(lang: Lang, owned: number): string {
  const next = nextMilestone(owned)
  if (!next) return t(lang, 'mileHit')
  return t(lang, 'mileNext').split('{n}').join(String(next))
}

function effectText(lang: Lang, run: RunState, index: number): string {
  const u = UPGRADES[index]
  return '+' + formatInt(shownPower(run, index), lang) + ' ' + t(lang, u.kind === 'click' ? 'perClick' : 'perSec')
}

function priceText(lang: Lang, run: RunState, info: { n: number; cost: number; afford: boolean }): string {
  const label = t(lang, info.afford ? 'buy' : 'need') + ' ' + formatInt(info.cost, lang)
  if (run.buyMode === 2 && info.n > 0) return t(lang, 'buyMaxN').split('{n}').join(String(info.n)) + ' ' + formatInt(info.cost, lang)
  if (run.buyMode === 1 && info.n > 0) return 'x' + info.n + ' ' + formatInt(info.cost, lang)
  return label
}

export function makeCard(lang: Lang, run: RunState, index: number): HTMLButtonElement {
  const u = UPGRADES[index]
  const priceInfo = shopCost(run, index)
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.className = 'upgrade'
  btn.dataset.upgrade = String(index)
  btn.setAttribute('aria-disabled', String(!priceInfo.afford))
  const iconWrap = document.createElement('span')
  iconWrap.className = 'up-icon'
  const icon = document.createElement('img')
  icon.className = 'up-icon-img'
  icon.src = './icons/' + u.icon + '.svg'
  icon.alt = ''
  icon.setAttribute('aria-hidden', 'true')
  icon.width = 40
  icon.height = 40
  iconWrap.append(icon)
  const name = document.createElement('span')
  name.className = 'up-name'
  name.textContent = t(lang, u.id)
  const sub = document.createElement('span')
  sub.className = 'up-sub'
  sub.textContent = t(lang, u.id + 's')
  const effect = document.createElement('span')
  effect.className = 'up-effect'
  effect.textContent = effectText(lang, run, index)
  const mile = document.createElement('span')
  mile.className = 'up-mile'
  mile.textContent = mileText(lang, run.upgrades[index])
  const buy = document.createElement('span')
  buy.className = 'up-buy'
  const lv = document.createElement('span')
  lv.textContent = t(lang, 'level') + ' ' + run.upgrades[index]
  const price = document.createElement('span')
  price.className = 'cost'
  price.textContent = priceText(lang, run, priceInfo)
  buy.append(lv, price)
  btn.append(iconWrap, name, sub, effect, mile, buy)
  return btn
}

export function refreshCard(btn: HTMLButtonElement, lang: Lang, run: RunState): void {
  const i = Number(btn.dataset.upgrade)
  const u = UPGRADES[i]
  if (!u) return
  const priceInfo = shopCost(run, i)
  const disabled = String(!priceInfo.afford)
  if (btn.getAttribute('aria-disabled') !== disabled) btn.setAttribute('aria-disabled', disabled)
  const price = btn.querySelector('.cost')
  const text = priceText(lang, run, priceInfo)
  if (price && price.textContent !== text) price.textContent = text
  const lv = btn.querySelector('.up-buy span')
  const lvText = t(lang, 'level') + ' ' + run.upgrades[i]
  if (lv && lv.textContent !== lvText) lv.textContent = lvText
  const mile = btn.querySelector('.up-mile')
  const mileNow = mileText(lang, run.upgrades[i])
  if (mile && mile.textContent !== mileNow) mile.textContent = mileNow
  const effect = btn.querySelector('.up-effect')
  const fx = effectText(lang, run, i)
  if (effect && effect.textContent !== fx) effect.textContent = fx
}
