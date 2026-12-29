import type { RunState } from '../game/state'
import { UPGRADES } from '../game/upgrades'
import { t, type Lang } from '../i18n'
import { makeCard, refreshCard } from './shop-card'
import { refreshRecipes, refreshBuyToggle, renderRecipes } from './shop-head'

export function renderShop(lang: Lang, run: RunState): void {
  renderRecipes(lang, run)
  refreshBuyToggle(lang, run)
  fill('clickShop', 'click', lang, run)
  fill('autoShop', 'auto', lang, run)
}

export function refreshShop(lang: Lang, run: RunState): void {
  refreshBuyToggle(lang, run)
  refreshRecipes(lang, run)
  const buttons = document.querySelectorAll<HTMLButtonElement>('#shop [data-upgrade]')
  for (const btn of buttons) refreshCard(btn, lang, run)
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
    host.append(makeCard(lang, run, i))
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
