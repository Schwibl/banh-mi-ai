import { oval, INK } from './ink'
import { K_CAT, K_COP, K_DOG, K_GRANNY, K_JOGGER, K_KID, K_PENSIONER, K_SOLDIER, K_SWAT, K_TOURIST, K_VENDOR } from '../game/kinds'

const SKIN = ['#FFE0BE', '#F2C9A0', '#DDAE83', '#B98560']
const SHIRT = ['#8DBDE0', '#CDB9EB', '#FFE5A0', '#BDE5A8', '#F5B8C5', '#F8CDAE', '#C9E8F2']

export function drawFallen(ctx: CanvasRenderingContext2D, kind: number, face: number, seed: number): void {
  drawPuddle(ctx, seed)
  ctx.save()
  ctx.scale(face < 0 ? -1 : 1, 1)
  if (kind === K_CAT || kind === K_DOG) drawPetBody(ctx, kind === K_CAT)
  else drawPersonBody(ctx, kind, seed)
  ctx.restore()
}

function drawPuddle(ctx: CanvasRenderingContext2D, seed: number): void {
  const fill = seed % 2 ? '#F7A8B8' : '#F497A9'
  ctx.beginPath()
  ctx.ellipse(0, 10, 30, 13, 0.18, 0, Math.PI * 2)
  ctx.fillStyle = fill
  ctx.fill()
  ctx.strokeStyle = INK
  ctx.lineWidth = 2.2
  ctx.stroke()
  ctx.beginPath()
  ctx.ellipse(-10, 12, 11, 6, -0.3, 0, Math.PI * 2)
  ctx.ellipse(12, 9, 9, 5, 0.4, 0, Math.PI * 2)
  ctx.fillStyle = fill
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(-5, 8, 13, 5.5, 0.08, 0, Math.PI * 2)
  ctx.fillStyle = '#FCD1DA'
  ctx.fill()
}

function shirtOf(kind: number, seed: number): string {
  if (kind === K_COP) return '#C5D6A0'
  if (kind === K_SWAT) return '#A9CDE0'
  if (kind === K_SOLDIER) return '#B7C99A'
  if (kind === K_PENSIONER) return seed % 2 ? '#CDB9EB' : '#BDE5A8'
  if (kind === K_JOGGER) return '#F2A08F'
  if (kind === K_VENDOR) return '#A8D69B'
  if (kind === K_TOURIST) return '#F5C5CE'
  return SHIRT[seed % 7]
}

function drawPersonBody(ctx: CanvasRenderingContext2D, kind: number, seed: number): void {
  const skin = SKIN[seed % 4]
  const shirt = shirtOf(kind, seed)
  const kid = kind === K_KID
  oval(ctx, -2, 4, kid ? 13 : 16, kid ? 8 : 9, shirt)
  oval(ctx, 16, 1, kid ? 8 : 10, kid ? 8 : 9, skin)
  if (kind === K_GRANNY || kind === K_PENSIONER) oval(ctx, 16, -8, 7, 5, '#D8D0C8', 1.6)
  else if (kind === K_COP) oval(ctx, 16, -8, 8, 4, '#FFF2D9', 1.6)
  else if (kind === K_SWAT) oval(ctx, 16, -6, 10, 7, '#A9CDE0', 1.6)
  else oval(ctx, 16, -8, 8, 5, '#3A2A22', 1.6)
  ctx.strokeStyle = INK
  ctx.lineWidth = 1.8
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(12, -1)
  ctx.quadraticCurveTo(14.5, -4.5, 17, -1)
  ctx.moveTo(18.5, -1)
  ctx.quadraticCurveTo(21, -4.5, 23.5, -1)
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(17.5, 5, 4.4, 0.18, Math.PI - 0.18)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(-14, 8)
  ctx.lineTo(-22, 12)
  ctx.moveTo(-8, 10)
  ctx.lineTo(-16, 16)
  ctx.moveTo(4, 10)
  ctx.lineTo(8, 16)
  ctx.moveTo(8, 2)
  ctx.lineTo(12, -6)
  ctx.stroke()
}

function drawPetBody(ctx: CanvasRenderingContext2D, cat: boolean): void {
  const fur = cat ? '#F0B27A' : '#D2B48C'
  oval(ctx, -2, 5, 16, 8, fur)
  oval(ctx, 14, 1, 8, 7, fur)
  ctx.strokeStyle = INK
  ctx.lineWidth = 1.7
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(11, -1)
  ctx.quadraticCurveTo(13, -4.2, 15, -1)
  ctx.moveTo(16.5, -1)
  ctx.quadraticCurveTo(18.5, -4.2, 20.5, -1)
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(15.5, 4, 3.4, 0.18, Math.PI - 0.18)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(-12, 9)
  ctx.lineTo(-16, 15)
  ctx.moveTo(2, 10)
  ctx.lineTo(4, 16)
  ctx.moveTo(-16, 3)
  ctx.quadraticCurveTo(-24, -6, -14, -8)
  ctx.stroke()
  if (cat) {
    ctx.beginPath()
    ctx.moveTo(10, -5)
    ctx.lineTo(11, -12)
    ctx.lineTo(15, -6)
    ctx.moveTo(16, -6)
    ctx.lineTo(19, -12)
    ctx.lineTo(20, -4)
    ctx.stroke()
  }
}
