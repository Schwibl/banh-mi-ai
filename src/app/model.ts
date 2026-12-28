import { prefersReduced } from '../engine/motion'
import { loadSave } from '../game/storage'
import { emptyRun, type SaveState, type Screen } from '../game/state'

export type AppModel = {
  save: SaveState
  screen: Screen
  chaosCount: number
  lastNow: number
  zoom: number
  squashIndex: number
  squashT: number
  monoSlot: number
  lastMonoLevel: number
  lastMonoBand: number
  hudAt: number
  saveAt: number
}

export function createModel(): AppModel {
  const now = performance.now()
  const reduced = prefersReduced()
  const save = loadSave(reduced, Date.now())
  if (!save.run) save.run = emptyRun(Date.now())
  return {
    save,
    screen: 'title',
    chaosCount: 0,
    lastNow: now,
    zoom: 1,
    squashIndex: -1,
    squashT: 1,
    monoSlot: 0,
    lastMonoLevel: 0,
    lastMonoBand: -1,
    hudAt: 0,
    saveAt: 0
  }
}
