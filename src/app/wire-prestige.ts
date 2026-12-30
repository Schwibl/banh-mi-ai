import { applyOffline, offlineAwayMs, offlineDialogCapMs } from '../game/offline'
import { buyPerk } from '../game/prestige'
import { persistSave } from '../game/storage'
import { renderShop } from '../ui/shop'
import { queueOffline } from '../ui/dialog'
import { openOffline } from '../ui/offline'
import { jokeLine, openRebootAsk, openWeights, syncPrestigeButtons } from '../ui/prestige'
import { openStats } from '../ui/stats'
import { clearNotes, showMono, showToast } from '../ui/notify'
import { persistWorld, startReboot } from './flow'
import { noteReturn } from '../game/ach-store'
import { applyAchievements } from '../game/ach-apply'
import type { AppModel } from './model'

export function wirePrestige(model: AppModel): void {
  const close = () => (document.getElementById('dialog') as HTMLDialogElement).close()
  const refreshShop = (bit: number) => {
    if (!buyPerk(model.save, bit)) return
    persistSave(model.save)
    syncPrestigeButtons(model.save)
    if (model.screen === 'play') renderShop(model.save.lang, model.save.run)
    openWeights(model.save, refreshShop)
    const btn = document.querySelector('[data-perk="' + bit + '"]') as HTMLButtonElement | null
    const next = document.querySelector('#weightsShop button:not(:disabled)') as HTMLButtonElement | null
    if (btn && !btn.disabled) btn.focus()
    else if (next) next.focus()
    else document.getElementById('closeDialog')?.focus()
  }
  const showAway = (gain: number, away: number) => {
    queueOffline(() => openOffline(model.save.lang, gain, away, offlineDialogCapMs(model.save)))
  }
  document.getElementById('statsBtn')?.addEventListener('click', () => openStats(model.save))
  document.getElementById('weightsBtn')?.addEventListener('click', () => openWeights(model.save, refreshShop))
  document.getElementById('rebootBtn')?.addEventListener('click', () => openRebootAsk(model.save, 'rebootBtn'))
  document.getElementById('winReboot')?.addEventListener('click', () => openRebootAsk(model.save, 'winReboot'))
  document.getElementById('dialog')?.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest('#rebootConfirm')
    if (!btn) return
    close()
    startReboot(model)
    clearNotes()
    showMono(model.save.lang, model.save.run.level, 0)
    const note = document.getElementById('monoText')
    if (note) note.textContent = jokeLine(model.save.lang, model.save.meta.reboots)
  })
  if (model.offlineGain >= 1) {
    showAway(model.offlineGain, model.offlineAway)
    model.offlineGain = 0
    persistSave(model.save)
  } else if (model.offlineGain > 0) {
    model.offlineGain = 0
    persistSave(model.save)
  }
  const wake = () => {
    if (document.hidden) {
      persistWorld(model)
      return
    }
    const now = Date.now()
    const seen = model.save.meta.lastSeen
    const away = offlineAwayMs(model.save, now)
    const gain = applyOffline(model.save, now)
    if (gain < 1) {
      if (gain > 0 || model.save.meta.lastSeen !== seen) persistSave(model.save)
      return
    }
    showAway(gain, away)
    noteReturn()
    for (const id of applyAchievements(model.save, now)) showToast(model.save.lang, id)
    persistSave(model.save)
    if (model.screen === 'play') renderShop(model.save.lang, model.save.run)
  }
  document.addEventListener('visibilitychange', wake)
  window.addEventListener('pagehide', () => persistWorld(model))
}
