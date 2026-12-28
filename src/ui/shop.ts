import { iconSvg } from '../art/catalog'
import { formatInt } from '../game/math'
import type { RunState } from '../game/state'
import { UPGRADES, upgradeCost } from '../game/upgrades'
import { t, type Lang } from '../i18n'

export function renderShop(lang: Lang, run: RunState): void {
  fill('clickShop', 'click', lang, run)
  fill('autoShop', 'auto', lang, run)
}

function fill(id: string, kind: 'click' | 'auto', lang: Lang, run: RunState): void {
  const host = document.getElementById(id)
  if (!host) return
  const focused = (document.activeElement as HTMLElement | null)?.dataset?.upgrade
  host.replaceChildren()
  for (let i = 0; i < UPGRADES.length; i++) {
    const u = UPGRADES[i]
    if (u.kind !== kind || u.unlock > run.level) continue
    const cost = upgradeCost(u, run.upgrades[i])
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'upgrade'
    btn.dataset.upgrade = String(i)
    btn.setAttribute('aria-disabled', String(run.total < cost))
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
    price.textContent = (run.total < cost ? t(lang, 'need') : t(lang, 'buy')) + ' ' + formatInt(cost, lang)
    buy.append(lv, price)
    btn.append(icon, name, effect, buy)
    host.append(btn)
  }
  if (focused) {
    const el = host.querySelector<HTMLElement>('[data-upgrade="' + focused + '"]')
    if (el) el.focus({ preventScroll: true })
  }
}
