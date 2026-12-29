import { fitCanvas } from '../engine/canvas'
import { createParticles } from '../engine/particles'
import { preloadMaps } from '../engine/maps'
import { persistSave } from '../game/storage'
import { releaseSave } from '../game/save-extra'
import { t } from '../i18n'
import { buildHeader } from '../ui/header'
import { buildMenu, buildName, buildTitle } from '../ui/cover'
import { buildIntro } from '../ui/intro'
import { buildDialog, openAchievements, openScores, restoreDialogFocus } from '../ui/dialog'
import { buildPlay } from '../ui/play'
import { buildWin } from '../ui/win'
import { clearNotes, refreshNotes } from '../ui/notify'
import { renderShop } from '../ui/shop'
import { recipeTap } from '../ui/shop-head'
import { renderHud } from '../ui/hud'
import { createPopups, clearPopups } from '../vfx/popups'
import { preloadVfx } from '../vfx/preload'
import { clearStickers, createStickers } from '../vfx/stickers'
import { continueRun, persistWorld, showScreen, startNewRun, syncChrome } from './flow'
import { createModel } from './model'
import { bakeCenter, chaosBurst, clickAt, hoverAt, pointerCss, type PlayFx } from './play'
import { tapGolden } from './play-golden'
import { changeBuyMode, purchase, purchaseRecipe } from './play-shop'
import { installQa } from './qa'
import { bootWorld, resetFx, tickPlay } from './play-tick'
import { wirePrestige } from './wire-prestige'

export function boot(): void {
  const root = document.getElementById('app')
  if (!root) return
  root.classList.add('app')
  const model = createModel()
  buildHeader(root)
  const main = document.createElement('main')
  root.append(main)
  buildTitle(main)
  buildMenu(main)
  buildName(main)
  buildIntro(main)
  buildPlay(main)
  buildWin(main)
  buildDialog(root)
  const preload = document.createElement('div')
  preload.className = 'preload'
  preload.id = 'preload'
  preload.setAttribute('aria-hidden', 'true')
  root.append(preload)
  preloadVfx(preload)
  preloadMaps()
  const canvas = document.getElementById('world') as HTMLCanvasElement
  const layer = document.getElementById('fx') as HTMLElement
  const goldLayer = document.getElementById('goldenPops') as HTMLElement
  const fx: PlayFx = {
    canvas,
    view: fitCanvas(canvas, canvas.clientWidth || 1, canvas.clientHeight || 1),
    particles: createParticles(),
    stickers: createStickers(layer),
    popups: createPopups(layer, goldLayer)
  }
  bootWorld(model)
  if (model.save.migrated) model.save.migrated = false
  wire(model, fx)
  wirePrestige(model)
  installQa(model, fx)
  showScreen(model, 'title')
  const loop = (now: number) => {
    const dt = Math.min(50, now - model.lastNow)
    model.lastNow = now
    tickPlay(model, fx, now, dt)
    requestAnimationFrame(loop)
  }
  requestAnimationFrame(loop)
}

function wire(model: ReturnType<typeof createModel>, fx: PlayFx): void {
  document.getElementById('toMenu')?.addEventListener('click', () => showScreen(model, 'menu'))
  document.getElementById('continueBtn')?.addEventListener('click', () => {
    continueRun(model)
    renderShop(model.save.lang, model.save.run)
  })
  document.getElementById('newGameBtn')?.addEventListener('click', () => showScreen(model, 'name'))
  document.getElementById('saveFreshBtn')?.addEventListener('click', () => {
    releaseSave()
    persistSave(model.save)
    model.saveWait = false
    syncChrome(model)
  })
  document.getElementById('saveWaitBtn')?.addEventListener('click', () => {
    model.saveWait = true
    syncChrome(model)
  })
  document.getElementById('achievementsBtn')?.addEventListener('click', () => openAchievements(model.save.lang, model.save.achievements))
  document.getElementById('highscoresBtn')?.addEventListener('click', () => openScores(model.save.lang, model.save.scores, model.save.name))
  document.getElementById('startForm')?.addEventListener('submit', (e) => {
    e.preventDefault()
    const input = document.getElementById('nameInput') as HTMLInputElement
    let name = input.value.trim() || t(model.save.lang, 'defaultName')
    if (model.save.lang === 'ru') name = stripDashes(name)
    startNewRun(model, name)
  })
  document.getElementById('introStartBtn')?.addEventListener('click', () => {
    showScreen(model, 'play')
    renderShop(model.save.lang, model.save.run)
  })
  document.getElementById('nameInput')?.addEventListener('input', (e) => {
    const input = e.target as HTMLInputElement
    if (model.save.lang === 'ru') input.value = stripDashes(input.value)
  })
  document.getElementById('again')?.addEventListener('click', () => showScreen(model, 'name'))
  document.getElementById('winMenu')?.addEventListener('click', () => showScreen(model, 'menu'))
  document.getElementById('winAch')?.addEventListener('click', () => openAchievements(model.save.lang, model.save.achievements, 'winAch'))
  document.getElementById('menuBtn')?.addEventListener('click', () => {
    persistWorld(model)
    showScreen(model, 'menu')
  })
  document.getElementById('closeDialog')?.addEventListener('click', () => (document.getElementById('dialog') as HTMLDialogElement).close())
  document.getElementById('dialog')?.addEventListener('close', () => restoreDialogFocus())
  document.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((b) => {
    b.addEventListener('click', () => {
      model.save.lang = b.dataset.lang === 'ru' ? 'ru' : 'en'
      persistSave(model.save)
      syncChrome(model)
      refreshNotes(model.save.lang)
      if (model.screen === 'play') {
        renderShop(model.save.lang, model.save.run)
        renderHud(model.save.lang, model.save.run, performance.now(), Math.min(100, model.save.run.bakes * 1.2))
      }
    })
  })
  document.getElementById('motion')?.addEventListener('click', () => {
    model.save.reduced = !model.save.reduced
    model.world.reduced = model.save.reduced
    clearStickers(fx.stickers)
    clearPopups(fx.popups)
    resetFx(fx)
    clearNotes()
    persistSave(model.save)
    syncChrome(model)
  })
  fx.canvas.addEventListener('pointerdown', (ev) => {
    if (model.screen !== 'play') return
    const p = pointerCss(fx, ev)
    clickAt(model, fx, p.x, p.y)
  })
  fx.canvas.addEventListener('pointermove', (ev) => {
    if (model.screen !== 'play') return
    const p = pointerCss(fx, ev)
    hoverAt(model, fx, p.x, p.y)
  })
  fx.canvas.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      bakeCenter(model, fx)
    }
  })
  document.getElementById('bake')?.addEventListener('click', () => bakeCenter(model, fx))
  document.getElementById('chaos')?.addEventListener('click', () => chaosBurst(model, fx))
  document.getElementById('shop')?.addEventListener('click', (e) => {
    const node = e.target as HTMLElement
    const buy = node.closest('[data-buy]') as HTMLElement | null
    if (buy) {
      changeBuyMode(model, Number(buy.dataset.buy))
      return
    }
    const recipe = node.closest('[data-recipe]') as HTMLElement | null
    if (recipe) {
      const index = Number(recipe.dataset.recipe)
      if (recipeTap(index, model.save.run, e.detail === 0)) purchaseRecipe(model, index, fx)
      return
    }
    const btn = node.closest('[data-upgrade]') as HTMLElement | null
    if (!btn) return
    purchase(model, Number(btn.dataset.upgrade), fx)
  })
  document.getElementById('goldenBanh')?.addEventListener('click', (e) => {
    e.stopPropagation()
    tapGolden(model, fx)
  })
}

function stripDashes(value: string): string {
  return [...value].filter((ch) => {
    const c = ch.charCodeAt(0)
    return c !== 45 && (c < 0x2010 || c > 0x2015) && c !== 0x2212
  }).join('')
}
