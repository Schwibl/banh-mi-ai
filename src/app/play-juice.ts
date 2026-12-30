import { burstParticles } from '../engine/particles'
import { isMobile } from '../engine/motion'
import { spawnStickers } from '../vfx/stickers'
import type { PlayFx } from './play-fx'

let juiceFx: PlayFx | null = null

export function bindJuice(fx: PlayFx): void {
  juiceFx = fx
}

export function pulseJuice(reduced: boolean, kind: string): void {
  window.dispatchEvent(new CustomEvent('bm-juice', { detail: kind }))
  if (reduced) return
  const scene = document.getElementById('scene')
  if (scene) {
    scene.classList.remove('scene--juice')
    void scene.offsetWidth
    scene.classList.add('scene--juice')
    window.setTimeout(() => scene.classList.remove('scene--juice'), 180)
  }
  if (!juiceFx) return
  const x = juiceFx.view.cssW * 0.5
  const y = juiceFx.view.cssH * 0.38
  burstParticles(juiceFx.particles, x, y, isMobile() ? 14 : 22, isMobile())
  spawnStickers(juiceFx.stickers, 1, x, y, juiceFx.view.cssW, juiceFx.view.cssH, true, false)
}
