import { persistSave } from '../game/storage'
import { targetOf } from '../game/levels'
import { ensureSceneSprites } from '../engine/draw'
import { showScreen, completeWin } from './flow'
import type { AppModel } from './model'
import { speak } from './play'

export function installQa(model: AppModel): void {
  if (!new URLSearchParams(location.search).has('qa')) return
  const api = {
    model,
    jump(level: number) {
      model.save.hasRun = true
      model.save.run.level = Math.max(1, Math.min(20, level))
      model.save.run.autoBps = Math.max(model.save.run.autoBps, targetOf(model.save.run.level) * 0.55)
      model.save.run.total = Math.max(model.save.run.total, 5000)
      persistSave(model.save)
      ensureSceneSprites(model.save.run.level)
      showScreen(model, 'play')
      speak(model, 0)
    },
    win() {
      model.save.hasRun = true
      model.save.run.level = 20
      model.save.run.peakBps = 50000
      model.save.run.clicks = Math.max(model.save.run.clicks, 12)
      completeWin(model)
    }
  }
  ;(window as unknown as { __bm: typeof api }).__bm = api
}
