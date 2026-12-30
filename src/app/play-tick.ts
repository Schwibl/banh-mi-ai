import { applyTick } from '../game/actions'
import { persistWorld } from './flow'
import { beginFrame, fitCanvas } from '../engine/canvas'
import { clearParticles, drawParticles, stepParticles } from '../engine/particles'
import { paintCover, paintDust, paintWorld } from '../engine/paint'
import { retainMapRasters, stepMapRaster, warmMapRaster } from '../engine/map-cache'
import { getMapImage, loadMapImage } from '../engine/maps'
import { paintSwap } from '../engine/paint-swap'
import { applyCam, camProgress, easeCam, stepCam, swapReady, syncCam, worldToScreen } from '../game/camera'
import { fitTarget } from '../game/cam-fit'
import { swapEnds } from '../game/cam-swap'
import { mapOf } from '../game/maps'
import { damageAt } from '../game/combat'
import { resetWorld, revealLevel } from '../game/spawn'
import { stepWorld } from '../game/step'
import { stepMapMech } from '../game/map-mech-step'
import { pickAutoTarget, replenish } from '../game/replenish'
import { renderCombo } from '../ui/combo'
import { renderHud } from '../ui/hud'
import { refreshShop } from '../ui/shop'
import { realizeActive, showToast } from '../ui/notify'
import { spawnPopup, stepPopups } from '../vfx/popups'
import { stepStickers } from '../vfx/stickers'
import { afterAction, enemyWord, mechWord, speak } from './play'
import { tickGolden } from './play-golden'
import type { PlayFx } from './play-fx'
import type { AppModel } from './model'

export function tickPlay(model: AppModel, fx: PlayFx, now: number, dt: number): void {
  if (model.screen !== 'play') return
  model.levelPlayMs += dt
  model.save.meta.levelPlayMs = model.levelPlayMs
  tickGolden(model, dt)
  const result = applyTick(model.save, now, dt, model.chaosCount)
  if (result.advanced === 'next' || result.advanced === 'win') afterAction(model, result.advanced, result.unlocked)
  else for (const id of result.unlocked) showToast(model.save.lang, id)
  fx.view = fitCanvas(fx.canvas, fx.canvas.clientWidth || 1, fx.canvas.clientHeight || 1)
  const finished = stepCam(model.cam, model.world, dt / 1000, fx.view.cssW, fx.view.cssH)
  if (swapReady(model.cam)) {
    resetWorld(model.world, model.save.run.level)
    replenish(model.world, true)
    model.cam.swapped = true
    syncCam(model.cam, model.world, fx.view.cssW, fx.view.cssH)
  }
  if (finished) {
    if (model.cam.swap && !model.cam.swapped) {
      resetWorld(model.world, model.save.run.level)
      replenish(model.world, true)
      model.cam.swapped = true
    } else if (!model.cam.swap) revealLevel(model.world, model.save.run.level)
    applyCam(model.world, model.save.run.level, 0, fx.view.cssW, fx.view.cssH)
  }
  if (!model.cam.active) applyCam(model.world, model.save.run.level, Math.min(0.03, model.save.run.levelBakes / 200), fx.view.cssW, fx.view.cssH)
  syncLook(model)
  stepWorld(model.world, dt / 1000, model.cues)
  stepMapMech(model.mech, model.world, model.save.run.autoBps, model.save.run.levelEarned, dt / 1000)
  maybeAuto(model, now)
  for (const cue of model.cues) {
    const p = worldToScreen(model.world, cue.x, cue.y, fx.view.cssW, fx.view.cssH)
    spawnPopup(fx.popups, enemyWord(model, cue.word), p.x, p.y - 28, fx.view.cssW, fx.view.cssH, 1, 0)
  }
  if (model.mech.cue) {
    const p = worldToScreen(model.world, model.mech.cueX, model.mech.cueY, fx.view.cssW, fx.view.cssH)
    spawnPopup(fx.popups, mechWord(model, model.mech.cue), p.x, p.y - 28, fx.view.cssW, fx.view.cssH, 1, 0)
  }
  if (model.dustT < 1) model.dustT = Math.min(1, model.dustT + dt / 220)
  stepParticles(fx.particles, dt / 1000)
  stepStickers(fx.stickers, dt / 1000, model.save.reduced)
  stepPopups(fx.popups, dt / 1000, model.save.reduced)
  const ctx = beginFrame(fx.canvas, fx.view)
  ctx.restore()
  const css = fx.canvas.getContext('2d')
  if (css) {
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    css.setTransform(dpr, 0, 0, dpr, 0, 0)
    if (model.cam.swap) retainMapRasters(model.cam.fromMap, model.cam.toMap)
    if (model.cam.active) warmDest(model, fx.view.cssW, fx.view.cssH)
    paintWorld(css, model.world, fx.view.cssW, fx.view.cssH, model.save.reduced, model.save.lang, model.mech)
    paintSwap(css, model.cam, fx.view.cssW, fx.view.cssH)
    if (!model.cam.active) retainMapRasters(model.world.mapId, mapOf(Math.min(10, model.world.level + 1)))
    if (!model.cam.swap) paintCover(css, fx.view.cssW, fx.view.cssH, model.cam.cover, false)
    paintDust(css, model.dustX, model.dustY, model.dustT)
    if (!model.save.reduced) drawParticles(css, fx.particles)
  }
  renderCombo(model.save.lang, model.save.run, now, model.save.reduced)
  if (now - model.hudAt > 100) {
    model.hudAt = now
    renderHud(model.save.lang, model.save.run, now, Math.min(100, model.save.run.bakes * 1.2))
    refreshShop(model.save.lang, model.save.run)
    maybeMono(model)
  }
  if (now - model.saveAt > 2000) {
    model.saveAt = now
    persistWorld(model)
  }
}

function warmDest(model: AppModel, cssW: number, cssH: number): void {
  const swap = model.cam.swap
  const mapId = swap ? model.cam.fromMap : model.cam.toMap
  loadMapImage(mapId)
  const img = getMapImage(mapId)
  if (!img || model.cam.t < 0.04) return
  if (swap) {
    const wide = swapEnds(model.cam.fromLevel, model.cam.toLevel, cssW, cssH).wide
    const fit = (fitTarget(model.cam.fromLevel, cssW, cssH, model.world) + fitTarget(model.cam.toLevel, cssW, cssH, model.world)) / 2
    warmMapRaster(mapId, img, wide.x, wide.y, wide.w, wide.h, fit, cssW, cssH)
  } else warmMapRaster(mapId, img, model.cam.to.x, model.cam.to.y, model.cam.to.w, model.cam.to.h, fitTarget(model.cam.toLevel, cssW, cssH, model.world), cssW, cssH)
  stepMapRaster()
}

function syncLook(model: AppModel): void {
  const w = model.world
  if (w.level !== 4) {
    w.l4Look = 0
    return
  }
  if (model.cam.active && model.cam.fromLevel === 3 && model.cam.toLevel === 4) {
    w.l4Look = easeCam(camProgress(model.cam))
    return
  }
  w.l4Look = 1
}

function maybeAuto(model: AppModel, now: number): void {
  if (model.save.run.autoBps <= 0) return
  if (now - model.autoAt < 700) return
  const idx = pickAutoTarget(model.world)
  if (idx < 0) return
  model.autoAt = now
  damageAt(model.world, idx, 1)
}

function maybeMono(model: AppModel): void {
  if (realizeActive()) return
  const level = model.save.run.level
  if (model.lastMonoLevel !== level) {
    model.lastMonoLevel = level
    model.lastMonoBand = 0
    speak(model, 0)
    return
  }
  const band = model.save.run.levelBakes > 12 ? 2 : model.save.run.levelBakes > 6 ? 1 : 0
  if (band > model.lastMonoBand) {
    model.lastMonoBand = band
    speak(model, band as 0 | 1 | 2)
  }
}

export function resetFx(fx: PlayFx): void {
  clearParticles(fx.particles)
}

export function bootWorld(model: AppModel): void {
  resetWorld(model.world, model.save.run.level)
  replenish(model.world, true)
}
