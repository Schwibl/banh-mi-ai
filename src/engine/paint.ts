import { getMapImage, loadMapImage } from './maps'
import { drawMapImage, retainMapRasters } from './map-cache'
import { mapOf } from '../game/maps'
import { camScale, worldToScreen } from '../game/camera'
import { isFood, isPerson, isVehicle, svgBacked, ST_DEAD, ST_GONE, ST_HIT, ST_POP, K_CAFE } from '../game/kinds'
import { isFallenKind } from '../game/fallen'
import type { World } from '../game/world'
import { drawFolk, drawRuinFolk } from '../art/folk'
import { drawRide, drawRideRuin } from '../art/ride'
import { drawProp, drawPropRuin } from '../art/props'
import { drawCosmos, drawCosmosRuin } from '../art/cosmos'
import { drawFood, drawFoodPop, drawFoodRuin, foodPopScale } from '../art/food'
import { K_BOAT, K_CARRIER, K_DREAD, K_EARTH, K_FIGHTER, K_FLAG, K_FORT, K_JET, K_MOON, K_PLANET, K_SAT, K_STAR, K_SUN, K_UFO } from '../game/kinds'
import { paintAmbient } from './ambient'
import { paintFallen } from './fallen-paint'
import { paintLabels } from './labels'
import { paintL8Bodies } from './planet-scale'
import { paintMapMech } from './map-mech-paint'
import type { MapMech } from '../game/map-mech'
import { liveBob, liveScale, mutePlayMap, paintLiveMark } from './live-pop'
import { K_CITY, K_HOUSE } from '../game/kinds'
import type { Lang } from '../i18n'
import { ST_IDLE } from '../game/kinds'

export function paintWorld(ctx: CanvasRenderingContext2D, w: World, cssW: number, cssH: number, reduced: boolean, lang: Lang = 'en', mech?: MapMech): void {
  ctx.fillStyle = w.mapId === 2 ? '#C7EAF4' : w.mapId >= 3 ? '#EDE3FA' : '#E5F3D9'
  ctx.fillRect(0, 0, cssW, cssH)
  const nextMap = mapOf(Math.min(10, w.level + 1))
  const prevMap = mapOf(Math.max(1, w.level - 1))
  retainMapRasters(w.mapId, nextMap === w.mapId ? prevMap : nextMap)
  loadMapImage(w.mapId)
  loadMapImage(nextMap)
  const img = getMapImage(w.mapId)
  const s = camScale(w, cssW, cssH)
  const ox = (cssW - w.camW * s) / 2
  const oy = (cssH - w.camH * s) / 2
  if (img) drawMap(ctx, img, w, s, ox, oy)
  if (img && w.l4Look > 0) mutePlayMap(ctx, cssW, cssH, w.l4Look)
  if (img) paintL8Bodies(ctx, img, w, cssW, cssH)
  paintAmbient(ctx, w, cssW, cssH, reduced)
  paintFallen(ctx, w, cssW, cssH)
  const order = sortIdx(w)
  for (const i of order) drawEnt(ctx, w, i, cssW, cssH, reduced)
  if (mech) paintMapMech(ctx, w, mech, cssW, cssH, reduced)
  paintLabels(ctx, w, cssW, cssH, lang)
}

function sortIdx(w: World): number[] {
  const idx = []
  for (let i = 0; i < w.count; i++) if (w.state[i] !== ST_GONE && w.state[i] !== ST_IDLE) idx.push(i)
  idx.sort((a, b) => w.y[a] - w.y[b])
  return idx
}

function drawEnt(ctx: CanvasRenderingContext2D, w: World, i: number, cssW: number, cssH: number, reduced: boolean): void {
  if (w.x[i] < w.camX - 10 || w.x[i] > w.camX + w.camW + 10 || w.y[i] < w.camY - 10 || w.y[i] > w.camY + w.camH + 10) return
  const p = worldToScreen(w, w.x[i], w.y[i], cssW, cssH)
  if (p.x < -80 || p.y < -80 || p.x > cssW + 80 || p.y > cssH + 80) return
  const kind = w.kind[i]
  const dead = w.state[i] === ST_DEAD || w.state[i] === ST_POP
  const floor = dead ? (w.level >= 6 ? 0.46 : w.level >= 4 ? 0.38 : 0.28) : w.level >= 4 ? 0.2 : 0.34
  let scale = Math.max(floor, Math.min(1.55, p.s * (w.level <= 1 ? 1.15 : w.mapId === 1 ? 0.85 : w.mapId >= 3 ? 1.05 : 0.78)))
  if (!dead && w.l4Look > 0) scale += (liveScale(scale, kind, p.s, w.mobile) - scale) * w.l4Look
  ctx.save()
  ctx.translate(p.x, p.y + (!dead && w.l4Look > 0 ? liveBob(w.time, w.id[i], reduced) * w.l4Look : 0))
  let scx = scale
  let scy = scale
  if (!reduced && w.state[i] === ST_HIT) {
    scx *= 1.18
    scy *= 0.82
  }
  if (w.state[i] === ST_POP) {
    const t = Math.min(1, w.hitT[i] / 0.45)
    const pop = t < 0.4 ? 0.6 + t : 1.18 - (t - 0.4) * 0.3
    scx *= pop
    scy *= pop
  }
  if (!dead && isFood(kind) && !reduced) {
    const pop = foodPopScale(w.cool[i])
    scx *= pop
    scy *= pop
  }
  ctx.scale(scx, scy)
  if (!dead && w.l4Look > 0) paintLiveMark(ctx, kind === K_HOUSE || kind === K_CITY, w.l4Look)
  if (w.hover === i && !dead) {
    ctx.beginPath()
    ctx.ellipse(0, 0, 26, 22, 0, 0, Math.PI * 2)
    ctx.strokeStyle = '#FFF2D9'
    ctx.lineWidth = 5
    ctx.stroke()
    ctx.strokeStyle = '#E8AC62'
    ctx.lineWidth = 2
    ctx.stroke()
  }
  const house = kind === K_HOUSE || kind === K_CITY
  const scenic = svgBacked(kind) && kind !== K_CAFE && kind !== 10 && !(w.l4Look >= 1 && house)
  if (dead) {
    if (!(w.level >= 2 && isFallenKind(kind))) {
      if (scenic || kind === K_HOUSE || kind === K_CITY) coverScenic(ctx, kind)
      drawDead(ctx, kind)
    }
  } else if (!scenic) {
    drawLive(ctx, w, i, reduced)
  } else if (house && w.l4Look > 0) {
    ctx.globalAlpha *= w.l4Look
    drawLive(ctx, w, i, reduced)
  }
  if (!dead && isFood(kind) && w.cool[i] > 0 && !reduced) drawFoodPop(ctx, w.cool[i])
  if (!dead && w.maxHp[i] > 1 && (w.hover === i || w.hp[i] < w.maxHp[i])) drawPips(ctx, w.hp[i], w.maxHp[i])
  ctx.restore()
}

function drawLive(ctx: CanvasRenderingContext2D, w: World, i: number, reduced: boolean): void {
  const kind = w.kind[i]
  const panic = w.panic[i] > 0
  if (isFood(kind)) drawFood(ctx, kind, w.time, w.id[i], reduced)
  else if (isPerson(kind) || kind <= 9) drawFolk(ctx, kind, panic, w.id[i], w.time, w.face[i], reduced)
  else if (isVehicle(kind) || kind === 50) drawRide(ctx, kind, w.face[i], panic, w.id[i], w.time, reduced)
  else if (kind >= K_BOAT && kind !== 31 && kind !== 32 || kind >= K_EARTH) drawCosmos(ctx, kind, panic, w.time, reduced)
  else drawProp(ctx, kind, w.time, reduced)
}

function drawDead(ctx: CanvasRenderingContext2D, kind: number): void {
  if (isFood(kind)) drawFoodRuin(ctx)
  else if (isPerson(kind) || kind <= 9) drawRuinFolk(ctx)
  else if (isVehicle(kind) || kind === 50) drawRideRuin(ctx)
  else if (kind >= K_EARTH || kind === K_JET || kind === K_FIGHTER || kind === K_DREAD || kind === K_FORT || kind === K_FLAG || kind === K_UFO || kind === K_SAT || kind === K_CARRIER || kind === K_BOAT || kind === K_STAR || kind === K_PLANET || kind === K_SUN || kind === K_MOON) drawCosmosRuin(ctx)
  else drawPropRuin(ctx, kind)
}

function coverScenic(ctx: CanvasRenderingContext2D, kind: number): void {
  let rx = 46
  let ry = 34
  if (kind === 38) { rx = 172; ry = 172 }
  else if (kind === 40) { rx = 96; ry = 96 }
  else if (kind === 39) { rx = 62; ry = 62 }
  else if (kind === 41) { rx = 42; ry = 42 }
  else if (kind === 16) { rx = 42; ry = 56 }
  else if (kind === 11) { rx = 54; ry = 42 }
  else if (kind === 32) { rx = 50; ry = 42 }
  else if (kind === 29) { rx = 58; ry = 30 }
  else if (kind === 28) { rx = 38; ry = 34 }
  else if (kind === 14 || kind === 15) { rx = 30; ry = 40 }
  ctx.beginPath()
  ctx.ellipse(0, 2, rx, ry, 0, 0, Math.PI * 2)
  ctx.fillStyle = '#F5D49B'
  ctx.fill()
  ctx.strokeStyle = '#E8AC62'
  ctx.lineWidth = 2
  ctx.stroke()
}

function drawPips(ctx: CanvasRenderingContext2D, hp: number, max: number): void {
  const n = Math.min(8, max)
  for (let i = 0; i < n; i++) {
    ctx.beginPath()
    ctx.arc(-((n - 1) * 6) + i * 12, -28, 4, 0, Math.PI * 2)
    ctx.fillStyle = i < hp ? '#FFE5A0' : '#FFF8EC'
    ctx.fill()
    ctx.strokeStyle = '#4A3728'
    ctx.lineWidth = 1.4
    ctx.stroke()
  }
}

function drawMap(ctx: CanvasRenderingContext2D, img: HTMLImageElement, w: World, s: number, ox: number, oy: number): void {
  const cssW = ox * 2 + w.camW * s
  const cssH = oy * 2 + w.camH * s
  drawMapImage(ctx, img, w.mapId, w.camX, w.camY, s, ox, oy, cssW, cssH)
}

export function paintCover(ctx: CanvasRenderingContext2D, cssW: number, cssH: number, cover: number, swap: boolean): void {
  if (cover <= 0) return
  ctx.save()
  ctx.globalAlpha = Math.min(1, cover)
  ctx.fillStyle = '#FFF8EC'
  ctx.fillRect(0, 0, cssW, cssH)
  if (swap) {
    const blobs = 10
    for (let i = 0; i < blobs; i++) {
      const a = (i / blobs) * Math.PI * 2
      const r = Math.min(cssW, cssH) * (0.18 + cover * 0.42)
      ctx.beginPath()
      ctx.ellipse(cssW / 2 + Math.cos(a) * cssW * 0.28 * (1 - cover), cssH / 2 + Math.sin(a) * cssH * 0.28 * (1 - cover), r, r * 0.72, 0, 0, Math.PI * 2)
      ctx.fillStyle = i % 2 ? '#F5E6F0' : '#DDF2E7'
      ctx.fill()
      ctx.strokeStyle = 'rgba(74,55,40,0.2)'
      ctx.lineWidth = 2
      ctx.stroke()
    }
  }
  ctx.restore()
}

export function paintDust(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void {
  if (t <= 0 || t >= 1) return
  ctx.beginPath()
  ctx.arc(x, y, 6 + t * 12, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(255,248,236,' + (0.45 * (1 - t)) + ')'
  ctx.lineWidth = 2
  ctx.stroke()
}
