import { prefersReduced } from '../engine/motion'
import { applyOffline, offlineAwayMs } from '../game/offline'
import { loadSave, persistSave } from '../game/storage'
import { emptyRun, type SaveState, type Screen } from '../game/state'
import { createWorld, type World } from '../game/world'
import { createCam, type CamAnim } from '../game/camera'
import { resetWorld } from '../game/spawn'
import { createMapMech, type MapMech } from '../game/map-mech'
import type { EnemyCue } from '../game/oppose'
import { noteReturn } from '../game/ach-store'
import { applyAchievements } from '../game/ach-apply'

export type AppModel = {
  save: SaveState
  screen: Screen
  chaosCount: number
  lastNow: number
  lastMonoLevel: number
  lastMonoBand: number
  hudAt: number
  saveAt: number
  world: World
  cam: CamAnim
  cues: EnemyCue[]
  dustT: number
  dustX: number
  dustY: number
  autoAt: number
  mech: MapMech
  levelPlayMs: number
  offlineGain: number
  offlineAway: number
  saveWait: boolean
  ending: boolean
  pendingAch: string[]
}

export function createModel(): AppModel {
  const now = performance.now()
  const reduced = prefersReduced()
  const wall = Date.now()
  const loaded = loadSave(reduced, wall)
  const save = loaded.save
  if (!save.run) save.run = emptyRun(wall)
  const away = offlineAwayMs(save, wall)
  const offlineGain = applyOffline(save, wall)
  if (offlineGain >= 1) {
    noteReturn()
    applyAchievements(save, wall)
  }
  const pendingAch = applyAchievements(save, wall)
  if (loaded.found) persistSave(save)
  const world = createWorld(window.innerWidth < 600, save.reduced)
  world.deadIds.set(save.run.deadIds)
  resetWorld(world, save.run.level, true)
  return {
    save,
    screen: 'title',
    chaosCount: 0,
    lastNow: now,
    lastMonoLevel: 0,
    lastMonoBand: -1,
    hudAt: 0,
    saveAt: 0,
    world,
    cam: createCam(),
    cues: [],
    dustT: 1,
    dustX: 0,
    dustY: 0,
    autoAt: 0,
    mech: createMapMech(),
    levelPlayMs: save.meta.levelPlayMs,
    offlineGain,
    offlineAway: offlineGain >= 1 ? away : 0,
    saveWait: false,
    ending: false,
    pendingAch
  }
}
