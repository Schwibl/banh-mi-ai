import { box, oval, smile, INK } from './ink'
import { K_BAGUETTE, K_CHALUA, K_CHILI, K_CILANTRO, K_DOCHUA, K_EGG, K_MAYO, K_PATE, K_PORK } from '../game/food'

export function drawFood(ctx: CanvasRenderingContext2D, kind: number, t: number, seed: number, reduced: boolean): void {
  const wig = reduced ? 0 : Math.sin(t * 3.2 + seed) * 0.08
  ctx.save()
  ctx.rotate(wig)
  if (kind === K_BAGUETTE) {
    box(ctx, -22, -8, 44, 16, 8, '#F5C982')
    ctx.strokeStyle = INK
    ctx.beginPath()
    ctx.moveTo(-10, -4)
    ctx.lineTo(-6, 4)
    ctx.moveTo(0, -4)
    ctx.lineTo(4, 4)
    ctx.moveTo(10, -4)
    ctx.lineTo(14, 4)
    ctx.stroke()
    smile(ctx, 0, 1, 0.55, true, false)
  } else if (kind === K_PATE) {
    oval(ctx, 0, 2, 14, 10, '#C99B76')
    box(ctx, -12, -10, 24, 8, 3, '#E8AC62', 1.5)
    smile(ctx, 0, 3, 0.5, false, false)
  } else if (kind === K_CHALUA) {
    oval(ctx, 0, 0, 16, 11, '#F5B8C5')
    oval(ctx, 0, 0, 8, 6, '#FFE0BE', 1.4)
    smile(ctx, 0, 0, 0.48, true, false)
  } else if (kind === K_DOCHUA) {
    oval(ctx, 0, 4, 15, 10, '#FFF8EC')
    oval(ctx, -5, 1, 5, 4, '#F2A08F', 1.3)
    oval(ctx, 5, 2, 5, 4, '#F8CDAE', 1.3)
    smile(ctx, 0, 6, 0.45, true, false)
  } else if (kind === K_CILANTRO) {
    ctx.strokeStyle = INK
    ctx.fillStyle = '#8FC68D'
    ctx.beginPath()
    ctx.moveTo(0, 12)
    ctx.quadraticCurveTo(-2, 0, 0, -10)
    ctx.stroke()
    oval(ctx, -8, -4, 7, 5, '#B5DDA1', 1.4)
    oval(ctx, 8, -6, 7, 5, '#8FC68D', 1.4)
    oval(ctx, 0, -12, 6, 5, '#BDE5A8', 1.4)
    smile(ctx, 0, -4, 0.42, true, false)
  } else if (kind === K_EGG) {
    oval(ctx, 0, 2, 16, 12, '#FFF8EC')
    oval(ctx, 1, 1, 7, 6, '#FFE5A0', 1.4)
    smile(ctx, 1, 1, 0.42, true, false)
  } else if (kind === K_PORK) {
    box(ctx, -16, -8, 32, 16, 6, '#E8A090')
    box(ctx, -10, -4, 20, 8, 3, '#F5B8C5', 1.3)
    smile(ctx, 0, 1, 0.5, false, false)
  } else if (kind === K_CHILI) {
    ctx.beginPath()
    ctx.moveTo(-4, -12)
    ctx.quadraticCurveTo(14, -4, 8, 12)
    ctx.quadraticCurveTo(-10, 8, -4, -12)
    ctx.fillStyle = '#E07A6A'
    ctx.fill()
    ctx.strokeStyle = INK
    ctx.stroke()
    smile(ctx, 2, 0, 0.42, true, false)
  } else if (kind === K_MAYO) {
    oval(ctx, 0, 3, 12, 13, '#FFF2D9')
    box(ctx, -9, -14, 18, 8, 3, '#F5C982', 1.5)
    smile(ctx, 0, 4, 0.5, false, false)
  } else {
    oval(ctx, 0, 0, 12, 10, '#F5C982')
    smile(ctx, 0, 0, 0.5, true, false)
  }
  ctx.restore()
}

export function drawFoodRuin(ctx: CanvasRenderingContext2D): void {
  oval(ctx, 0, 4, 14, 6, '#F5C982')
  oval(ctx, -6, 2, 4, 3, '#E8AC62', 1.2)
  oval(ctx, 7, 3, 3, 2, '#FFE5A0', 1.2)
  smile(ctx, 0, 3, 0.45, true, false)
}

export function drawFoodPop(ctx: CanvasRenderingContext2D, cool: number): void {
  const a = Math.max(0, Math.min(1, cool / 0.42))
  ctx.save()
  ctx.globalAlpha = a
  ctx.strokeStyle = '#FFE99C'
  ctx.lineWidth = 2
  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2 + cool * 8
    const r = 16 + (1 - a) * 10
    ctx.beginPath()
    ctx.moveTo(Math.cos(ang) * 8, Math.sin(ang) * 8)
    ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r)
    ctx.stroke()
  }
  ctx.fillStyle = '#F5C982'
  ctx.beginPath()
  ctx.arc(-10, 8, 2.2, 0, Math.PI * 2)
  ctx.arc(11, 6, 1.8, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

export function foodPopScale(cool: number): number {
  if (cool <= 0) return 1
  const t = 1 - cool / 0.42
  if (t < 0.55) return Math.max(0.02, (t / 0.55) * 1.18)
  return 1.18 - ((t - 0.55) / 0.45) * 0.18
}
