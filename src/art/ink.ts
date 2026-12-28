export const INK = '#4A3728'
export const CREAM = '#FFF8EC'
export const CRUST = '#F5C982'
export const CRUST2 = '#E8AC62'
export const LETTUCE = '#BDE5A8'
export const PATE = '#C99B76'
export const BLUSH = '#FFADC0'
export const HALO = '#FFE99C'

export function strokeFill(ctx: CanvasRenderingContext2D, fill: string, width = 2.4): void {
  ctx.fillStyle = fill
  ctx.fill()
  ctx.strokeStyle = INK
  ctx.lineWidth = width
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.stroke()
}

export function oval(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, fill: string, width = 2.4): void {
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  strokeFill(ctx, fill, width)
}

export function box(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string, width = 2.4): void {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  strokeFill(ctx, fill, width)
}

export function smile(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, bliss = false, panic = false): void {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(s, s)
  ctx.fillStyle = BLUSH
  ctx.beginPath()
  ctx.ellipse(-8, 3, 3.2, 2, 0, 0, Math.PI * 2)
  ctx.ellipse(8, 3, 3.2, 2, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = INK
  ctx.fillStyle = INK
  ctx.lineWidth = 1.6
  if (panic) {
    ctx.beginPath()
    ctx.arc(-4.5, -2, 3.2, 0, Math.PI * 2)
    ctx.arc(4.5, -2, 3.2, 0, Math.PI * 2)
    ctx.fillStyle = '#FFFFFF'
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = INK
    ctx.beginPath()
    ctx.arc(-4.5, -2, 1.2, 0, Math.PI * 2)
    ctx.arc(4.5, -2, 1.2, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(0, 5, 2.4, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = '#A9CDE0'
    ctx.beginPath()
    ctx.ellipse(10, -8, 1.6, 2.4, 0.3, 0, Math.PI * 2)
    ctx.fill()
  } else if (bliss) {
    ctx.beginPath()
    ctx.moveTo(-7, -2)
    ctx.quadraticCurveTo(-4.5, -6, -2, -2)
    ctx.moveTo(2, -2)
    ctx.quadraticCurveTo(4.5, -6, 7, -2)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(0, 2, 4, 0.15, Math.PI - 0.15)
    ctx.stroke()
  } else {
    ctx.beginPath()
    ctx.arc(-4.5, -2, 1.5, 0, Math.PI * 2)
    ctx.arc(4.5, -2, 1.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(0, 1.5, 4, 0.2, Math.PI - 0.2)
    ctx.stroke()
  }
  ctx.restore()
}

export function halo(ctx: CanvasRenderingContext2D, y: number): void {
  ctx.beginPath()
  ctx.ellipse(0, y, 12, 4, 0, 0, Math.PI * 2)
  ctx.strokeStyle = HALO
  ctx.lineWidth = 3
  ctx.stroke()
  ctx.strokeStyle = INK
  ctx.lineWidth = 1.4
  ctx.stroke()
}
