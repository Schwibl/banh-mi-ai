import { applyChaos, applyClick } from '../game/actions'
import { noteLevel } from '../game/ledger'
import { completeWin, persistWorld, syncChrome } from './flow'
import { t } from '../i18n'
import { hitWorld, hoverWorld, nearestLive } from '../game/hit'
import { screenToWorld, startCam, worldToScreen } from '../game/camera'
import { damageAt, chaosHit } from '../game/combat'
import { resetWorld, revealLevel } from '../game/spawn'
import { replenish } from '../game/replenish'
import { mapOf } from '../game/maps'
import { refreshShop, renderShop } from '../ui/shop'
import { showLog, showMono, showRealize, showToast } from '../ui/notify'
import { clickPayout } from '../game/stats'
import { clickMapMech, grantMapBonus, hitMapMech, mechBonus } from '../game/map-mech'
import { syncMapMech } from '../game/map-mech-seed'
import { formatInt } from '../game/math'
import { spawnPopup } from '../vfx/popups'
import { fireBurst, type PlayFx } from './play-fx'
import { pulseJuice } from './play-juice'
import { playCrunch, playWhoosh } from '../audio/sfx'
import { isSea } from '../game/sea'
import { noteFast, noteSea } from '../game/ach-store'
import { applyAchievements } from '../game/ach-apply'
import type { AppModel } from './model'

export type { PlayFx }

export function clickAt(model: AppModel, fx: PlayFx, x: number, y: number): void {
  if (model.ending) return
  syncMapMech(model.mech, model.world.level, model.save.run.autoBps)
  const payHit = hitMapMech(model.mech, model.world, x, y, fx.view.cssW, fx.view.cssH, true, 1)
  if (payHit >= 0) {
    tapMech(model, fx, payHit)
    return
  }
  const idx = hitWorld(model.world, x, y, fx.view.cssW, fx.view.cssH)
  if (idx >= 0) {
    clickWorld(model, fx, x, y, idx)
    return
  }
  const oppHit = hitMapMech(model.mech, model.world, x, y, fx.view.cssW, fx.view.cssH, true, 2)
  if (oppHit >= 0) {
    tapMech(model, fx, oppHit)
    return
  }
  if (idx === -2) return
  model.dustT = 0
  model.dustX = x
  model.dustY = y
  const wpos = screenToWorld(model.world, x, y, fx.view.cssW, fx.view.cssH)
  if (isSea(model.world.mapId, wpos.x, wpos.y)) {
    noteSea()
    const unlocked = applyAchievements(model.save, performance.now())
    afterAction(model, 'stay', unlocked)
  }
}

function clickWorld(model: AppModel, fx: PlayFx, x: number, y: number, idx: number): void {
  const kind = model.world.kind[idx]
  const pay = clickPayout(model.save.run)
  const resultHit = damageAt(model.world, idx, pay)
  if (!resultHit.hit) return
  playCrunch()
  const result = applyClick(model.save, performance.now(), model.chaosCount, resultHit.points, resultHit.baked)
  fireBurst(model.save.lang, model.save.reduced, model.save.run.clicks, pay * result.payMul, model.save.run.level, fx, x, y, false, resultHit.baked, resultHit.enemy, kind, result.crit)
  if (result.crit) window.dispatchEvent(new CustomEvent('bm-juice', { detail: 'crit' }))
  replenish(model.world, true)
  afterAction(model, result.advanced, result.unlocked)
}

export function bakeCenter(model: AppModel, fx: PlayFx): void {
  const hover = model.world.hover
  const hoverLive = hover >= 0 && (model.world.state[hover] === 0 || model.world.state[hover] === 1)
  const idx = hoverLive ? hover : nearestLive(model.world, fx.view.cssW, fx.view.cssH)
  if (idx < 0) return
  const pay = clickPayout(model.save.run)
  const hit = damageAt(model.world, idx, pay)
  if (!hit.hit) return
  playCrunch()
  if (model.world.state[idx] > 1) model.world.hover = -1
  const p = worldToScreen(model.world, hit.x, hit.y, fx.view.cssW, fx.view.cssH)
  const result = applyClick(model.save, performance.now(), model.chaosCount, hit.points, hit.baked)
  fireBurst(model.save.lang, model.save.reduced, model.save.run.clicks, pay * result.payMul, model.save.run.level, fx, p.x, p.y, false, hit.baked, hit.enemy, hit.kind, result.crit)
  if (result.crit) window.dispatchEvent(new CustomEvent('bm-juice', { detail: 'crit' }))
  replenish(model.world, true)
  afterAction(model, result.advanced, result.unlocked)
}

export function chaosBurst(model: AppModel, fx: PlayFx): void {
  const world = screenToWorld(model.world, fx.view.cssW / 2, fx.view.cssH / 2, fx.view.cssW, fx.view.cssH)
  const hits = chaosHit(model.world, world.x, world.y, Math.max(model.world.camW, model.world.camH) * 0.28, clickPayout(model.save.run))
  const baked = hits.filter((h) => h.baked).length
  const result = applyChaos(model.save, performance.now(), model.chaosCount + 1, hits.length, baked)
  if (!result) return
  model.chaosCount++
  fireBurst(model.save.lang, model.save.reduced, model.save.run.clicks, model.save.run.clickPower, model.save.run.level, fx, fx.view.cssW / 2, fx.view.cssH / 2, true, true, false, 0)
  replenish(model.world, true)
  afterAction(model, result.advanced, result.unlocked)
}

export function afterAction(model: AppModel, advanced: 'stay' | 'next' | 'win', unlocked: string[]): void {
  for (const id of unlocked) showToast(model.save.lang, id)
  if (advanced === 'next' || advanced === 'win') {
    noteLevel(model.save, model.levelPlayMs)
    noteFast(model.levelPlayMs)
    model.levelPlayMs = 0
    model.save.meta.levelPlayMs = 0
    pulseJuice(model.save.reduced, advanced === 'win' ? 'win' : 'level')
  }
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
  playWhoosh()
  syncChrome(model)
  renderShop(model.save.lang, model.save.run)
  showLog(model.save.lang, to)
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
  const mech = hitMapMech(model.mech, model.world, x, y, fx.view.cssW, fx.view.cssH, true)
  fx.canvas.style.cursor = i >= 0 || mech >= 0 ? 'pointer' : 'default'
}

export function mechPopupLive(model: AppModel, fx: PlayFx): boolean {
  for (let cue = 1; cue <= 5; cue++) {
    const word = mechWord(model, cue)
    for (const el of fx.popups.nodes) if (!el.hidden && el.textContent === word) return true
  }
  return false
}

export function hideEnemyPops(model: AppModel, fx: PlayFx): void {
  for (let word = 0; word < 3; word++) {
    const text = enemyWord(model, word)
    for (const el of fx.popups.nodes) if (!el.hidden && el.textContent === text) el.hidden = true
  }
}

export function enemyWord(model: AppModel, word: number): string {
  return t(model.save.lang, word === 0 ? 'popZero' : word === 1 ? 'popBonk' : 'popUseless')
}

export function mechWord(model: AppModel, cue: number): string {
  if (cue === 1) return t(model.save.lang, 'popZero')
  if (cue === 2) return t(model.save.lang, 'popTreaty')
  if (cue === 3) return t(model.save.lang, 'popSurrender')
  if (cue === 4) return t(model.save.lang, 'popDelivery')
  if (cue === 5) return t(model.save.lang, 'popFactory')
  return t(model.save.lang, 'popZero')
}

function tapMech(model: AppModel, fx: PlayFx, index: number): void {
  const gained = clickMapMech(model.mech, index)
  const p = worldToScreen(model.world, model.mech.cueX, model.mech.cueY, fx.view.cssW, fx.view.cssH)
  hideEnemyPops(model, fx)
  for (let cue = 1; cue <= 5; cue++) {
    const word = mechWord(model, cue)
    for (const el of fx.popups.nodes) if (!el.hidden && el.textContent === word) el.hidden = true
  }
  const wide = fx.view.cssW > 999
  const word = mechWord(model, model.mech.cue)
  const wordY = p.y - (wide ? 72 : 46)
  spawnPopup(fx.popups, word, p.x, wordY, fx.view.cssW, fx.view.cssH, 1, 0, false, false, false, true)
  if (!gained) return
  const bonus = mechBonus(model.save.run.clickPower)
  const advanced = grantMapBonus(model.save, bonus, performance.now())
  let drop = wide ? 78 : 28
  for (let i = 0; i < fx.popups.nodes.length; i++) {
    if (!fx.popups.nodes[i].hidden && fx.popups.nodes[i].textContent === word) drop += Math.max(0, fx.popups.y[i] - wordY)
  }
  spawnPopup(fx.popups, '+' + formatInt(bonus, model.save.lang) + (model.save.lang === 'ru' ? ' Бан Ми' : ' Banh Mi'), p.x, p.y + drop, fx.view.cssW, fx.view.cssH, 2, 0.08, false, false, false, true)
  afterAction(model, advanced, [])
}
