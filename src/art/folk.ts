import { box, halo, oval, smile, INK } from './ink'
import { K_CAT, K_COMMUTER, K_COP, K_DOG, K_GRANNY, K_JOGGER, K_KID, K_PENSIONER, K_SOLDIER, K_SWAT, K_TOURIST, K_VENDOR } from '../game/kinds'

const SKIN = ['#FFE0BE', '#F2C9A0', '#DDAE83', '#B98560']
const SHIRT = ['#8DBDE0', '#CDB9EB', '#FFE5A0', '#BDE5A8', '#F5B8C5', '#F8CDAE', '#C9E8F2']

export function drawFolk(ctx: CanvasRenderingContext2D, kind: number, panic: boolean, seed: number, time = 0, face = 1, reduced = false): void {
  if (kind === K_CAT || kind === K_DOG) {
    drawPet(ctx, kind === K_CAT, panic, time, face, seed, reduced)
    return
  }
  const skin = SKIN[seed % 4]
  let shirt = SHIRT[seed % 7]
  let h = 46
  if (kind === K_KID) h = 34
  if (kind === K_GRANNY || kind === K_PENSIONER) h = 40
  if (kind === K_COP) shirt = '#C5D6A0'
  if (kind === K_SWAT) shirt = '#A9CDE0'
  if (kind === K_SOLDIER) shirt = '#B7C99A'
  if (kind === K_PENSIONER) shirt = seed % 2 ? '#CDB9EB' : '#BDE5A8'
  if (kind === K_JOGGER) shirt = '#F2A08F'
  if (kind === K_VENDOR) shirt = '#A8D69B'
  if (kind === K_TOURIST) shirt = '#F5C5CE'
  if (kind === K_COMMUTER) shirt = '#8DBDE0'
  const march = kind === K_COP || kind === K_SWAT || kind === K_SOLDIER || kind === K_PENSIONER
  const ph = time * (panic ? 16 : march ? 10 : 8) + seed
  const swing = reduced ? 0 : Math.sin(ph) * (panic ? 11 : march ? 8 : 6)
  const bob = reduced ? 0 : Math.abs(Math.sin(ph)) * (panic ? 4.2 : 2.1)
  const tilt = reduced ? 0 : Math.sin(ph * 0.5) * (panic ? 0.18 : 0.08)
  ctx.save()
  ctx.scale(face < 0 ? -1 : 1, 1)
  ctx.translate(0, -bob)
  ctx.rotate(tilt)
  oval(ctx, 0, 10, 11, 14, shirt)
  oval(ctx, 0, -10, 12, 12, skin)
  if (kind === K_GRANNY || kind === K_PENSIONER) oval(ctx, 0, -18, 8, 6, '#D8D0C8', 1.6)
  else if (kind === K_KID) oval(ctx, 0, -18, 9, 6, '#3A2A22', 1.6)
  else if (kind === K_VENDOR) {
    ctx.beginPath()
    ctx.moveTo(-16, -12)
    ctx.lineTo(0, -28)
    ctx.lineTo(16, -12)
    ctx.closePath()
    ctx.fillStyle = '#E8C98A'
    ctx.fill()
    ctx.strokeStyle = INK
    ctx.stroke()
  } else if (kind === K_COP) box(ctx, -10, -24, 20, 8, 3, '#FFF2D9', 1.6)
  else if (kind === K_SWAT) oval(ctx, 0, -16, 13, 10, '#A9CDE0', 1.8)
  else oval(ctx, 0, -18, 10, 6, '#3A2A22', 1.6)
  smile(ctx, 0, -10, 0.85, false, panic)
  ctx.strokeStyle = INK
  ctx.lineWidth = 2.2
  ctx.lineCap = 'round'
  ctx.beginPath()
  if (panic) {
    ctx.moveTo(-10, 4)
    ctx.lineTo(-18, -14 - swing * 0.3)
    ctx.moveTo(10, 4)
    ctx.lineTo(18, -14 + swing * 0.3)
  } else {
    ctx.moveTo(-10, 6)
    ctx.lineTo(-14 - swing * 0.35, 16)
    ctx.moveTo(10, 6)
    ctx.lineTo(14 + swing * 0.35, 16)
  }
  ctx.moveTo(-5, 22)
  ctx.lineTo(-6 - swing * 0.45, 22 + h * 0.28)
  ctx.moveTo(5, 22)
  ctx.lineTo(6 + swing * 0.45, 22 + h * 0.28)
  ctx.stroke()
  if (kind === K_PENSIONER) {
    ctx.beginPath()
    ctx.moveTo(12, 8)
    ctx.quadraticCurveTo(22, 18, 16, 30)
    ctx.stroke()
  }
  if (march && !panic && !reduced) {
    ctx.beginPath()
    ctx.moveTo(12, 2)
    ctx.lineTo(22, 2 + Math.sin(ph) * 2)
    ctx.stroke()
  }
  ctx.restore()
}

function drawPet(ctx: CanvasRenderingContext2D, cat: boolean, panic: boolean, time: number, face: number, seed: number, reduced: boolean): void {
  const ph = time * (panic ? 14 : 9) + seed
  const stride = reduced ? 0 : Math.sin(ph) * 5
  const hop = reduced ? 0 : Math.abs(Math.sin(ph)) * (panic ? 3.4 : 1.8)
  const wag = reduced ? 0 : Math.sin(ph * 1.6) * 7
  ctx.save()
  ctx.scale(face < 0 ? -1 : 1, 1)
  ctx.translate(0, -hop)
  oval(ctx, 0, 4, 14, 9, cat ? '#F0B27A' : '#D2B48C')
  oval(ctx, 10, -4, 8, 7, cat ? '#F0B27A' : '#D2B48C')
  smile(ctx, 10, -4, 0.55, false, panic)
  ctx.strokeStyle = INK
  ctx.lineWidth = 2
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-6, 10)
  ctx.lineTo(-7 - stride, 16)
  ctx.moveTo(2, 10)
  ctx.lineTo(3 + stride, 16)
  ctx.moveTo(-12, 4)
  ctx.quadraticCurveTo(-20, -8 + wag * 0.3, -10 + wag * 0.2, -2)
  ctx.stroke()
  if (cat) {
    ctx.beginPath()
    ctx.moveTo(6, -10)
    ctx.lineTo(8, -16)
    ctx.moveTo(14, -10)
    ctx.lineTo(16, -16)
    ctx.stroke()
  }
  ctx.restore()
}

export function drawRuinFolk(ctx: CanvasRenderingContext2D): void {
  oval(ctx, 0, 4, 22, 9, '#F5C982')
  oval(ctx, -16, 6, 5, 3, '#FFE0BE', 1.5)
  oval(ctx, 16, 6, 5, 3, '#FFE0BE', 1.5)
  smile(ctx, 0, 3, 0.8, true, false)
  halo(ctx, -10)
}
