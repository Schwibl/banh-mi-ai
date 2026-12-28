import { emptyRun } from '../game/state'
import { persistSave } from '../game/storage'
import { finishWin } from '../game/actions'
import { t } from '../i18n'
import { LEVEL_KEYS } from '../game/levels'
import { hintFor, levelTitle } from '../i18n'
import { syncCover } from '../ui/cover'
import { syncHeader } from '../ui/header'
import { syncPlayChrome } from '../ui/play'
import { renderShop } from '../ui/shop'
import { renderWin } from '../ui/win'
import type { AppModel } from './model'

export function showScreen(model: AppModel, screen: AppModel['screen']): void {
  model.screen = screen
  for (const id of ['title', 'menu', 'name', 'play', 'win']) {
    const node = document.getElementById(id)
    if (node) node.hidden = id !== screen
  }
  syncChrome(model)
}

export function syncChrome(model: AppModel): void {
  const lang = model.save.lang
  document.documentElement.lang = lang
  document.title = t(lang, 'brand')
  document.body.classList.toggle('reduced', model.save.reduced)
  const key = LEVEL_KEYS[model.save.run.level - 1]
  syncHeader(lang, model.save.reduced, model.save.run.level, levelTitle(lang, key), model.screen === 'play', model.screen === 'play' || model.screen === 'win')
  syncCover(lang, model.save.hasRun)
  syncPlayChrome(lang)
  if (model.screen === 'play') renderShop(lang, model.save.run)
  const scene = document.getElementById('scene')
  if (scene) {
    const biome = model.save.run.level <= 1 ? '#E8F8F0' : model.save.run.level <= 12 ? '#DDF2D5' : '#EDE3FA'
    scene.style.background = biome
  }
  if (model.screen === 'win') renderWin(lang, model.save.name, model.save.scores)
  const hint = hintFor(lang, key)
  const canvas = document.getElementById('world')
  if (canvas) canvas.setAttribute('aria-label', hint + ' ' + t(lang, 'sceneLabel'))
}

export function startNewRun(model: AppModel, name: string): void {
  model.save.name = name
  model.save.run = emptyRun(Date.now())
  model.save.hasRun = true
  model.chaosCount = 0
  model.lastMonoLevel = 0
  persistSave(model.save)
  showScreen(model, 'play')
}

export function continueRun(model: AppModel): void {
  if (!model.save.hasRun) return
  showScreen(model, 'play')
}

export function completeWin(model: AppModel): void {
  finishWin(model.save, Date.now())
  persistSave(model.save)
  showScreen(model, 'win')
}
