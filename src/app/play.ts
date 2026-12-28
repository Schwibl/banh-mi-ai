import { applyChaos, applyClick, applyTick, buyUpgrade } from '../game/actions'
import { levelDestruction, levelProgress } from '../game/progression'
import { persistSave } from '../game/storage'
import { pops } from '../i18n'
import { beginFrame, fitCanvas, pointerToWorld, type ViewMap } from '../engine/canvas'
import { drawScene, ensureSceneSprites } from '../engine/draw'
import { hitItem } from '../engine/hit'
import { burstParticles, clearParticles, drawParticles, stepParticles, type ParticlePool } from '../engine/particles'
import { isMobile, sceneSize } from '../engine/motion'
import { sceneOf } from '../scenes/catalog'
import { renderHud } from '../ui/hud'
import { refreshShop, renderShop } from '../ui/shop'
import { showMono, showToast } from '../ui/notify'
import { spawnPopup, stepPopups, type PopupPool } from '../vfx/popups'
import { spawnStickers, stepStickers, type StickerPool } from '../vfx/stickers'
import { completeWin, syncChrome } from './flow'
import type { AppModel } from './model'

export type PlayFx = {
  canvas: HTMLCanvasElement
  view: ViewMap
  particles: ParticlePool
  stickers: StickerPool
  popups: PopupPool
}

export function clickAt(model: AppModel, fx: PlayFx, x: number, y: number, worldX: number, worldY: number): void {
  const now = performance.now()
  const dest = levelDestruction(model.save.run, now)
  const idx = hitItem(sceneOf(model.save.run.level).items, dest, worldX, worldY, fx.view.worldW, fx.view.worldH)
  if (idx >= 0) {
    model.squashIndex = idx
    model.squashT = 0
  }
  const result = applyClick(model.save, now, model.chaosCount, dest)
  fireBurst(model, fx, x, y, false, idx)
  afterAction(model, result.advanced, result.unlocked)
}

export function bakeCenter(model: AppModel, fx: PlayFx): void {
  const r = fx.canvas.getBoundingClientRect()
  clickAt(model, fx, r.width / 2, r.height / 2, fx.view.worldW / 2, fx.view.worldH / 2)
}

export function chaosBurst(model: AppModel, fx: PlayFx): void {
  const now = performance.now()
  const dest = levelDestruction(model.save.run, now)
  const result = applyChaos(model.save, now, model.chaosCount + 1, dest)
  if (!result) return
  model.chaosCount++
  const r = fx.canvas.getBoundingClientRect()
  fireBurst(model, fx, r.width / 2, r.height / 2, true, -1)
  afterAction(model, result.advanced, result.unlocked)
}

export function purchase(model: AppModel, index: number, fx: PlayFx): void {
  const unlocked = buyUpgrade(model.save, index, performance.now())
  if (!unlocked) return
  for (const id of unlocked) showToast(model.save.lang, id)
  const r = fx.canvas.getBoundingClientRect()
  fireBurst(model, fx, r.width * 0.65, r.height * 0.45, false, -1)
  renderShop(model.save.lang, model.save.run)
  persistSave(model.save)
}

function fireBurst(model: AppModel, fx: PlayFx, x: number, y: number, chaos: boolean, idx: number): void {
  const mobile = isMobile()
  const words = pops(model.save.lang)
  const kind = idx >= 0 ? sceneOf(model.save.run.level).items[idx].kind : 'bread'
  if (!model.save.reduced) burstParticles(fx.particles, x, y, chaos ? (mobile ? 30 : 60) : (mobile ? 12 : 22), mobile)
  spawnStickers(fx.stickers, model.save.run.level, x, y, fx.view.cssW, fx.view.cssH, chaos, model.save.reduced)
  if (chaos) {
    words.forEach((word, i) => spawnPopup(fx.popups, word, fx.view.cssW * (0.2 + (i % 3) * 0.3), fx.view.cssH * (0.3 + Math.floor(i / 3) * 0.35), fx.view.cssW, fx.view.cssH, i, i * 0.035))
  } else {
    const first = kind === 'person' || kind === 'victim' ? words[model.save.run.clicks % 2] : words[(model.save.run.clicks + 1) % words.length]
    spawnPopup(fx.popups, first, x, y - 12, fx.view.cssW, fx.view.cssH, 0, 0)
    spawnPopup(fx.popups, '+' + Math.floor(model.save.run.clickPower) + (model.save.lang === 'ru' ? ' Бан Ми' : ' Banh Mi'), x + 24, y + 42, fx.view.cssW, fx.view.cssH, 2, 0.06)
  }
}

function afterAction(model: AppModel, advanced: 'stay' | 'next' | 'win', unlocked: string[]): void {
  for (const id of unlocked) showToast(model.save.lang, id)
  if (advanced === 'next') {
    model.zoom = 0
    model.lastMonoLevel = 0
    ensureSceneSprites(model.save.run.level)
    syncChrome(model)
    renderShop(model.save.lang, model.save.run)
    speak(model, 0)
  }
  if (advanced === 'win') completeWin(model)
  persistSave(model.save)
  refreshShop(model.save.lang, model.save.run)
}

export function speak(model: AppModel, slot: 0 | 1 | 2): void {
  showMono(model.save.lang, model.save.run.level, slot)
}

export function tickPlay(model: AppModel, fx: PlayFx, now: number, dt: number): void {
  if (model.screen !== 'play') return
  const destNow = levelDestruction(model.save.run, now)
  const result = applyTick(model.save, now, dt, model.chaosCount, destNow)
  if (result.advanced === 'next' || result.advanced === 'win') afterAction(model, result.advanced, result.unlocked)
  else for (const id of result.unlocked) showToast(model.save.lang, id)
  const dest = levelDestruction(model.save.run, now)
  if (model.squashT < 1) model.squashT = Math.min(1, model.squashT + dt / 380)
  if (model.zoom < 1) model.zoom = Math.min(1, model.zoom + dt / 450)
  stepParticles(fx.particles, dt / 1000)
  stepStickers(fx.stickers, dt / 1000, model.save.reduced)
  stepPopups(fx.popups, dt / 1000, model.save.reduced)
  fx.view = fitCanvas(fx.canvas, sceneSize().w, sceneSize().h)
  const ctx = beginFrame(fx.canvas, fx.view)
  drawScene(ctx, model.save.run.level, dest, fx.view.worldW, fx.view.worldH, { index: model.squashIndex, t: model.squashT }, model.save.reduced, model.zoom)
  ctx.restore()
  const css = fx.canvas.getContext('2d')
  if (css && !model.save.reduced) {
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    css.setTransform(dpr, 0, 0, dpr, 0, 0)
    drawParticles(css, fx.particles)
  }
  if (now - model.hudAt > 100) {
    model.hudAt = now
    renderHud(model.save.lang, model.save.run, now)
    refreshShop(model.save.lang, model.save.run)
    maybeMono(model, now)
  }
  if (now - model.saveAt > 2000) {
    model.saveAt = now
    persistSave(model.save)
  }
}

function maybeMono(model: AppModel, now: number): void {
  const level = model.save.run.level
  const progress = Math.max(levelProgress(model.save.run, now), levelDestruction(model.save.run, now))
  if (model.lastMonoLevel !== level) {
    model.lastMonoLevel = level
    model.lastMonoBand = 0
    speak(model, 0)
    return
  }
  const band = progress > 0.85 ? 2 : progress > 0.45 ? 1 : 0
  if (band > model.lastMonoBand) {
    model.lastMonoBand = band
    speak(model, band as 0 | 1 | 2)
  }
}

export function pointerWorld(fx: PlayFx, ev: PointerEvent): { x: number; y: number; wx: number; wy: number } {
  const r = fx.canvas.getBoundingClientRect()
  const w = pointerToWorld(fx.canvas, fx.view, ev.clientX, ev.clientY)
  return { x: ev.clientX - r.left, y: ev.clientY - r.top, wx: w.x, wy: w.y }
}

export function resetFx(fx: PlayFx): void {
  clearParticles(fx.particles)
}
