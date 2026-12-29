import { applyOffline } from '../game/offline'
import { buyPerk } from '../game/prestige'
import { persistSave } from '../game/storage'
import { renderShop } from '../ui/shop'
import { openOffline } from '../ui/offline'
import { jokeLine, openRebootAsk, openWeights, syncPrestigeButtons } from '../ui/prestige'
import { openStats } from '../ui/stats'
import { showMono } from '../ui/notify'
import { persistWorld, startReboot } from './flow'
import type { AppModel } from './model'

export function wirePrestige(model: AppModel): void {
  const close = () => (document.getElementById('dialog') as HTMLDialogElement).close()
  const refreshShop = (bit: number) => {
    if (!buyPerk(model.save, bit)) return
    persistSave(model.save)
    syncPrestigeButtons(model.save)
    if (model.screen === 'play') renderShop(model.save.lang, model.save.run)
    openWeights(model.save, refreshShop)
  }
  document.getElementById('statsBtn')?.addEventListener('click', () => openStats(model.save))
  document.getElementById('weightsBtn')?.addEventListener('click', () => openWeights(model.save, refreshShop))
  const ask = () => openRebootAsk(model.save)
  document.getElementById('rebootBtn')?.addEventListener('click', ask)
  document.getElementById('winReboot')?.addEventListener('click', ask)
  document.getElementById('dialog')?.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest('#rebootConfirm')
    if (!btn) return
    close()
    startReboot(model)
    showMono(model.save.lang, model.save.run.level, 0)
    const note = document.getElementById('monoText')
    if (note) note.textContent = jokeLine(model.save.lang, model.save.meta.reboots)
  })
  if (model.offlineGain > 0) {
    openOffline(model.save.lang, model.offlineGain)
    model.offlineGain = 0
    persistSave(model.save)
  }
  const wake = () => {
    if (document.hidden) {
      persistWorld(model)
      return
    }
    const gain = applyOffline(model.save, Date.now())
    if (gain <= 0) return
    openOffline(model.save.lang, gain)
    persistSave(model.save)
    if (model.screen === 'play') renderShop(model.save.lang, model.save.run)
  }
  document.addEventListener('visibilitychange', wake)
  window.addEventListener('pagehide', () => persistWorld(model))
}
