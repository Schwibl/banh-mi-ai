import { applyGolden } from '../game/actions'
import { forceGolden, stepGolden } from '../game/golden'
import { persistWorld } from './flow'
import { t } from '../i18n'
import { syncGolden } from '../ui/golden'
import { afterAction } from './play'
import { burstParticles } from '../engine/particles'
import { isMobile } from '../engine/motion'
import { spawnPopup } from '../vfx/popups'
import { spawnStickers } from '../vfx/stickers'
import type { PlayFx } from './play-fx'
import type { AppModel } from './model'

const KEYS = ['frenzy', 'lucky', 'storm'] as const

export function tickGolden(model: AppModel, dt: number): void {
  stepGolden(model.save.run, dt)
  syncGolden(model.save.lang, model.save.run, model.save.reduced)
}

export function tapGolden(model: AppModel, fx: PlayFx): void {
  const btn = document.getElementById('goldenBanh')
  const x = btn ? btn.offsetLeft : fx.view.cssW * 0.5
  const y = btn ? btn.offsetTop : fx.view.cssH * 0.4
  const hit = applyGolden(model.save, performance.now())
  if (!hit) return
  const key = KEYS[hit.effect]
  spawnPopup(fx.popups, t(model.save.lang, key), x, y - 24, fx.view.cssW, fx.view.cssH, 0, 0)
  spawnPopup(fx.popups, t(model.save.lang, key + 'Sub'), x, y + 18, fx.view.cssW, fx.view.cssH, 3, 0.05)
  if (!model.save.reduced) burstParticles(fx.particles, x, y, isMobile() ? 18 : 28, isMobile())
  spawnStickers(fx.stickers, model.save.run.level, x, y, fx.view.cssW, fx.view.cssH, true, model.save.reduced)
  syncGolden(model.save.lang, model.save.run, model.save.reduced)
  afterAction(model, hit.result.advanced, hit.result.unlocked)
  persistWorld(model)
}

export function qaForceGolden(model: AppModel, effect: number): void {
  forceGolden(model.save.run, effect)
  syncGolden(model.save.lang, model.save.run, model.save.reduced)
}
