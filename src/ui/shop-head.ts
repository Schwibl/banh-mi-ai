import { formatInt } from '../game/math'
import { RECIPES, recipeCost, recipeOwned, type RecipeDef } from '../game/recipes'
import type { RunState } from '../game/state'
import { UPGRADES } from '../game/upgrades'
import { t, type Lang } from '../i18n'
import { el } from './dom'

let recipeLang: Lang = 'en'
let recipePointer = 'mouse'
let recipeArmed = -1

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
  const detail = el('p', 'recipe-detail')
  detail.id = 'recipeDetail'
  const cue = el('p', 'recipe-cue')
  cue.id = 'recipeCue'
  cue.hidden = true
  recipes.append(title, row, detail, cue)
  shop.append(head, recipes)
}

function recipeNum(lang: Lang, value: number): string {
  const text = String(value)
  return lang === 'ru' ? text.split('.').join(',') : text
}

function recipeFx(lang: Lang, r: RecipeDef): string {
  const n = recipeNum(lang, r.value)
  if (r.kind === 'unit') return t(lang, UPGRADES[r.unit].id) + ' x' + n
  const key = r.kind === 'click' ? 'fxClick' : r.kind === 'auto' ? 'fxAuto' : r.kind === 'synergy' ? 'fxSyn' : 'fxYeast'
  return t(lang, key).split('{n}').join(n)
}

export function showRecipeDetail(index: number): void {
  const node = document.getElementById('recipeDetail')
  const r = RECIPES[index]
  if (!node || !r) return
  node.textContent = t(recipeLang, r.id) + ': ' + t(recipeLang, r.id + 's')
  node.scrollIntoView({ block: 'nearest', inline: 'nearest' })
}

function setRecipeCue(show: boolean): void {
  const cue = document.getElementById('recipeCue')
  if (!cue) return
  cue.hidden = !show
  if (show) cue.textContent = t(recipeLang, 'recipeAgain')
}

function bindRecipeRow(row: HTMLElement): void {
  if (row.dataset.bound) return
  row.dataset.bound = '1'
  const pick = (ev: Event) => {
    const btn = (ev.target as HTMLElement | null)?.closest?.('[data-recipe]') as HTMLElement | null
    if (btn?.dataset.recipe) showRecipeDetail(Number(btn.dataset.recipe))
  }
  row.addEventListener('focusin', pick)
  row.addEventListener('pointerover', pick)
  row.addEventListener('pointerdown', (ev) => {
    recipePointer = ev.pointerType || 'mouse'
  })
}

export function recipeTap(index: number, run: RunState, keyboard = false): boolean {
  showRecipeDetail(index)
  const r = RECIPES[index]
  if (!r || recipeOwned(run.recipes, index) || run.total < recipeCost(run, index)) {
    recipeArmed = -1
    setRecipeCue(false)
    return false
  }
  if (!keyboard && recipePointer === 'touch' && recipeArmed !== index) {
    recipeArmed = index
    setRecipeCue(true)
    return false
  }
  recipeArmed = -1
  setRecipeCue(false)
  return true
}

function recipeOrder(run: RunState): number[] {
  const open: number[] = []
  const owned: number[] = []
  for (let i = 0; i < RECIPES.length; i++) {
    if (RECIPES[i].unlock > run.level) continue
    if (recipeOwned(run.recipes, i)) owned.push(i)
    else open.push(i)
  }
  return open.concat(owned)
}

export function renderRecipes(lang: Lang, run: RunState): void {
  const host = document.getElementById('recipeRow')
  if (!host) return
  recipeLang = lang
  bindRecipeRow(host)
  const focused = (document.activeElement as HTMLElement | null)?.dataset?.recipe
  host.replaceChildren()
  host.dataset.bits = String(run.recipes)
  host.dataset.level = String(run.level)
  host.dataset.lang = lang
  for (const i of recipeOrder(run)) {
    const r = RECIPES[i]
    const owned = recipeOwned(run.recipes, i)
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = owned ? 'recipe recipe--owned' : 'recipe'
    btn.dataset.recipe = String(i)
    btn.title = t(lang, r.id) + ': ' + t(lang, r.id + 's')
    btn.setAttribute('aria-label', t(lang, r.id) + ': ' + t(lang, r.id + 's'))
    btn.setAttribute('aria-disabled', String(owned || run.total < recipeCost(run, i)))
    const name = document.createElement('span')
    name.className = 'recipe-name'
    name.textContent = t(lang, r.id)
    const fx = document.createElement('span')
    fx.className = 'recipe-effect'
    fx.textContent = recipeFx(lang, r)
    const cost = document.createElement('span')
    cost.className = 'recipe-cost'
    cost.textContent = owned ? t(lang, 'done') : formatInt(recipeCost(run, i), lang)
    btn.append(name, fx, cost)
    host.append(btn)
  }
  if (focused) {
    const node = host.querySelector<HTMLElement>('[data-recipe="' + focused + '"]')
    if (node) node.focus({ preventScroll: true })
  }
}

export function refreshRecipes(lang: Lang, run: RunState): void {
  const host = document.getElementById('recipeRow')
  if (!host) return
  if (host.dataset.bits !== String(run.recipes) || host.dataset.level !== String(run.level) || host.dataset.lang !== lang) {
    renderRecipes(lang, run)
    return
  }
  const buttons = host.querySelectorAll<HTMLButtonElement>('[data-recipe]')
  for (const btn of buttons) {
    const i = Number(btn.dataset.recipe)
    const r = RECIPES[i]
    if (!r) continue
    const owned = recipeOwned(run.recipes, i)
    const disabled = String(owned || run.total < recipeCost(run, i))
    if (btn.getAttribute('aria-disabled') !== disabled) btn.setAttribute('aria-disabled', disabled)
    const cost = btn.querySelector('.recipe-cost')
    const text = owned ? t(lang, 'done') : formatInt(recipeCost(run, i), lang)
    if (cost && cost.textContent !== text) cost.textContent = text
    const name = btn.querySelector('.recipe-name')
    const label = t(lang, r.id)
    if (name && name.textContent !== label) name.textContent = label
    const fx = btn.querySelector('.recipe-effect')
    const fxText = recipeFx(lang, r)
    if (fx && fx.textContent !== fxText) fx.textContent = fxText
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
