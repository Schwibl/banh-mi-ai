import { LEVEL_COUNT } from './levels'
import type { SaveState } from './state'
import { UPGRADES } from './upgrades'

function finiteNonNeg(n: number): boolean {
  return Number.isFinite(n) && n >= 0
}

export function validSave(save: SaveState): boolean {
  if (save.lang !== 'en' && save.lang !== 'ru') return false
  if (save.name.length > 24) return false
  if (!Number.isInteger(save.achievements) || save.achievements < 0) return false
  if (save.scores.length > 10) return false
  for (const row of save.scores) {
    if (!row.name || row.name.length > 24) return false
    if (!finiteNonNeg(row.clearMs) || !finiteNonNeg(row.peakBps) || !finiteNonNeg(row.clicks) || !finiteNonNeg(row.total)) return false
    if (!Number.isInteger(row.date) || row.date < 0 || row.date > 4000000000) return false
  }
  if (!save.hasRun) return true
  const run = save.run
  if (!Number.isInteger(run.level) || run.level < 1 || run.level > LEVEL_COUNT) return false
  if (!finiteNonNeg(run.total) || !finiteNonNeg(run.clickPower) || !finiteNonNeg(run.autoBps)) return false
  if (!finiteNonNeg(run.clicks) || !finiteNonNeg(run.elapsedMs) || !finiteNonNeg(run.peakBps)) return false
  if (!finiteNonNeg(run.levelEarned) || !finiteNonNeg(run.bakes) || !finiteNonNeg(run.levelBakes)) return false
  if (!Number.isFinite(run.peakDest) || run.peakDest < 0 || run.peakDest > 1) return false
  if (run.upgrades.length !== UPGRADES.length) return false
  for (let i = 0; i < run.upgrades.length; i++) {
    if (run.upgrades[i] > 255) return false
  }
  return true
}
