import { spriteSvg, viewOf, type SpriteOpts } from './catalog'

const cache = new Map<string, HTMLImageElement>()
const pending = new Map<string, Promise<HTMLImageElement>>()

function keyOf(kind: string, o: SpriteOpts): string {
  return kind + '|' + (o.color ?? '') + '|' + (o.dark ?? '') + '|' + (o.happy ? 1 : 0) + '|' + (o.carrots ? 1 : 0) + '|' + (o.ring ? 1 : 0) + '|' + (o.rot ?? 0) + '|' + (o.toast ?? 0)
}

export function getSprite(kind: string, o: SpriteOpts = {}): HTMLImageElement | null {
  return cache.get(keyOf(kind, o)) ?? null
}

export function loadSprite(kind: string, o: SpriteOpts = {}): Promise<HTMLImageElement> {
  const key = keyOf(kind, o)
  const hit = cache.get(key)
  if (hit) return Promise.resolve(hit)
  const wait = pending.get(key)
  if (wait) return wait
  const job = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    const svg = spriteSvg(kind, o)
    const blob = new Blob([svg], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    img.onload = () => {
      URL.revokeObjectURL(url)
      cache.set(key, img)
      pending.delete(key)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      pending.delete(key)
      reject(new Error(kind))
    }
    img.src = url
  })
  pending.set(key, job)
  return job
}

export function spriteSize(kind: string): { w: number; h: number } {
  const parts = viewOf(kind).split(' ').map(Number)
  return { w: parts[2], h: parts[3] }
}

export async function preloadKinds(kinds: string[]): Promise<void> {
  await Promise.all(kinds.map((k) => loadSprite(k, { happy: true })))
}
