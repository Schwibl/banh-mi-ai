import { formatInt } from '../game/math'
import { RECIPES, recipeOwned } from '../game/recipes'
import type { RunState } from '../game/state'
import { t, type Lang } from '../i18n'
import { el } from './dom'

export function buildShopChrome(shop: HTMLElement): void {
  const head = el('div', 'shop-toolbar panel')
  const buy = el('div', 'buy-toggle')
  buy.id = 'buyToggle'
  buy.setAttribute('role', 'group')
  for (const mode of [0, 1, 2]) {
    const btn = el('button')
    btn.type = 'button'
    btn.dataset.buy = String(mode)
    btn.id = mode === 0 ? 'buy1' : mode === 1 ? 'buy10' : 'buyMax'
    buy.append(btn)
  }
  head.append(buy)
  const recipes = el('div', 'recipe-panel panel')
  const title = el('h2')
  title.id = 'recipeTitle'
  const row = el('div', 'recipe-row')
  row.id = 'recipeRow'
  recipes.append(title, row)
  shop.append(head, recipes)
}

export function renderRecipes(lang: Lang, run: RunState): void {
  const host = document.getElementById('recipeRow')
  if (!host) return
  const focused = (document.activeElement as HTMLElement | null)?.dataset?.recipe
  host.replaceChildren()
  for (let i = 0; i < RECIPES.length; i++) {
    const r = RECIPES[i]
    if (r.unlock > run.level) continue
    const owned = recipeOwned(run.recipes, i)
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'recipe'
    btn.dataset.recipe = String(i)
    btn.title = t(lang, r.id) + ': ' + t(lang, r.id + 's')
    btn.setAttribute('aria-disabled', String(owned || run.total < r.cost))
    const name = document.createElement('span')
    name.className = 'recipe-name'
    name.textContent = t(lang, r.id)
    const cost = document.createElement('span')
    cost.className = 'recipe-cost'
    cost.textContent = owned ? t(lang, 'done') : formatInt(r.cost, lang)
    btn.append(name, cost)
    host.append(btn)
  }
  if (focused) {
    const node = host.querySelector<HTMLElement>('[data-recipe="' + focused + '"]')
    if (node) node.focus({ preventScroll: true })
  }
}

export function refreshRecipes(lang: Lang, run: RunState): void {
  const buttons = document.querySelectorAll<HTMLButtonElement>('#recipeRow [data-recipe]')
  let shown = 0
  for (let i = 0; i < RECIPES.length; i++) if (RECIPES[i].unlock <= run.level) shown++
  if (buttons.length !== shown) {
    renderRecipes(lang, run)
    return
  }
  for (const btn of buttons) {
    const i = Number(btn.dataset.recipe)
    const r = RECIPES[i]
    if (!r) continue
    const owned = recipeOwned(run.recipes, i)
    const disabled = String(owned || run.total < r.cost)
    if (btn.getAttribute('aria-disabled') !== disabled) btn.setAttribute('aria-disabled', disabled)
    const cost = btn.querySelector('.recipe-cost')
    const text = owned ? t(lang, 'done') : formatInt(r.cost, lang)
    if (cost && cost.textContent !== text) cost.textContent = text
    const name = btn.querySelector('.recipe-name')
    const label = t(lang, r.id)
    if (name && name.textContent !== label) name.textContent = label
    btn.title = t(lang, r.id) + ': ' + t(lang, r.id + 's')
  }
}

export function refreshBuyToggle(lang: Lang, run: RunState): void {
  const group = document.getElementById('buyToggle')
  if (group) group.setAttribute('aria-label', t(lang, 'shopBuy'))
  document.querySelectorAll<HTMLButtonElement>('#buyToggle [data-buy]').forEach((btn) => {
    const mode = Number(btn.dataset.buy)
    btn.setAttribute('aria-pressed', String(run.buyMode === mode))
    const key = mode === 2 ? 'buyMax' : mode === 1 ? 'buy10' : 'buy1'
    if (btn.textContent !== t(lang, key)) btn.textContent = t(lang, key)
  })
  const lab = document.getElementById('recipeTitle')
  if (lab) lab.textContent = t(lang, 'recipes')
}
