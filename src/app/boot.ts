import { ensureSceneSprites } from '../engine/draw'
import { createParticles } from '../engine/particles'
import { fitCanvas } from '../engine/canvas'
import { sceneSize } from '../engine/motion'
import { persistSave } from '../game/storage'
import { t } from '../i18n'
import { buildHeader } from '../ui/header'
import { buildMenu, buildName, buildTitle } from '../ui/cover'
import { buildDialog, openAchievements, openScores } from '../ui/dialog'
import { buildPlay } from '../ui/play'
import { buildWin } from '../ui/win'
import { clearNotes, refreshNotes } from '../ui/notify'
import { renderShop } from '../ui/shop'
import { createPopups, clearPopups } from '../vfx/popups'
import { preloadVfx } from '../vfx/preload'
import { clearStickers, createStickers } from '../vfx/stickers'
import { continueRun, showScreen, startNewRun, syncChrome } from './flow'
import { createModel } from './model'
import { bakeCenter, chaosBurst, clickAt, pointerWorld, purchase, resetFx, tickPlay, type PlayFx } from './play'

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
  buildPlay(main)
  buildWin(main)
  buildDialog(root)
  const preload = document.createElement('div')
  preload.className = 'preload'
  preload.id = 'preload'
  preload.setAttribute('aria-hidden', 'true')
  root.append(preload)
  preloadVfx(preload)
  const canvas = document.getElementById('world') as HTMLCanvasElement
  const layer = document.getElementById('fx') as HTMLElement
  const fx: PlayFx = {
    canvas,
    view: fitCanvas(canvas, sceneSize().w, sceneSize().h),
    particles: createParticles(),
    stickers: createStickers(layer),
    popups: createPopups(layer)
  }
  ensureSceneSprites(1)
  wire(model, fx)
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
    ensureSceneSprites(model.save.run.level)
  })
  document.getElementById('newGameBtn')?.addEventListener('click', () => showScreen(model, 'name'))
  document.getElementById('achievementsBtn')?.addEventListener('click', () => openAchievements(model.save.lang, model.save.achievements))
  document.getElementById('highscoresBtn')?.addEventListener('click', () => openScores(model.save.lang, model.save.scores, model.save.name))
  document.getElementById('startForm')?.addEventListener('submit', (e) => {
    e.preventDefault()
    const input = document.getElementById('nameInput') as HTMLInputElement
    let name = input.value.trim() || t(model.save.lang, 'defaultName')
    if (model.save.lang === 'ru') name = stripDashes(name)
    startNewRun(model, name)
    renderShop(model.save.lang, model.save.run)
    ensureSceneSprites(1)
  })
  document.getElementById('nameInput')?.addEventListener('input', (e) => {
    const input = e.target as HTMLInputElement
    if (model.save.lang === 'ru') input.value = stripDashes(input.value)
  })
  document.getElementById('again')?.addEventListener('click', () => showScreen(model, 'name'))
  document.getElementById('winMenu')?.addEventListener('click', () => showScreen(model, 'menu'))
  document.getElementById('winAch')?.addEventListener('click', () => openAchievements(model.save.lang, model.save.achievements))
  document.getElementById('menuBtn')?.addEventListener('click', () => {
    persistSave(model.save)
    showScreen(model, 'menu')
  })
  document.getElementById('closeDialog')?.addEventListener('click', () => (document.getElementById('dialog') as HTMLDialogElement).close())
  document.getElementById('dialog')?.addEventListener('close', () => document.getElementById('achievementsBtn')?.focus())
  document.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((b) => {
    b.addEventListener('click', () => {
      model.save.lang = b.dataset.lang === 'ru' ? 'ru' : 'en'
      persistSave(model.save)
      syncChrome(model)
      refreshNotes(model.save.lang)
      if (model.screen === 'play') renderShop(model.save.lang, model.save.run)
    })
  })
  document.getElementById('motion')?.addEventListener('click', () => {
    model.save.reduced = !model.save.reduced
    clearStickers(fx.stickers)
    clearPopups(fx.popups)
    resetFx(fx)
    clearNotes()
    persistSave(model.save)
    syncChrome(model)
  })
  fx.canvas.addEventListener('pointerdown', (ev) => {
    if (model.screen !== 'play') return
    const p = pointerWorld(fx, ev)
    clickAt(model, fx, p.x, p.y, p.wx, p.wy)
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
    const btn = (e.target as HTMLElement).closest('[data-upgrade]') as HTMLElement | null
    if (!btn) return
    purchase(model, Number(btn.dataset.upgrade), fx)
  })
}

function stripDashes(value: string): string {
  return [...value].filter((ch) => {
    const c = ch.charCodeAt(0)
    return c !== 45 && (c < 0x2010 || c > 0x2015) && c !== 0x2212
  }).join('')
}
