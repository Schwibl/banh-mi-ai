import { formatInt } from '../game/math'
import { pops, t } from '../i18n'
import { burstParticles, type ParticlePool } from '../engine/particles'
import { isMobile } from '../engine/motion'
import { spawnPopup, type PopupPool } from '../vfx/popups'
import { spawnStickers, type StickerPool } from '../vfx/stickers'
import type { ViewMap } from '../engine/canvas'
import { playBoop } from '../audio/sfx'

export type PlayFx = {
  canvas: HTMLCanvasElement
  view: ViewMap
  particles: ParticlePool
  stickers: StickerPool
  popups: PopupPool
}

export function fireBurst(
  lang: 'en' | 'ru',
  reduced: boolean,
  clicks: number,
  clickPower: number,
  level: number,
  fx: PlayFx,
  x: number,
  y: number,
  chaos: boolean,
  baked: boolean,
  enemy: boolean,
  kind: number,
  crit = false
): void {
  const mobile = isMobile()
  const words = pops(lang)
  if (baked) playBoop()
  if (!reduced) burstParticles(fx.particles, x, y, crit ? (mobile ? 18 : 28) : chaos ? (mobile ? 16 : 28) : baked ? (mobile ? 10 : 16) : 5, mobile)
  if ((baked && clicks % 2 === 0) || chaos) spawnStickers(fx.stickers, level, x, y, fx.view.cssW, fx.view.cssH, chaos, reduced)
  if (chaos) {
    words.slice(0, 6).forEach((word, i) => spawnPopup(fx.popups, word, fx.view.cssW * (0.2 + (i % 3) * 0.3), fx.view.cssH * (0.3 + Math.floor(i / 3) * 0.35), fx.view.cssW, fx.view.cssH, i, i * 0.035))
    return
  }
  const word = crit
    ? t(lang, 'popCrit')
    : baked
      ? (enemy ? t(lang, 'popTaste') : words[clicks % words.length])
      : t(lang, kind === 23 ? 'popBonk' : 'popCrunch')
  spawnPopup(fx.popups, word, x, y - (crit ? 88 : 36), fx.view.cssW, fx.view.cssH, 0, 0, false, false, crit)
  spawnPopup(fx.popups, '+' + formatInt(Math.floor(clickPower), lang) + (lang === 'ru' ? ' Бан Ми' : ' Banh Mi'), x, y + (crit ? 28 : -8), fx.view.cssW, fx.view.cssH, 2, 0.04)
}
