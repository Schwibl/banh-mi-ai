import { box, halo, oval, smile, INK } from './ink'
import { K_BIKE, K_BUS, K_PARKED, K_POLICE, K_SCOOTER, K_SWATVAN, K_TAXI, K_TANK, K_TRAIN, K_VAN } from '../game/kinds'

const BODY = ['#F5B8C5', '#BDE5A8', '#C9E8F2', '#FFE5A0', '#CDB9EB', '#F8CDAE']

export function drawRide(ctx: CanvasRenderingContext2D, kind: number, face: number, panic: boolean, seed: number, time = 0, reduced = false): void {
  ctx.save()
  ctx.scale(face < 0 ? -1 : 1, 1)
  const bounce = reduced || kind === K_PARKED ? 0 : Math.sin(time * 11 + seed) * 1.5
  ctx.translate(0, bounce)
  const color = kind === K_TAXI ? '#FFE5A0' : kind === K_BUS ? '#8FC6D8' : kind === K_POLICE ? '#C5D6A0' : kind === K_TANK ? '#CDB9EB' : BODY[seed % 6]
  const spin = reduced ? 0 : time * (kind === K_SCOOTER || kind === K_BIKE ? 14 : 9) + seed
  if (kind === K_BUS || kind === K_TRAIN) {
    box(ctx, -28, -12, 56, 24, 8, color)
    box(ctx, -22, -8, 12, 10, 3, '#E5F3F5', 1.5)
    box(ctx, -6, -8, 12, 10, 3, '#E5F3F5', 1.5)
    box(ctx, 10, -8, 12, 10, 3, '#E5F3F5', 1.5)
    smile(ctx, 0, 6, 0.7, false, panic)
    wheel(ctx, -16, 14, 6, spin)
    wheel(ctx, 16, 14, 6, spin)
  } else if (kind === K_TANK) {
    box(ctx, -22, -8, 44, 20, 8, color)
    box(ctx, 8, -6, 22, 6, 3, color, 1.6)
    smile(ctx, -2, 2, 0.7, false, panic)
    wheel(ctx, -12, 12, 5, spin)
    wheel(ctx, 12, 12, 5, spin)
  } else if (kind === K_SCOOTER || kind === K_BIKE || kind === K_PARKED || kind === K_POLICE) {
    wheel(ctx, -14, 10, 7, spin)
    wheel(ctx, 16, 10, 7, spin)
    box(ctx, -16, -2, 34, 12, 6, color)
    oval(ctx, 14, -4, 8, 7, color, 1.6)
    smile(ctx, 14, -4, 0.4, true, false)
    if (kind !== K_PARKED) drawRider(ctx, panic, seed, kind === K_POLICE, time, reduced)
  } else {
    box(ctx, -22, -10, 44, 22, 10, color)
    box(ctx, -10, -8, 20, 10, 4, '#E5F3F5', 1.5)
    smile(ctx, 0, 6, 0.65, false, panic)
    wheel(ctx, -12, 13, 5, spin)
    wheel(ctx, 12, 13, 5, spin)
    if (kind === K_SWATVAN || kind === K_VAN) box(ctx, -8, -18, 16, 8, 3, '#FFF8EC', 1.4)
  }
  ctx.restore()
}

function wheel(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, spin: number): void {
  oval(ctx, x, y, r, r, '#4A3728', 1.5)
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(spin)
  ctx.strokeStyle = '#FFF8EC'
  ctx.lineWidth = 1.4
  ctx.beginPath()
  ctx.moveTo(-r + 2, 0)
  ctx.lineTo(r - 2, 0)
  ctx.moveTo(0, -r + 2)
  ctx.lineTo(0, r - 2)
  ctx.stroke()
  ctx.restore()
}

function drawRider(ctx: CanvasRenderingContext2D, panic: boolean, seed: number, cop: boolean, time: number, reduced: boolean): void {
  const bob = reduced ? 0 : Math.sin(time * 12 + seed) * 1.2
  ctx.save()
  ctx.translate(0, -bob)
  oval(ctx, -2, -10, 8, 10, cop ? '#C5D6A0' : seed % 2 ? '#F5B8C5' : '#8DBDE0', 1.6)
  oval(ctx, 0, -22, 8, 8, '#FFE0BE', 1.6)
  if (seed % 3 === 0) {
    ctx.beginPath()
    ctx.moveTo(-12, -22)
    ctx.lineTo(0, -34)
    ctx.lineTo(12, -22)
    ctx.closePath()
    ctx.fillStyle = '#E8C98A'
    ctx.fill()
    ctx.strokeStyle = INK
    ctx.stroke()
  } else {
    oval(ctx, 0, -24, 9, 6, '#C9E8F2', 1.4)
  }
  smile(ctx, 0, -22, 0.55, false, panic)
  ctx.strokeStyle = INK
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(-6, -8)
  ctx.lineTo(10, -6)
  ctx.moveTo(4, -8)
  ctx.lineTo(12, -4)
  ctx.moveTo(-4, 0)
  ctx.lineTo(-8, 10)
  ctx.moveTo(2, 0)
  ctx.lineTo(6, 10)
  ctx.stroke()
  ctx.restore()
}

export function drawRideRuin(ctx: CanvasRenderingContext2D): void {
  oval(ctx, 0, 4, 24, 8, '#F5C982')
  oval(ctx, -14, 10, 4, 4, '#4A3728', 1.3)
  oval(ctx, 14, 10, 4, 4, '#4A3728', 1.3)
  smile(ctx, 0, 3, 0.75, true, false)
  halo(ctx, -8)
}
