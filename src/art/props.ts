import { box, halo, oval, smile, INK } from './ink'
import { K_BRIDGE, K_CAFE, K_HOUSE, K_JAR, K_MOUNTAIN, K_PALM, K_STAND, K_STOOL, K_STOVE, K_TREE, K_UMBRELLA, K_CITY } from '../game/kinds'

export function drawProp(ctx: CanvasRenderingContext2D, kind: number, t: number, reduced: boolean): void {
  if (kind === K_STOOL) {
    box(ctx, -10, -8, 20, 16, 4, '#F2A08F')
    smile(ctx, 0, 0, 0.55, true, false)
    return
  }
  if (kind === K_JAR) {
    oval(ctx, 0, 2, 12, 14, '#D9A77E')
    box(ctx, -10, -16, 20, 8, 3, '#F5B8C5', 1.5)
    smile(ctx, 0, 4, 0.6, false, false)
    return
  }
  if (kind === K_STOVE) {
    box(ctx, -16, -12, 32, 26, 6, '#E5F3F5')
    oval(ctx, -6, -2, 6, 6, '#F5B8C5', 1.5)
    oval(ctx, 6, -2, 6, 6, '#CDB9EB', 1.5)
    smile(ctx, 0, 8, 0.55, true, false)
    return
  }
  if (kind === K_STAND) {
    box(ctx, -36, -8, 72, 28, 8, '#E8BE8D')
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? '#FFF8EC' : '#F5B8C5'
      ctx.fillRect(-36 + i * 12, -28, 12, 18)
    }
    ctx.strokeStyle = INK
    ctx.strokeRect(-36, -28, 72, 18)
    smile(ctx, 0, -18, 0.7, true, false)
    return
  }
  if (kind === K_PALM || kind === K_TREE) {
    const sway = reduced ? 0 : Math.sin(t * 1.6) * 0.08
    ctx.save()
    ctx.rotate(sway)
    box(ctx, -3, 0, 6, 22, 2, '#C99B76', 1.5)
    oval(ctx, 0, -8, 18, 14, kind === K_PALM ? '#8FC68D' : '#B5DDA1')
    smile(ctx, 0, -8, 0.6, true, false)
    ctx.restore()
    return
  }
  if (kind === K_HOUSE || kind === K_CITY) {
    box(ctx, -16, -22, 32, 40, 6, kind === K_CITY ? '#F5C5CE' : '#FFF2D9')
    smile(ctx, 0, -6, 0.7, true, false)
    return
  }
  if (kind === K_CAFE) {
    box(ctx, -18, -10, 36, 22, 6, '#C9E8F2')
    smile(ctx, 0, 0, 0.6, true, false)
    return
  }
  if (kind === K_BRIDGE) {
    box(ctx, -40, -8, 80, 16, 8, '#FFE08A')
    oval(ctx, 28, -6, 12, 10, '#FFE08A')
    smile(ctx, 28, -6, 0.55, true, false)
    if (!reduced && Math.floor(t) % 8 < 1) oval(ctx, 42, -10, 6, 4, '#F8CDAE', 1.2)
    return
  }
  if (kind === K_UMBRELLA) {
    oval(ctx, 0, -6, 16, 8, '#F5B8C5')
    ctx.strokeStyle = INK
    ctx.beginPath()
    ctx.moveTo(0, -6)
    ctx.lineTo(0, 12)
    ctx.stroke()
    return
  }
  if (kind === K_MOUNTAIN) {
    ctx.beginPath()
    ctx.moveTo(-20, 14)
    ctx.lineTo(0, -18)
    ctx.lineTo(20, 14)
    ctx.closePath()
    ctx.fillStyle = '#B8C7B0'
    ctx.fill()
    ctx.strokeStyle = INK
    ctx.stroke()
    smile(ctx, 0, 0, 0.55, true, false)
  }
}

export function drawPropRuin(ctx: CanvasRenderingContext2D, kind: number): void {
  oval(ctx, 0, 6, 20, 8, '#E8AC62')
  oval(ctx, -6, 2, 10, 7, '#F5C982')
  smile(ctx, 0, 4, 0.7, true, false)
  if (kind === K_HOUSE || kind === K_STAND || kind === K_CITY) halo(ctx, -10)
}
