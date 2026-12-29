import { emptyRun, emptySave, type SaveState, type ScoreRow } from './state'
import { syncStats } from './stats'
import { UPGRADES } from './upgrades'
import { clampLevel } from './levels'

const CLICK_MAP = [0, 0, 0, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 5, 5, 5]
const AUTO_MAP = [0, 0, 0, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 5, 5, 5]

export function migrateV2(old: {
  lang: 'en' | 'ru'
  reduced: boolean
  name: string
  achievements: number
  hasRun: boolean
  scores: ScoreRow[]
  level: number
  total: number
  clickPower: number
  autoBps: number
  clicks: number
  elapsedMs: number
  peakBps: number
  peakDest: number
  upgrades: Uint8Array
}, now: number): SaveState {
  const save = emptySave(old.reduced)
  save.lang = old.lang
  save.reduced = old.reduced
  save.name = old.name
  save.achievements = old.achievements
  save.scores = old.scores.slice(0, 10)
  save.migrated = true
  if (!old.hasRun) return save
  save.hasRun = true
  const run = emptyRun(now)
  run.level = clampLevel(Math.ceil(Math.max(1, old.level) / 2))
  run.total = old.total
  run.clickPower = Math.max(1, old.clickPower)
  run.autoBps = Math.max(0, old.autoBps)
  run.clicks = old.clicks
  run.elapsedMs = old.elapsedMs
  run.peakBps = old.peakBps
  run.peakDest = Math.min(1, old.peakDest)
  run.upgrades = foldUpgrades(old.upgrades)
  syncStats(run)
  save.run = run
  return save
}

function foldUpgrades(old: Uint8Array): Uint8Array {
  const next = new Uint8Array(UPGRADES.length)
  const clickIdx = [0, 2, 4, 7, 9, 11]
  const autoIdx = [1, 3, 5, 6, 8, 10]
  for (let i = 0; i < 20; i++) {
    const c = old[i * 2] ?? 0
    const a = old[i * 2 + 1] ?? 0
    next[clickIdx[CLICK_MAP[i]]] = Math.min(255, next[clickIdx[CLICK_MAP[i]]] + c)
    next[autoIdx[AUTO_MAP[i]]] = Math.min(255, next[autoIdx[AUTO_MAP[i]]] + a)
  }
  return next
}
