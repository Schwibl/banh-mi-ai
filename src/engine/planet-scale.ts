import { camScale } from '../game/camera'
import { mapPad, mapPadX } from '../game/maps'
import type { World } from '../game/world'

export const L8_EARTH_SCALE = 0.42
export const L8_JUPITER_SCALE = 2.1
export const L8_JUPITER_X = 960
export const L8_JUPITER_Y = 700

type Sprite = { canvas: HTMLCanvasElement; sky: string }

let earthSprite: Sprite | null = null
let jupiterSprite: Sprite | null = null
let spriteSrc: HTMLImageElement | null = null
let jupiterBake = 0
let skyMemo = ''
let skySrc: HTMLImageElement | null = null

export function paintL8Bodies(ctx: CanvasRenderingContext2D, img: HTMLImageElement, w: World, cssW: number, cssH: number): void {
  if (w.mapId !== 3) return
  if (w.level === 7 && cssW > 599) hideSaturn(ctx, w, cssW, cssH)
  if (w.level !== 8) return
  ensureSprites(img, w, cssW, cssH)
  drawSprite(ctx, w, cssW, cssH, 820, 440, 224, L8_EARTH_SCALE, earthSprite, true)
  drawSprite(ctx, w, cssW, cssH, L8_JUPITER_X, L8_JUPITER_Y, 56, L8_JUPITER_SCALE, jupiterSprite, false)
}

export function bodyScale(level: number, kind: number, x: number, y: number): number {
  if (level !== 8) return 1
  if (kind === 38) return L8_EARTH_SCALE
  if (kind === 41 && Math.abs(x - L8_JUPITER_X) < 1 && Math.abs(y - L8_JUPITER_Y) < 1) return L8_JUPITER_SCALE
  return 1
}

function ensureSprites(img: HTMLImageElement, w: World, cssW: number, cssH: number): void {
  const dpr = typeof window === 'undefined' ? 1 : Math.max(1, Math.min(2, window.devicePixelRatio || 1))
  const want = Math.max(512, Math.ceil(56 * 2 * L8_JUPITER_SCALE * camScale(w, cssW, cssH) * dpr))
  if (spriteSrc === img && earthSprite && jupiterSprite && jupiterBake >= want) return
  spriteSrc = img
  earthSprite = bakeSprite(img, 820, 440, 210, 420)
  jupiterBake = want
  jupiterSprite = bakeSprite(img, L8_JUPITER_X, L8_JUPITER_Y, 56, want)
}

function bakeSprite(img: HTMLImageElement, x: number, y: number, radius: number, size: number): Sprite | null {
  if (typeof document === 'undefined') return null
  const pad = mapPad(3)
  const padX = mapPadX(3)
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const g = canvas.getContext('2d')
  if (!g) return null
  g.beginPath()
  g.arc(size / 2, size / 2, size / 2 - 1, 0, Math.PI * 2)
  g.clip()
  g.drawImage(img, x + padX - radius, y + pad - radius, radius * 2, radius * 2, 0, 0, size, size)
  return { canvas, sky: skyFrom(img, x + padX + radius + 18, y + pad) }
}

function skyFrom(img: HTMLImageElement, sx: number, sy: number): string {
  if (skySrc === img && skyMemo) return skyMemo
  const canvas = document.createElement('canvas')
  canvas.width = 1
  canvas.height = 1
  const g = canvas.getContext('2d', { willReadFrequently: true })
  if (!g) return '#F3E6F4'
  g.drawImage(img, sx, sy, 1, 1, 0, 0, 1, 1)
  const d = g.getImageData(0, 0, 1, 1).data
  skySrc = img
  skyMemo = 'rgb(' + d[0] + ',' + d[1] + ',' + d[2] + ')'
  return skyMemo
}

function drawSprite(ctx: CanvasRenderingContext2D, w: World, cssW: number, cssH: number, x: number, y: number, radius: number, scale: number, sprite: Sprite | null, cover: boolean): void {
  if (!sprite) return
  const s = camScale(w, cssW, cssH)
  const ox = (cssW - w.camW * s) / 2
  const oy = (cssH - w.camH * s) / 2
  const px = ox + (x - w.camX) * s
  const py = oy + (y - w.camY) * s
  if (cover) {
    ctx.beginPath()
    ctx.arc(px, py, radius * s, 0, Math.PI * 2)
    ctx.fillStyle = sprite.sky
    ctx.fill()
  }
  const dst = radius * 2 * scale * s
  ctx.drawImage(sprite.canvas, px - dst / 2, py - dst / 2, dst, dst)
}

function hideSaturn(ctx: CanvasRenderingContext2D, w: World, cssW: number, cssH: number): void {
  const s = camScale(w, cssW, cssH)
  const ox = (cssW - w.camW * s) / 2
  const oy = (cssH - w.camH * s) / 2
  const px = ox + (1000 - w.camX) * s
  const py = oy + (210 - w.camY) * s
  if (px < -80 || py < -80 || px > cssW + 80 || py > cssH + 80) return
  ctx.beginPath()
  ctx.ellipse(px, py, 92 * s, 58 * s, 0, 0, Math.PI * 2)
  ctx.fillStyle = '#FBEADD'
  ctx.fill()
}
