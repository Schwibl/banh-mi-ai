import { formatInt } from '../game/math'
import type { RunState } from '../game/state'
import { UPGRADES, upgradeCost } from '../game/upgrades'
import { t, type Lang } from '../i18n'

export function renderShop(lang: Lang, run: RunState): void {
  fill('clickShop', 'click', lang, run)
  fill('autoShop', 'auto', lang, run)
}

export function refreshShop(lang: Lang, run: RunState): void {
  const buttons = document.querySelectorAll<HTMLButtonElement>('#shop [data-upgrade]')
  for (const btn of buttons) {
    const i = Number(btn.dataset.upgrade)
    const u = UPGRADES[i]
    if (!u) continue
    const cost = upgradeCost(u, run.upgrades[i])
    const afford = run.total >= cost && run.upgrades[i] < 255
    const disabled = String(!afford)
    if (btn.getAttribute('aria-disabled') !== disabled) btn.setAttribute('aria-disabled', disabled)
    const price = btn.querySelector('.cost')
    const text = t(lang, afford ? 'buy' : 'need') + ' ' + formatInt(cost, lang)
    if (price && price.textContent !== text) price.textContent = text
    const lv = btn.querySelector('.up-buy span')
    const lvText = t(lang, 'level') + ' ' + run.upgrades[i]
    if (lv && lv.textContent !== lvText) lv.textContent = lvText
  }
}

function fill(id: string, kind: 'click' | 'auto', lang: Lang, run: RunState): void {
  const host = document.getElementById(id)
  if (!host) return
  const focused = (document.activeElement as HTMLElement | null)?.dataset?.upgrade
  const scroll = host.scrollTop
  host.replaceChildren()
  for (let i = 0; i < UPGRADES.length; i++) {
    const u = UPGRADES[i]
    if (u.kind !== kind || u.unlock > run.level) continue
    const cost = upgradeCost(u, run.upgrades[i])
    const afford = run.total >= cost && run.upgrades[i] < 255
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'upgrade'
    btn.dataset.upgrade = String(i)
    btn.setAttribute('aria-disabled', String(!afford))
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
    effect.textContent = '+' + formatInt(u.power, lang) + ' ' + t(lang, kind === 'click' ? 'perClick' : 'perSec')
    const buy = document.createElement('span')
    buy.className = 'up-buy'
    const lv = document.createElement('span')
    lv.textContent = t(lang, 'level') + ' ' + run.upgrades[i]
    const price = document.createElement('span')
    price.className = 'cost'
    price.textContent = t(lang, afford ? 'buy' : 'need') + ' ' + formatInt(cost, lang)
    buy.append(lv, price)
    btn.append(iconWrap, name, sub, effect, buy)
    host.append(btn)
  }
  const group = host.parentElement
  if (group) {
    host.scrollTop = scroll
    let hint = group.querySelector('.shop-hint')
    if (!hint) {
      hint = document.createElement('div')
      hint.className = 'shop-hint'
      group.append(hint)
    }
    hint.textContent = t(lang, 'scrollHint')
    syncCue(group)
    if (!group.dataset.cue) {
      group.dataset.cue = '1'
      group.addEventListener('scroll', () => syncCue(group))
      host.addEventListener('scroll', () => syncCue(group))
    }
  }
  if (focused) {
    const node = host.querySelector<HTMLElement>('[data-upgrade="' + focused + '"]')
    if (node) node.focus({ preventScroll: true })
  }
}

function syncCue(group: HTMLElement): void {
  const items = group.querySelector('.shop-items') as HTMLElement | null
  const scroller = items && items.scrollHeight > items.clientHeight + 4 ? items : group
  const more = scroller.scrollHeight > scroller.clientHeight + 4
  const atBottom = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 8
  const show = more && !atBottom
  const hint = group.querySelector('.shop-hint')
  const fade = group.querySelector('.shop-fade')
  if (hint) hint.toggleAttribute('hidden', !show)
  if (fade) fade.toggleAttribute('hidden', !show)
}
