import { describe, expect, it } from 'vitest'
import { applyOffline, offlineGain } from '../src/game/offline'
import { applyRunPrestige, canReboot, pendingWeights, PERK_HEADSTART, PERK_RECIPES, rebootRun, snapshotPrestige, WEIGHT_KNEE, WEIGHT_STEP, WEIGHT_STEP_LATE, weightMult } from '../src/game/prestige'
import { quotaOf } from '../src/game/levels'
import { decodeSaveV8, encodeSaveV8 } from '../src/game/save-v8'
import { encodeSave } from '../src/game/save-codec'
import { emptySave } from '../src/game/state'
import { syncStats } from '../src/game/stats'
import { buyRecipe } from '../src/game/buy'
import { RECIPE_KEEP, recipeCost } from '../src/game/recipes'
import { loadSave } from '../src/game/storage'
import { finishWin } from '../src/game/actions'

describe('prestige audit fixes', () => {
  it('keeps a late recipe idle until its unlock level', () => {
    const save = emptySave(true)
    save.hasRun = true
    save.run.recipes = (1 << 0) | (1 << 25)
    save.run.level = 1
    save.run.upgrades[1] = 4
    syncStats(save.run)
    const early = save.run.autoBps
    save.run.level = 10
    syncStats(save.run)
    expect(save.run.autoBps).toBeGreaterThan(early)
  })

  it('charges the kept recipe discount after a reboot', () => {
    const save = emptySave(true)
    save.hasRun = true
    save.meta.perks = PERK_RECIPES
    save.meta.lifetime = 100e6
    save.run.recipes = 1
    rebootRun(save, 1)
    expect(save.run.recipes).toBe(0)
    expect(save.run.keptRecipes).toBe(1)
    const kept = Math.ceil(90 * RECIPE_KEEP)
    expect(recipeCost(save.run, 0)).toBe(kept)
    save.run.total = kept
    expect(buyRecipe(save, 0, 2)).not.toBeNull()
    expect(save.run.recipes).toBe(1)
  })

  it('caps offline pay at 5 percent of the level quota and leaves lifetime alone', () => {
    const save = emptySave(true)
    save.hasRun = true
    save.run.level = 8
    save.run.autoBps = 500000
    save.meta.lastSeen = 1000
    save.meta.lifetime = 20e6
    const raw = 500000 * 0.5 * 3600
    expect(raw).toBeGreaterThan(quotaOf(8))
    expect(offlineGain(save, 1000 + 3600000)).toBe(quotaOf(8) * 0.05 * 0.5)
    expect(applyOffline(save, 1000 + 3600000)).toBe(quotaOf(8) * 0.05 * 0.5)
    expect(save.meta.lifetime).toBe(20e6)
  })

  it('does not pay offline income twice after the clock moves back', () => {
    const save = emptySave(true)
    save.hasRun = true
    save.run.autoBps = 20
    save.meta.lastSeen = 10_000_000
    expect(applyOffline(save, 9_000_000)).toBe(0)
    expect(save.meta.lastSeen).toBe(9_000_000)
    const first = applyOffline(save, 9_000_000 + 3600000)
    expect(first).toBeGreaterThan(0)
    expect(applyOffline(save, 9_000_000 + 3600000)).toBe(0)
  })

  it('tapers the weight bonus after 10 weights', () => {
    expect(weightMult(WEIGHT_KNEE)).toBeCloseTo(1 + WEIGHT_STEP * WEIGHT_KNEE)
    expect(weightMult(15)).toBeCloseTo(1 + WEIGHT_STEP * WEIGHT_KNEE + WEIGHT_STEP_LATE * 5)
    expect(weightMult(25)).toBeCloseTo(1 + WEIGHT_STEP * WEIGHT_KNEE + WEIGHT_STEP_LATE * 15)
    expect(weightMult(25)).toBeLessThan(1 + WEIGHT_STEP * 25)
  })

  it('starts the headstart perk with level 1 cash', () => {
    const save = emptySave(true)
    save.meta.perks = PERK_HEADSTART
    applyRunPrestige(save, 0)
    expect(save.run.level).toBe(2)
    expect(save.run.total).toBe(quotaOf(1))
  })

  it('stores kept recipes and pending weights across a win', () => {
    const save = emptySave(true)
    save.hasRun = true
    save.meta.perks = PERK_RECIPES
    save.meta.lifetime = 100e6
    save.run.recipes = 7
    save.run.level = 10
    finishWin(save, 50)
    expect(save.meta.keptRecipes).toBe(7)
    expect(save.meta.pendingWeights).toBe(pendingWeights(save))
    expect(save.meta.pendingWeights).toBeGreaterThan(0)
    const loaded = decodeSaveV8(encodeSaveV8(save), false, 80)
    expect(loaded?.meta.keptRecipes).toBe(7)
    expect(loaded?.meta.pendingWeights).toBe(save.meta.pendingWeights)
    rebootRun(save, 90)
    expect(save.run.recipes).toBe(0)
    expect(save.run.keptRecipes).toBe(7)
  })

  it('seeds migrated lifetime from completed quotas and unlocks a past win', () => {
    const save = emptySave(true)
    save.hasRun = true
    save.run.level = 4
    save.run.levelEarned = 1000
    save.run.total = 50
    save.scores = [{ name: 'Chef', clearMs: 1000, peakBps: 10, clicks: 3, date: 1, total: 9 }]
    const loaded = decodeSaveV8(encodeSave(save), false, 70)
    const quota = quotaOf(1) + quotaOf(2) + quotaOf(3) + quotaOf(4) + quotaOf(5) + quotaOf(6) + quotaOf(7) + quotaOf(8) + quotaOf(9) + quotaOf(10)
    expect(loaded?.meta.lifetime).toBe(quota)
    expect(loaded?.meta.won).toBe(1)
    expect(canReboot(loaded!)).toBe(true)
  })

  it('starts even when storage throws', () => {
    const store = globalThis.localStorage
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: {
        getItem() { throw new Error('blocked') },
        setItem() { throw new Error('blocked') }
      }
    })
    const loaded = loadSave(false, 10)
    expect(loaded.found).toBe(false)
    expect(loaded.save.hasRun).toBe(false)
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: store })
  })

  it('refuses a reboot with no pending weight', () => {
    const save = emptySave(true)
    save.hasRun = true
    save.run.level = 8
    expect(canReboot(save)).toBe(false)
    expect(rebootRun(save, 1)).toBe(0)
    expect(save.meta.reboots).toBe(0)
    snapshotPrestige(save)
    expect(save.meta.pendingWeights).toBe(0)
  })
})
