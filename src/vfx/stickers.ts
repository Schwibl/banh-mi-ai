import { FRAMED, poolFor, ASSETS } from './assets'
import { vfxSrc } from './preload'

const MAX = 16

export type StickerPool = {
  nodes: HTMLImageElement[]
  life: Float32Array
  max: Float32Array
  x: Float32Array
  y: Float32Array
  sx: Float32Array
  sy: Float32Array
  rot: Float32Array
  delay: Float32Array
  cursor: number
}

export function createStickers(layer: HTMLElement): StickerPool {
  const nodes: HTMLImageElement[] = []
  for (let i = 0; i < MAX; i++) {
    const im = document.createElement('img')
    im.className = 'meme'
    im.alt = ''
    im.draggable = false
    im.hidden = true
    layer.append(im)
    nodes.push(im)
  }
  return {
    nodes,
    life: new Float32Array(MAX),
    max: new Float32Array(MAX),
    x: new Float32Array(MAX),
    y: new Float32Array(MAX),
    sx: new Float32Array(MAX),
    sy: new Float32Array(MAX),
    rot: new Float32Array(MAX),
    delay: new Float32Array(MAX),
    cursor: 0
  }
}

function pick(level: number, chaos: boolean, count: number): string[] {
  const src = chaos ? ASSETS.filter((a) => a.endsWith('.gif')) : poolFor(level)
  const copy = src.slice()
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = copy[i]
    copy[i] = copy[j]
    copy[j] = tmp
  }
  const out = copy.slice(0, count)
  if (!chaos && out.length) out[out.length - 1] = ASSETS[Math.floor(Math.random() * ASSETS.length)]
  return out
}

export function spawnStickers(pool: StickerPool, level: number, x: number, y: number, w: number, h: number, chaos: boolean, reduced: boolean): void {
  const mobile = w < 700
  const count = chaos ? 10 : 3 + Math.floor(Math.random() * 3)
  const chosen = pick(level, chaos, count)
  for (let i = 0; i < chosen.length; i++) {
    const slot = pool.cursor
    pool.cursor = (pool.cursor + 1) % MAX
    const name = chosen[i]
    const im = pool.nodes[slot]
    const size = (chaos ? (mobile ? 62 : 104) : (mobile ? 58 : 94)) + Math.round(Math.random() * (mobile ? 12 : 24))
    im.hidden = false
    im.src = vfxSrc(name, reduced)
    im.classList.toggle('framed', FRAMED.has(name))
    im.style.setProperty('--size', size + 'px')
    let tx = x
    let ty = y
    if (chaos) {
      tx = w * (0.12 + (i % 5) * 0.18)
      ty = h * (i < 5 ? 0.16 : 0.54)
    } else {
      const angle = -Math.PI / 2 + i * Math.PI * 2 / count
      tx = x + Math.cos(angle) * (mobile ? 90 : 160)
      ty = y + Math.sin(angle) * (mobile ? 70 : 120)
    }
    tx = Math.max(size / 2 + 6, Math.min(w - size / 2 - 6, tx))
    ty = Math.max(size / 2 + 6, Math.min(h - size / 2 - 6, ty))
    pool.x[slot] = tx
    pool.y[slot] = ty
    pool.sx[slot] = x
    pool.sy[slot] = y
    pool.rot[slot] = (i % 2 ? 1 : -1) * (12 + i * 3)
    pool.life[slot] = 0
    pool.max[slot] = 1.5
    pool.delay[slot] = (chaos ? i * 0.035 : i * 0.02)
  }
}

export function stepStickers(pool: StickerPool, dt: number, reduced: boolean): void {
  for (let i = 0; i < MAX; i++) {
    const im = pool.nodes[i]
    if (im.hidden) continue
    if (pool.delay[i] > 0) {
      pool.delay[i] -= dt
      im.style.opacity = '0'
      continue
    }
    pool.life[i] += dt
    const t = pool.life[i] / pool.max[i]
    if (t >= 1) {
      im.hidden = true
      continue
    }
    im.style.left = pool.x[i] + 'px'
    im.style.top = pool.y[i] + 'px'
    if (reduced) {
      im.style.opacity = t < 0.12 ? String(t / 0.12) : t > 0.8 ? String((1 - t) / 0.2) : '1'
      im.style.transform = 'none'
    } else {
      const fly = t < 0.16 ? t / 0.16 : 1
      const ox = (pool.sx[i] - pool.x[i]) * (1 - fly)
      const oy = (pool.sy[i] - pool.y[i]) * (1 - fly)
      const scale = t < 0.16 ? 0.1 + 1.08 * fly : t > 0.78 ? 1 - 0.35 * ((t - 0.78) / 0.22) : 1
      im.style.opacity = t > 0.85 ? String((1 - t) / 0.15) : '1'
      im.style.transform = 'translate(' + ox + 'px,' + oy + 'px) scale(' + scale + ') rotate(' + pool.rot[i] * (1 - t) + 'deg)'
    }
  }
}

export function clearStickers(pool: StickerPool): void {
  for (let i = 0; i < MAX; i++) pool.nodes[i].hidden = true
}
