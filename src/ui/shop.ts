import { iconSvg } from '../art/catalog'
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
    const text = (afford ? t(lang, 'buy') : t(lang, 'need')) + ' ' + formatInt(cost, lang)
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
  const scroll = host.parentElement?.scrollTop ?? 0
  host.replaceChildren()
  for (let i = UPGRADES.length - 1; i >= 0; i--) {
    const u = UPGRADES[i]
    if (u.kind !== kind || u.unlock > run.level) continue
    const cost = upgradeCost(u, run.upgrades[i])
    const afford = run.total >= cost && run.upgrades[i] < 255
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'upgrade'
    btn.dataset.upgrade = String(i)
    btn.setAttribute('aria-disabled', String(!afford))
    const icon = document.createElement('span')
    icon.className = 'up-icon'
    icon.innerHTML = iconSvg(u.icon)
    const name = document.createElement('span')
    name.className = 'up-name'
    name.textContent = t(lang, u.id)
    const effect = document.createElement('span')
    effect.className = 'up-effect'
    effect.textContent = '+' + formatInt(u.power, lang) + ' ' + t(lang, kind === 'click' ? 'perClick' : 'perSec')
    const buy = document.createElement('span')
    buy.className = 'up-buy'
    const lv = document.createElement('span')
    lv.textContent = t(lang, 'level') + ' ' + run.upgrades[i]
    const price = document.createElement('span')
    price.className = 'cost'
    price.textContent = (afford ? t(lang, 'buy') : t(lang, 'need')) + ' ' + formatInt(cost, lang)
    buy.append(lv, price)
    btn.append(icon, name, effect, buy)
    host.append(btn)
  }
  if (host.parentElement) host.parentElement.scrollTop = scroll
  if (focused) {
    const el = host.querySelector<HTMLElement>('[data-upgrade="' + focused + '"]')
    if (el) el.focus({ preventScroll: true })
  }
}
