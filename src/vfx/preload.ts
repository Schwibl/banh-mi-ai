import { ASSETS, assetUrl } from './assets'

const staticFrames: Record<string, string> = {}

export function preloadVfx(host: HTMLElement): void {
  for (const a of ASSETS) {
    const im = new Image()
    im.src = assetUrl(a)
    im.alt = ''
    im.addEventListener('load', () => {
      const c = document.createElement('canvas')
      c.width = im.naturalWidth
      c.height = im.naturalHeight
      const ctx = c.getContext('2d')
      if (!ctx) return
      ctx.drawImage(im, 0, 0)
      staticFrames[a] = c.toDataURL('image/png')
    })
    host.append(im)
  }
}

export function vfxSrc(name: string, reduced: boolean): string {
  if (reduced && staticFrames[name]) return staticFrames[name]
  return assetUrl(name)
}
