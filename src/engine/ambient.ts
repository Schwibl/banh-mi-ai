import { worldToScreen } from '../game/camera'
import { K_BRIDGE, K_CAFE, K_MOON, K_PALM, K_PLANET, K_STAND, K_STOVE, K_TREE, ST_DEAD, ST_GONE, ST_POP } from '../game/kinds'
import { map2Water } from '../game/water-mask'
import type { World } from '../game/world'

export function paintAmbient(ctx: CanvasRenderingContext2D, w: World, cssW: number, cssH: number, reduced: boolean): void {
  if (reduced) return
  if (w.mapId === 2) paintWaves(ctx, w, cssW, cssH)
  if (w.mapId === 4) paintArms(ctx, w, cssW, cssH)
  for (let i = 0; i < w.count; i++) {
    if (w.state[i] === ST_GONE || w.state[i] === ST_DEAD || w.state[i] === ST_POP) continue
    const kind = w.kind[i]
    if (kind !== K_PALM && kind !== K_TREE && kind !== K_STAND && kind !== K_CAFE && kind !== K_STOVE && kind !== K_BRIDGE && kind !== K_MOON && kind !== K_PLANET) continue
    if (w.level === 7 && cssW > 599 && kind === K_PLANET && Math.abs(w.x[i] - 1000) < 2 && Math.abs(w.y[i] - 210) < 2) continue
    const p = worldToScreen(w, w.x[i], w.y[i], cssW, cssH)
    if (p.x < -40 || p.y < -40 || p.x > cssW + 40 || p.y > cssH + 40) continue
    ctx.save()
    ctx.translate(p.x, p.y)
    ctx.scale(Math.max(0.5, Math.min(1.4, p.s)), Math.max(0.5, Math.min(1.4, p.s)))
    if (kind === K_PALM || kind === K_TREE) paintFrond(ctx, w.time, i, kind === K_PALM)
    else if (kind === K_BRIDGE) paintPuff(ctx, w.time)
    else if (kind === K_MOON || kind === K_PLANET) paintPulse(ctx, w.time, i, kind === K_MOON)
    else paintSteam(ctx, w.time, i)
    ctx.restore()
  }
}

function paintFrond(ctx: CanvasRenderingContext2D, t: number, i: number, palm: boolean): void {
  const sway = Math.sin(t * 1.7 + i) * 0.18
  ctx.save()
  ctx.rotate(sway)
  ctx.strokeStyle = palm ? '#7FBE7C' : '#9FCF8A'
  ctx.lineWidth = 2.2
  ctx.lineCap = 'round'
  for (let k = -2; k <= 2; k++) {
    ctx.beginPath()
    ctx.moveTo(0, -6)
    ctx.quadraticCurveTo(k * 8, -18 - Math.abs(k), k * 16, -8 + Math.sin(t * 2 + k) * 2)
    ctx.stroke()
  }
  ctx.restore()
}

function paintSteam(ctx: CanvasRenderingContext2D, t: number, i: number): void {
  for (let k = 0; k < 3; k++) {
    const u = (t * 0.45 + i * 0.17 + k * 0.33) % 1
    ctx.beginPath()
    ctx.ellipse(Math.sin(t + k) * 4, -18 - u * 22, 4 + u * 3, 3 + u * 2, 0, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(255,248,236,' + (0.55 * (1 - u)) + ')'
    ctx.fill()
  }
}

function paintPuff(ctx: CanvasRenderingContext2D, t: number): void {
  const phase = t % 6
  if (phase > 1.4) return
  const u = phase / 1.4
  for (let k = 0; k < 4; k++) {
    ctx.beginPath()
    ctx.ellipse(28 + k * 8 + u * 10, -10 - u * 8 - k, 5 + u * 4, 3.5 + u * 2, 0, 0, Math.PI * 2)
    ctx.fillStyle = k % 2 ? 'rgba(245,184,197,' + (0.7 * (1 - u)) + ')' : 'rgba(248,205,174,' + (0.7 * (1 - u)) + ')'
    ctx.fill()
  }
}

function paintPulse(ctx: CanvasRenderingContext2D, t: number, i: number, moon: boolean): void {
  const u = 0.5 + 0.5 * Math.sin(t * 1.8 + i)
  ctx.beginPath()
  ctx.ellipse(0, 0, (moon ? 30 : 24) + u * 4, (moon ? 30 : 24) + u * 4, 0, 0, Math.PI * 2)
  ctx.strokeStyle = moon ? 'rgba(243,230,207,' + (0.35 + u * 0.35) + ')' : 'rgba(205,185,235,' + (0.35 + u * 0.35) + ')'
  ctx.lineWidth = 2.4
  ctx.stroke()
}

function paintWaves(ctx: CanvasRenderingContext2D, w: World, cssW: number, cssH: number): void {
  ctx.save()
  ctx.strokeStyle = 'rgba(255,248,236,0.55)'
  ctx.lineWidth = 2
  for (let n = 0; n < 4; n++) {
    let drawing = false
    for (let x = 900; x <= 1400; x += 8) {
      const y = 430 + n * 70 + Math.sin(w.time * 1.4 + x * 0.02 + n) * 6
      if (!map2Water(x, y)) {
        if (drawing) ctx.stroke()
        drawing = false
        continue
      }
      const p = worldToScreen(w, x, y, cssW, cssH)
      if (!drawing) {
        ctx.beginPath()
        ctx.moveTo(p.x, p.y)
        drawing = true
      } else ctx.lineTo(p.x, p.y)
    }
    if (drawing) ctx.stroke()
  }
  ctx.restore()
}

function paintArms(ctx: CanvasRenderingContext2D, w: World, cssW: number, cssH: number): void {
  const c = worldToScreen(w, 720, 450, cssW, cssH)
  ctx.save()
  ctx.translate(c.x, c.y)
  ctx.rotate(w.time * 0.05)
  ctx.strokeStyle = 'rgba(205,185,235,0.28)'
  ctx.lineWidth = 10
  for (let arm = 0; arm < 3; arm++) {
    ctx.beginPath()
    for (let s = 0; s < 28; s++) {
      const a = arm * 2.1 + s * 0.18
      const r = 18 + s * 7 * c.s
      const x = Math.cos(a) * r
      const y = Math.sin(a) * r * 0.62
      if (s === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
  }
  ctx.restore()
}
