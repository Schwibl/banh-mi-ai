import { getSprite, loadSprite, spriteSize } from '../art/raster'
import { liveKind, sceneOf } from '../scenes/catalog'
import { paintBg } from '../scenes/paint'
import { sceneScale, squashScale } from './motion'

export type SquashState = {
  index: number
  t: number
}

export function ensureSceneSprites(level: number): void {
  const scene = sceneOf(level)
  for (const it of scene.items) {
    void loadSprite(it.kind, { ...it.opts, rot: it.r })
    void loadSprite(it.dead, { happy: true, rot: it.r, color: it.opts.color })
  }
}

export function drawScene(
  ctx: CanvasRenderingContext2D,
  level: number,
  destruction: number,
  worldW: number,
  worldH: number,
  squash: SquashState,
  reduced: boolean,
  zoom: number
): void {
  const scene = sceneOf(level)
  ctx.save()
  if (!reduced && zoom < 1) {
    ctx.translate(worldW / 2, worldH / 2)
    ctx.scale(1.12 - 0.12 * zoom, 1.12 - 0.12 * zoom)
    ctx.translate(-worldW / 2, -worldH / 2)
    ctx.globalAlpha = 0.4 + 0.6 * zoom
  }
  paintBg(ctx, scene.bg, worldW, worldH, destruction)
  const { sx, sy, us } = sceneScale(worldW, worldH)
  for (let i = 0; i < scene.items.length; i++) {
    const it = scene.items[i]
    const kind = liveKind(it, destruction)
    const opts = kind === it.kind ? { ...it.opts, rot: it.r } : { happy: true, rot: it.r, color: it.opts.color }
    const img = getSprite(kind, opts)
    if (!img) {
      void loadSprite(kind, opts)
      continue
    }
    const size = spriteSize(kind)
    let scx = 1
    let scy = 1
    if (!reduced && squash.index === i && squash.t < 1) {
      const s = squashScale(squash.t)
      scx = s.x
      scy = s.y
    }
    ctx.save()
    ctx.translate(it.x * sx, it.y * sy)
    ctx.rotate(it.r * Math.PI / 180)
    ctx.scale(it.s * us * scx, it.s * us * scy)
    ctx.drawImage(img, -size.w / 2, -size.h / 2, size.w, size.h)
    ctx.restore()
  }
  ctx.restore()
}
