import { applyChaos, applyClick, buyUpgrade } from '../game/actions'
import { completeWin, persistWorld, syncChrome } from './flow'
import { t } from '../i18n'
import { hitWorld, hoverWorld, nearestLive } from '../game/hit'
import { screenToWorld, startCam, worldToScreen } from '../game/camera'
import { damageAt, chaosHit } from '../game/combat'
import { resetWorld, revealLevel } from '../game/spawn'
import { replenish } from '../game/replenish'
import { mapOf } from '../game/maps'
import { refreshShop, renderShop } from '../ui/shop'
import { showMono, showRealize, showToast } from '../ui/notify'
import { fireBurst, type PlayFx } from './play-fx'
import type { AppModel } from './model'

export type { PlayFx }

export function clickAt(model: AppModel, fx: PlayFx, x: number, y: number): void {
  const idx = hitWorld(model.world, x, y, fx.view.cssW, fx.view.cssH)
  if (idx === -2) return
  if (idx < 0) {
    model.dustT = 0
    model.dustX = x
    model.dustY = y
    return
  }
  const kind = model.world.kind[idx]
  const resultHit = damageAt(model.world, idx, model.save.run.clickPower)
  if (!resultHit.hit) return
  const result = applyClick(model.save, performance.now(), model.chaosCount, resultHit.points, resultHit.baked)
  fireBurst(model.save.lang, model.save.reduced, model.save.run.clicks, model.save.run.clickPower, model.save.run.level, fx, x, y, false, resultHit.baked, resultHit.enemy, kind)
  replenish(model.world, true)
  afterAction(model, result.advanced, result.unlocked)
}

export function bakeCenter(model: AppModel, fx: PlayFx): void {
  const hover = model.world.hover
  const hoverLive = hover >= 0 && (model.world.state[hover] === 0 || model.world.state[hover] === 1)
  const idx = hoverLive ? hover : nearestLive(model.world, fx.view.cssW, fx.view.cssH)
  if (idx < 0) return
  const hit = damageAt(model.world, idx, model.save.run.clickPower)
  if (!hit.hit) return
  if (model.world.state[idx] > 1) model.world.hover = -1
  const p = worldToScreen(model.world, hit.x, hit.y, fx.view.cssW, fx.view.cssH)
  const result = applyClick(model.save, performance.now(), model.chaosCount, hit.points, hit.baked)
  fireBurst(model.save.lang, model.save.reduced, model.save.run.clicks, model.save.run.clickPower, model.save.run.level, fx, p.x, p.y, false, hit.baked, hit.enemy, hit.kind)
  replenish(model.world, true)
  afterAction(model, result.advanced, result.unlocked)
}

export function chaosBurst(model: AppModel, fx: PlayFx): void {
  const world = screenToWorld(model.world, fx.view.cssW / 2, fx.view.cssH / 2, fx.view.cssW, fx.view.cssH)
  const hits = chaosHit(model.world, world.x, world.y, Math.max(model.world.camW, model.world.camH) * 0.28, model.save.run.clickPower)
  const baked = hits.filter((h) => h.baked).length
  const result = applyChaos(model.save, performance.now(), model.chaosCount + 1, hits.length, baked)
  if (!result) return
  model.chaosCount++
  fireBurst(model.save.lang, model.save.reduced, model.save.run.clicks, model.save.run.clickPower, model.save.run.level, fx, fx.view.cssW / 2, fx.view.cssH / 2, true, true, false, 0)
  replenish(model.world, true)
  afterAction(model, result.advanced, result.unlocked)
}

export function purchase(model: AppModel, index: number, fx: PlayFx): void {
  const unlocked = buyUpgrade(model.save, index, performance.now())
  if (!unlocked) return
  for (const id of unlocked) showToast(model.save.lang, id)
  renderShop(model.save.lang, model.save.run)
  persistWorld(model)
  void fx
}

export function afterAction(model: AppModel, advanced: 'stay' | 'next' | 'win', unlocked: string[]): void {
  for (const id of unlocked) showToast(model.save.lang, id)
  if (advanced === 'next') beginAdvance(model)
  if (advanced === 'win') completeWin(model)
  persistWorld(model)
  refreshShop(model.save.lang, model.save.run)
}

export function beginAdvance(model: AppModel): void {
  const from = model.save.run.level - 1
  const to = model.save.run.level
  if (model.world.level !== from || model.world.mapId !== mapOf(from)) {
    resetWorld(model.world, from)
    replenish(model.world, true)
  }
  startCam(model.cam, from, to, model.save.reduced)
  if (mapOf(from) === mapOf(to)) revealLevel(model.world, to)
  model.lastMonoLevel = 0
  syncChrome(model)
  renderShop(model.save.lang, model.save.run)
  showRealize(model.save.lang, to, () => speak(model, 0))
}

export function speak(model: AppModel, slot: 0 | 1 | 2): void {
  showMono(model.save.lang, model.save.run.level, slot)
}

export function pointerCss(fx: PlayFx, ev: PointerEvent): { x: number; y: number } {
  const r = fx.canvas.getBoundingClientRect()
  return { x: ev.clientX - r.left, y: ev.clientY - r.top }
}

export function hoverAt(model: AppModel, fx: PlayFx, x: number, y: number): void {
  const i = hoverWorld(model.world, x, y, fx.view.cssW, fx.view.cssH)
  fx.canvas.style.cursor = i >= 0 ? 'pointer' : 'default'
}

export function enemyWord(model: AppModel, word: number): string {
  return t(model.save.lang, word === 0 ? 'popZero' : word === 1 ? 'popBonk' : 'popUseless')
}
