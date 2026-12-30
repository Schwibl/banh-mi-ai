import { buyRecipe, buyUpgrade, setBuyMode } from '../game/buy'
import { persistWorld } from './flow'
import { t } from '../i18n'
import { renderShop } from '../ui/shop'
import { showToast } from '../ui/notify'
import { spawnPopup } from '../vfx/popups'
import { pulseJuice } from './play-juice'
import type { PlayFx } from './play-fx'
import { playChime } from '../audio/sfx'
import type { AppModel } from './model'

export function purchase(model: AppModel, index: number, fx: PlayFx): void {
  const report = buyUpgrade(model.save, index, performance.now())
  if (!report) return
  playChime()
  for (const id of report.unlocked) showToast(model.save.lang, id)
  if (report.milestone) {
    spawnPopup(fx.popups, t(model.save.lang, 'mileHit'), fx.view.cssW * 0.5, fx.view.cssH * 0.28, fx.view.cssW, fx.view.cssH, 1, 0)
    if (report.milestone === 10 || report.milestone === 25 || report.milestone === 50) pulseJuice(model.save.reduced, 'mile')
  }
  renderShop(model.save.lang, model.save.run)
  persistWorld(model)
}

export function purchaseRecipe(model: AppModel, index: number, fx: PlayFx): void {
  const unlocked = buyRecipe(model.save, index, performance.now())
  if (!unlocked) return
  playChime()
  for (const id of unlocked) showToast(model.save.lang, id)
  spawnPopup(fx.popups, t(model.save.lang, 'rec' + (index + 1)), fx.view.cssW * 0.5, fx.view.cssH * 0.32, fx.view.cssW, fx.view.cssH, 2, 0)
  renderShop(model.save.lang, model.save.run)
  persistWorld(model)
}

export function changeBuyMode(model: AppModel, mode: number): void {
  setBuyMode(model.save, mode)
  renderShop(model.save.lang, model.save.run)
  persistWorld(model)
}
