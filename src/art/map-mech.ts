import { box, oval, smile, INK } from './ink'
import { K_COUNCIL, K_DIPLO, K_FACTORY, K_ROCKET, K_SCOOT, K_WHISTLE } from '../game/map-mech'

export function drawMech(ctx: CanvasRenderingContext2D, kind: number, face: number, time: number, life: number, reduced: boolean): void {
  ctx.save()
  ctx.scale(face < 0 ? -1 : 1, 1)
  if (kind === K_SCOOT) drawScoot(ctx, time, reduced)
  else if (kind === K_WHISTLE) drawWhistle(ctx, time, reduced)
  else if (kind === K_FACTORY) drawFactory(ctx, time, reduced)
  else if (kind === K_DIPLO) drawDiplo(ctx, time, reduced)
  else if (kind === K_ROCKET) drawRocket(ctx, time, reduced)
  else if (kind === K_COUNCIL) drawCouncil(ctx, time, life, reduced)
  ctx.restore()
}

export function drawDyson(ctx: CanvasRenderingContext2D, progress: number, time: number, reduced: boolean): void {
  const n = 12
  const filled = Math.max(1, Math.round(progress * n))
  const spin = reduced ? 0 : time * 0.15
  ctx.beginPath()
  ctx.ellipse(0, 0, 124, 84, 0, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(255,248,236,0.95)'
  ctx.lineWidth = 8
  ctx.stroke()
  ctx.strokeStyle = 'rgba(232,172,98,0.98)'
  ctx.lineWidth = 3.2
  ctx.stroke()
  for (let i = 0; i < filled; i++) {
    const a = spin + (i / n) * Math.PI * 2
    const x = Math.cos(a) * 124
    const y = Math.sin(a) * 84
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(a)
    oval(ctx, 0, 0, 20, 9, '#F5C982', 2.2)
    ctx.restore()
  }
}

function drawScoot(ctx: CanvasRenderingContext2D, time: number, reduced: boolean): void {
  const bob = reduced ? 0 : Math.sin(time * 10) * 1.2
  ctx.translate(0, bob)
  oval(ctx, -12, 10, 6, 6, '#FFF8EC', 1.6)
  oval(ctx, 14, 10, 6, 6, '#FFF8EC', 1.6)
  box(ctx, -16, -2, 32, 12, 6, '#F5B8C5')
  box(ctx, -18, -16, 16, 12, 3, '#FFE5A0', 1.6)
  oval(ctx, -10, -12, 5, 3, '#F5C982', 1.2)
  smile(ctx, 12, -4, 0.38, true, false)
}

function drawWhistle(ctx: CanvasRenderingContext2D, time: number, reduced: boolean): void {
  const wave = reduced ? 0 : Math.sin(time * 6) * 3
  oval(ctx, 0, 8, 12, 14, '#C5D6A0')
  oval(ctx, 0, -10, 10, 10, '#FFE5A0')
  smile(ctx, 0, -10, 0.55, false, false)
  box(ctx, 10, -6 + wave, 10, 4, 2, '#FFF8EC', 1.4)
  ctx.strokeStyle = INK
  ctx.lineWidth = 1.6
  ctx.beginPath()
  ctx.arc(22, -4 + wave, 4, 0, Math.PI * 2)
  ctx.stroke()
}

function drawFactory(ctx: CanvasRenderingContext2D, time: number, reduced: boolean): void {
  const puff = reduced ? 0 : (Math.sin(time * 3) + 1) * 2
  box(ctx, -18, -8, 36, 24, 4, '#F8CDAE')
  box(ctx, -8, -22, 10, 16, 2, '#C9E8F2', 1.5)
  oval(ctx, -3, -26 - puff, 5, 4, '#FFF8EC', 1.2)
  smile(ctx, 4, 2, 0.5, true, false)
}

function drawDiplo(ctx: CanvasRenderingContext2D, time: number, reduced: boolean): void {
  const wave = reduced ? 0 : Math.sin(time * 5) * 4
  oval(ctx, 0, 8, 11, 13, '#CDB9EB')
  oval(ctx, 0, -10, 9, 9, '#FFE5A0')
  smile(ctx, 0, -10, 0.5, true, false)
  ctx.save()
  ctx.translate(12, -2 + wave)
  ctx.rotate(-0.4)
  box(ctx, 0, -8, 12, 16, 2, '#FFF8EC', 1.4)
  ctx.restore()
}

function drawRocket(ctx: CanvasRenderingContext2D, time: number, reduced: boolean): void {
  const bob = reduced ? 0 : Math.sin(time * 8) * 1.4
  ctx.translate(0, bob)
  oval(ctx, 0, 0, 8, 16, '#C9E8F2')
  oval(ctx, 0, -2, 4, 4, '#FFE5A0', 1.3)
  smile(ctx, 0, -2, 0.28, true, false)
  box(ctx, -10, 8, 6, 8, 2, '#F5B8C5', 1.3)
  box(ctx, 4, 8, 6, 8, 2, '#F5B8C5', 1.3)
}

function drawCouncil(ctx: CanvasRenderingContext2D, time: number, life: number, reduced: boolean): void {
  if (life > 0) {
    oval(ctx, 0, 0, 18, 10, '#F5C982')
    oval(ctx, 0, -2, 10, 5, '#BDE5A8', 1.4)
    smile(ctx, 0, 1, 0.45, true, false)
    return
  }
  const bob = reduced ? 0 : Math.sin(time * 4) * 2
  ctx.translate(0, bob)
  oval(ctx, 0, 2, 20, 12, '#CDB9EB')
  oval(ctx, 0, -6, 10, 8, '#E5F3F5', 1.5)
  smile(ctx, 0, -6, 0.42, true, false)
}
