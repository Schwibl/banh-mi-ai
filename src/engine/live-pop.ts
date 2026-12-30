import { K_CITY, K_HOUSE } from '../game/kinds'

export function mutePlayMap(ctx: CanvasRenderingContext2D, cssW: number, cssH: number, look = 1): void {
  if (look <= 0) return
  ctx.save()
  ctx.fillStyle = 'rgba(255,248,236,' + (0.02 * look) + ')'
  ctx.fillRect(0, 0, cssW, cssH)
  ctx.restore()
}

export function liveBob(time: number, id: number, reduced: boolean): number {
  if (reduced) return 0
  return Math.sin(time * 3.2 + id * 0.7) * 2.8
}

export function liveScale(scale: number, kind: number, worldScale: number, mobile: boolean): number {
  if (kind === K_HOUSE || kind === K_CITY) return Math.max(scale, worldScale * (kind === K_CITY ? 5.6 : 5.1), mobile ? 0.64 : 0)
  return Math.max(scale * 1.22, mobile ? 0.72 : 0)
}

export function paintLiveMark(ctx: CanvasRenderingContext2D, house: boolean, look = 1): void {
  if (look <= 0) return
  ctx.save()
  ctx.globalAlpha *= look
  ctx.beginPath()
  ctx.ellipse(1, house ? 18 : 11, house ? 15 : 13, 4.5, 0, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(74,55,40,0.42)'
  ctx.fill()
  ctx.beginPath()
  if (house) ctx.roundRect(-18, -24, 36, 44, 7)
  else ctx.ellipse(0, 0, 17, 15, 0, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(255,248,236,0.98)'
  ctx.lineWidth = 4
  ctx.stroke()
  ctx.strokeStyle = 'rgba(232,172,98,0.98)'
  ctx.lineWidth = 1.8
  ctx.stroke()
  ctx.restore()
}
