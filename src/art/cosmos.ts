import { box, halo, oval, smile, INK } from './ink'
import { K_CARRIER, K_DREAD, K_EARTH, K_FIGHTER, K_FLAG, K_FORT, K_JET, K_MOON, K_PLANET, K_SAT, K_STAR, K_SUN, K_UFO, K_BOAT } from '../game/kinds'

export function drawCosmos(ctx: CanvasRenderingContext2D, kind: number, panic: boolean, t: number, reduced: boolean): void {
  const craft = kind === K_SAT || kind === K_JET || kind === K_FIGHTER || kind === K_UFO || kind === K_DREAD || kind === K_FORT || kind === K_FLAG || kind === K_CARRIER || kind === K_BOAT
  const bob = reduced || !craft ? 0 : Math.sin(t * (kind === K_SAT ? 5 : 8)) * (kind === K_JET || kind === K_FIGHTER || kind === K_UFO ? 3.2 : 1.8)
  ctx.save()
  ctx.translate(0, bob)
  if (!reduced && (kind === K_JET || kind === K_FIGHTER)) ctx.rotate(Math.sin(t * 9) * 0.08)
  if (kind === K_EARTH) {
    oval(ctx, 0, 0, 54, 54, '#B5E2F0', 3)
    oval(ctx, -16, -8, 18, 22, '#BDE5A8', 1.6)
    oval(ctx, 18, 10, 16, 14, '#F5D49B', 1.6)
    smile(ctx, 0, 4, 1.3, true, panic)
    ctx.restore()
    return
  }
  if (kind === K_MOON) {
    oval(ctx, 0, 0, 28, 28, '#F3E6CF', 2.6)
    smile(ctx, 0, 2, 0.9, true, panic)
    ctx.restore()
    return
  }
  if (kind === K_SUN) {
    if (!reduced) {
      for (let i = 0; i < 10; i++) {
        ctx.save()
        ctx.rotate(t * 0.2 + i * Math.PI / 5)
        box(ctx, -4, -40, 8, 12, 4, '#FFE5A0', 1.4)
        ctx.restore()
      }
    }
    oval(ctx, 0, 0, 28, 28, '#FFE99C', 2.6)
    smile(ctx, 0, 2, 1, true, panic)
    ctx.restore()
    return
  }
  if (kind === K_PLANET) {
    oval(ctx, 0, 0, 22, 22, '#CDB9EB')
    smile(ctx, 0, 2, 0.8, true, panic)
    ctx.restore()
    return
  }
  if (kind === K_STAR) {
    ctx.beginPath()
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 5
      const r = k % 2 ? 7 : 16
      const x = Math.cos(a) * r
      const y = Math.sin(a) * r
      if (k === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.closePath()
    ctx.fillStyle = '#FFE99C'
    ctx.fill()
    ctx.strokeStyle = INK
    ctx.stroke()
    smile(ctx, 0, 2, 0.5, true, panic)
    ctx.restore()
    return
  }
  if (kind === K_SAT) {
    box(ctx, -22, -8, 14, 16, 3, '#C9E8F2', 1.5)
    box(ctx, 8, -8, 14, 16, 3, '#C9E8F2', 1.5)
    oval(ctx, 0, 0, 10, 8, '#F5C982')
    smile(ctx, 0, 0, 0.45, true, false)
    ctx.restore()
    return
  }
  if (kind === K_JET || kind === K_FIGHTER || kind === K_UFO || kind === K_DREAD || kind === K_FORT || kind === K_FLAG || kind === K_CARRIER || kind === K_BOAT) {
    drawCraft(ctx, kind, panic)
  }
  ctx.restore()
}

function drawCraft(ctx: CanvasRenderingContext2D, kind: number, panic: boolean): void {
  if (kind === K_BOAT || kind === K_CARRIER) {
    box(ctx, -24, -6, 48, 16, 6, kind === K_CARRIER ? '#C5D6A0' : '#F5C982')
    smile(ctx, 0, 2, 0.6, true, panic)
    return
  }
  if (kind === K_UFO) {
    oval(ctx, 0, 4, 22, 8, '#CDB9EB')
    oval(ctx, 0, -4, 12, 10, '#E5F3F5')
    smile(ctx, 0, -4, 0.5, true, panic)
    return
  }
  if (kind === K_FORT) {
    box(ctx, -16, -16, 32, 32, 6, '#C9E8F2')
    smile(ctx, 0, 0, 0.7, true, panic)
    return
  }
  ctx.beginPath()
  ctx.moveTo(22, 0)
  ctx.lineTo(-16, -12)
  ctx.lineTo(-10, 0)
  ctx.lineTo(-16, 12)
  ctx.closePath()
  ctx.fillStyle = kind === K_FLAG ? '#F5C5CE' : '#C9E8F2'
  ctx.fill()
  ctx.strokeStyle = INK
  ctx.stroke()
  smile(ctx, 0, 0, 0.5, true, panic)
}

export function drawCosmosRuin(ctx: CanvasRenderingContext2D): void {
  oval(ctx, 0, 2, 22, 10, '#F5C982')
  smile(ctx, 0, 2, 0.75, true, false)
  halo(ctx, -12)
}
