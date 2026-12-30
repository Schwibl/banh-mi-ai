import { armCrit } from '../game/crit'
import { qaForceGolden, tapGolden } from './play-golden'
import { beginAdvance } from './play'
import { replenish } from '../game/replenish'
import { resetWorld } from '../game/spawn'
import { SAVE_KEY } from '../game/save-codec'
import { encodeSaveV8 } from '../game/save-v8'
import { persistSave } from '../game/storage'
import { syncStats } from '../game/stats'
import { clearPopups, spawnPopup } from '../vfx/popups'
import { t } from '../i18n'
import { mapRasterBytes } from '../engine/map-cache'
import { worldToScreen } from '../game/camera'
import { syncMapMech } from '../game/map-mech-seed'
import type { PlayFx } from './play-fx'
import { completeWin } from './flow'
import { grantAchBits } from '../game/achievements'
import { writeBits, saveBits } from '../game/ach-apply'
import type { AppModel } from './model'

export function installQa(model: AppModel, fx: PlayFx): void {
  if (!import.meta.env.DEV) return
  const host = window as Window & {
    __bmQa?: {
      forceGolden: (effect?: number) => void
      clickGolden: () => void
      grant: (n: number) => void
      jump: (level: number) => void
      level: () => number
      cam: () => { x: number; y: number; w: number; h: number; fit: number; map: number; level: number }
      mapBytes: () => number
      popup: (text: string, wrap?: boolean, x?: number, y?: number) => void
      goldenPopup: (effect?: number) => void
      clearPopups: () => void
      readyReboot: (lifetime?: number) => void
      fillStats: () => void
      seedOffline: (awayMs?: number) => void
      forceCrit: () => void
      finale: () => void
      grantAch: (id: string) => void
      mech: () => { kind: number; x: number; y: number; dyson: number }[]
    }
  }
  host.__bmQa = {
    forceGolden: (effect = 0) => qaForceGolden(model, effect),
    clickGolden: () => tapGolden(model, fx),
    grant: (n: number) => {
      model.save.run.total += n
      model.save.run.levelEarned += n
    },
    jump: (level: number) => {
      const from = model.world.level
      model.save.run.level = level
      model.save.run.levelEarned = 0
      if (level === from + 1 && model.screen === 'play') {
        beginAdvance(model)
        return
      }
      resetWorld(model.world, level)
      replenish(model.world, true)
    },
    level: () => model.save.run.level,
      cam: () => ({ x: model.world.camX, y: model.world.camY, w: model.world.camW, h: model.world.camH, fit: model.world.fit, map: model.world.mapId, level: model.world.level, cover: model.cam.cover, outX: model.cam.outX, outY: model.cam.outY, outW: model.cam.outW, outH: model.cam.outH, outFit: model.cam.outFit, u: model.cam.dur ? model.cam.t / model.cam.dur : 1 }),
      mapBytes: () => mapRasterBytes(),
    popup: (text: string, wrap = false, x = fx.view.cssW - 8, y = 40) => {
      spawnPopup(fx.popups, text, x, y, fx.view.cssW, fx.view.cssH, 0, 0, wrap)
    },
    goldenPopup: (effect = 2) => {
      const key = effect === 0 ? 'frenzy' : effect === 1 ? 'lucky' : 'storm'
      spawnPopup(fx.popups, t(model.save.lang, key), fx.view.cssW - 8, 48, fx.view.cssW, fx.view.cssH, 0, 0, true, true)
    },
    clearPopups: () => clearPopups(fx.popups),
    readyReboot: (lifetime = 130e6) => {
      model.save.hasRun = true
      model.save.run.level = Math.max(model.save.run.level, 6)
      model.save.meta.lifetime = lifetime
      model.save.meta.won = 1
      persistSave(model.save)
    },
    fillStats: () => {
      model.save.meta.lifetime = 12400000
      model.save.meta.clicks = 1840
      model.save.meta.playMs = 3723000
      model.save.meta.goldens = 3
      model.save.meta.reboots = 1
      model.save.meta.weights = 4
      model.save.meta.weightsTotal = 10
      model.save.meta.bestRunMs = 664000
      model.save.meta.fastestLevelMs = 21600
      persistSave(model.save)
    },
    forceCrit: () => armCrit(),
    mech: () => {
      syncMapMech(model.mech, model.world.level, model.save.run.autoBps)
      const out = []
      for (let i = 0; i < model.mech.n; i++) {
        const p = worldToScreen(model.world, model.mech.x[i], model.mech.y[i], fx.view.cssW, fx.view.cssH)
        out.push({ kind: model.mech.kind[i], x: p.x, y: p.y, dyson: model.mech.dyson })
      }
      return out
    },
    seedOffline: (awayMs = 60 * 60 * 1000) => {
      model.save.hasRun = true
      model.save.run.upgrades[1] = Math.max(model.save.run.upgrades[1], 8)
      syncStats(model.save.run)
      model.save.meta.lastSeen = Date.now() - awayMs
      try { localStorage.setItem(SAVE_KEY, encodeSaveV8(model.save)) } catch { }
    },
    finale: () => completeWin(model),
    grantAch: (id: string) => {
      writeBits(model.save, grantAchBits(saveBits(model.save), id as never))
      persistSave(model.save)
    }
  }
}
