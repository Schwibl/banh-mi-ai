import { getMapImage, loadMapImage } from './maps'
import { worldToScreen } from '../game/camera'
import { isPerson, isVehicle, svgBacked, ST_DEAD, ST_GONE, ST_HIT, ST_POP, K_CAFE } from '../game/kinds'
import type { World } from '../game/world'
import { drawFolk, drawRuinFolk } from '../art/folk'
import { drawRide, drawRideRuin } from '../art/ride'
import { drawProp, drawPropRuin } from '../art/props'
import { drawCosmos, drawCosmosRuin } from '../art/cosmos'
import { K_BOAT, K_CARRIER, K_DREAD, K_EARTH, K_FIGHTER, K_FLAG, K_FORT, K_JET, K_MOON, K_PLANET, K_SAT, K_STAR, K_SUN, K_UFO } from '../game/kinds'
import { paintAmbient } from './ambient'

export function paintWorld(ctx: CanvasRenderingContext2D, w: World, cssW: number, cssH: number, reduced: boolean): void {
  ctx.fillStyle = w.mapId >= 3 ? '#EDE3FA' : '#E5F3D9'
  ctx.fillRect(0, 0, cssW, cssH)
  loadMapImage(w.mapId)
  const img = getMapImage(w.mapId)
  const s = Math.max(cssW / w.camW, cssH / w.camH)
  const ox = (cssW - w.camW * s) / 2
  const oy = (cssH - w.camH * s) / 2
  if (img) {
    ctx.drawImage(img, w.camX, w.camY, w.camW, w.camH, ox, oy, w.camW * s, w.camH * s)
  }
  paintAmbient(ctx, w, cssW, cssH, reduced)
  const order = sortIdx(w)
  for (const i of order) drawEnt(ctx, w, i, cssW, cssH, reduced)
}

function sortIdx(w: World): number[] {
  const idx = []
  for (let i = 0; i < w.count; i++) if (w.state[i] !== ST_GONE) idx.push(i)
  idx.sort((a, b) => w.y[a] - w.y[b])
  return idx
}

function drawEnt(ctx: CanvasRenderingContext2D, w: World, i: number, cssW: number, cssH: number, reduced: boolean): void {
  if (w.x[i] < w.camX - 10 || w.x[i] > w.camX + w.camW + 10 || w.y[i] < w.camY - 10 || w.y[i] > w.camY + w.camH + 10) return
  const p = worldToScreen(w, w.x[i], w.y[i], cssW, cssH)
  if (p.x < -80 || p.y < -80 || p.x > cssW + 80 || p.y > cssH + 80) return
  const kind = w.kind[i]
  const dead = w.state[i] === ST_DEAD || w.state[i] === ST_POP
  const scale = Math.max(0.45, Math.min(1.55, p.s * (w.level <= 1 ? 1.15 : w.level <= 3 ? 0.85 : w.mapId >= 3 ? 1.05 : 0.78)))
  ctx.save()
  ctx.translate(p.x, p.y)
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
  ctx.scale(scx, scy)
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
  const scenic = svgBacked(kind) && kind !== K_CAFE && kind !== 10
  if (dead) {
    if (scenic) {
      ctx.beginPath()
      ctx.ellipse(0, 4, 42, 24, 0, 0, Math.PI * 2)
      ctx.fillStyle = '#F5D49B'
      ctx.fill()
      ctx.strokeStyle = '#E8AC62'
      ctx.lineWidth = 2
      ctx.stroke()
    }
    drawDead(ctx, kind)
  } else if (!scenic) drawLive(ctx, w, i, reduced)
  if (!dead && w.maxHp[i] > 1 && (w.hover === i || w.hp[i] < w.maxHp[i])) drawPips(ctx, w.hp[i], w.maxHp[i])
  ctx.restore()
}

function drawLive(ctx: CanvasRenderingContext2D, w: World, i: number, reduced: boolean): void {
  const kind = w.kind[i]
  const panic = w.panic[i] > 0
  if (isPerson(kind) || kind <= 9) drawFolk(ctx, kind, panic, w.id[i])
  else if (isVehicle(kind) || kind === 50) drawRide(ctx, kind, w.face[i], panic, w.id[i])
  else if (kind >= K_BOAT && kind !== 31 && kind !== 32 || kind >= K_EARTH) drawCosmos(ctx, kind, panic, w.time, reduced)
  else drawProp(ctx, kind, w.time, reduced)
}

function drawDead(ctx: CanvasRenderingContext2D, kind: number): void {
  if (isPerson(kind) || kind <= 9) drawRuinFolk(ctx)
  else if (isVehicle(kind) || kind === 50) drawRideRuin(ctx)
  else if (kind >= K_EARTH || kind === K_JET || kind === K_FIGHTER || kind === K_DREAD || kind === K_FORT || kind === K_FLAG || kind === K_UFO || kind === K_SAT || kind === K_CARRIER || kind === K_BOAT || kind === K_STAR || kind === K_PLANET || kind === K_SUN || kind === K_MOON) drawCosmosRuin(ctx)
  else drawPropRuin(ctx, kind)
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
