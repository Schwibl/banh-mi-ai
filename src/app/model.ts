import { prefersReduced } from '../engine/motion'
import { loadSave } from '../game/storage'
import { emptyRun, type SaveState, type Screen } from '../game/state'
import { createWorld, type World } from '../game/world'
import { createCam, type CamAnim } from '../game/camera'
import { resetWorld } from '../game/spawn'
import type { EnemyCue } from '../game/oppose'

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
}

export function createModel(): AppModel {
  const now = performance.now()
  const reduced = prefersReduced()
  const save = loadSave(reduced, Date.now())
  if (!save.run) save.run = emptyRun(Date.now())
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
    autoAt: 0
  }
}
