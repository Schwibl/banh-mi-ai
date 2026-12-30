import { scheduleGolden } from '../game/golden'
import { emptyRun } from '../game/state'
import { currentSaveReadable, persistSave } from '../game/storage'
import { releaseSave, saveIsHeld, saveWasCopied } from '../game/save-extra'
import { applyRunPrestige, pendingWeights, rebootRun } from '../game/prestige'
import { LEVEL_KEYS } from '../game/levels'
import { hintFor, levelTitle } from '../i18n'
import { syncCover } from '../ui/cover'
import { syncIntro } from '../ui/intro'
import { syncHeader } from '../ui/header'
import { syncPlayChrome } from '../ui/play'
import { renderShop } from '../ui/shop'
import { renderWin } from '../ui/win'
import { syncPrestigeButtons } from '../ui/prestige'
import { resetWorld } from '../game/spawn'
import { replenish } from '../game/replenish'
import { clearNotes, showLog, showToast } from '../ui/notify'
import { syncSoundButtons } from '../ui/sound'
import { startFinale, stopFinale } from '../ui/finale'
import { applyAchievements } from '../game/ach-apply'
import { finishWin } from '../game/actions'
import { syncMusic } from '../audio/music'
import { mapOf } from '../game/maps'
import type { AppModel } from './model'

export function showScreen(model: AppModel, screen: AppModel['screen']): void {
  model.screen = screen
  for (const id of ['title', 'menu', 'name', 'intro', 'play', 'win']) {
    const node = document.getElementById(id)
    if (node) node.hidden = id !== screen
  }
  syncChrome(model)
}

export function syncChrome(model: AppModel): void {
  const lang = model.save.lang
  document.documentElement.lang = lang
  document.title = tBrand(lang)
  document.body.classList.toggle('reduced', model.save.reduced)
  const key = LEVEL_KEYS[model.save.run.level - 1]
  syncHeader(lang, model.save.reduced, model.save.run.level, levelTitle(lang, key), model.screen === 'play', model.screen === 'play' || model.screen === 'win')
  syncCover(lang, model.save.hasRun, saveIsHeld() && !model.saveWait, saveWasCopied())
  syncIntro(lang)
  syncPlayChrome(lang)
  if (model.screen === 'play') renderShop(lang, model.save.run)
  if (model.screen === 'win') renderWin(lang, model.save.name, model.save.scores)
  syncPrestigeButtons(model.save)
  syncSoundButtons(lang)
  const hidden = typeof document !== 'undefined' && document.hidden
  syncMusic(model.screen === 'play' && !model.ending && !hidden, mapOf(model.save.run.level))
  if (model.screen === 'play' && model.pendingAch.length) {
    for (const id of model.pendingAch) showToast(lang, id)
    model.pendingAch = []
  }
  const hint = hintFor(lang, key)
  const canvas = document.getElementById('world')
  if (canvas) canvas.setAttribute('aria-label', hint)
}

function tBrand(lang: AppModel['save']['lang']): string {
  return lang === 'ru' ? 'Бан Ми ИИ' : 'Banh Mi AI'
}

export function startNewRun(model: AppModel, name: string): void {
  if (saveIsHeld() && currentSaveReadable(model.save.reduced, Date.now())) {
    location.reload()
    return
  }
  model.save.name = name
  if (model.save.meta.won && pendingWeights(model.save) >= 1) rebootRun(model.save, Date.now())
  else {
    model.save.run = emptyRun(Date.now())
    applyRunPrestige(model.save, model.save.meta.keptRecipes)
    scheduleGolden(model.save.run)
    model.save.hasRun = true
  }
  model.chaosCount = 0
  model.lastMonoLevel = 0
  model.levelPlayMs = 0
  model.save.meta.levelPlayMs = 0
  model.world.deadIds.fill(0)
  resetWorld(model.world, model.save.run.level)
  replenish(model.world, true)
  releaseSave()
  persistSave(model.save, true)
  showScreen(model, model.save.meta.reboots > 0 ? 'play' : 'intro')
  if (model.screen === 'play') showLog(model.save.lang, model.save.run.level)
}

export function startReboot(model: AppModel): number {
  const gained = rebootRun(model.save, Date.now())
  model.chaosCount = 0
  model.lastMonoLevel = model.save.run.level
  model.lastMonoBand = 0
  model.levelPlayMs = 0
  model.save.meta.levelPlayMs = 0
  model.world.deadIds.fill(0)
  clearNotes()
  resetWorld(model.world, model.save.run.level)
  replenish(model.world, true)
  persistWorld(model)
  showScreen(model, 'play')
  renderShop(model.save.lang, model.save.run)
  showLog(model.save.lang, model.save.run.level)
  applyAchievements(model.save, Date.now())
  return gained
}

export function continueRun(model: AppModel): void {
  if (!model.save.hasRun) return
  model.world.deadIds.set(model.save.run.deadIds)
  resetWorld(model.world, model.save.run.level, true)
  replenish(model.world, true)
  showScreen(model, 'play')
  showLog(model.save.lang, model.save.run.level)
}

export function persistWorld(model: AppModel): void {
  model.save.run.deadIds.set(model.world.deadIds)
  persistSave(model.save)
}

export function completeWin(model: AppModel): void {
  if (model.ending) return
  model.ending = true
  finishWin(model.save, Date.now())
  persistWorld(model)
  startFinale(model.save.lang, () => {
    model.ending = false
    stopFinale()
    showScreen(model, 'win')
  })
}
