import { describe, expect, it } from 'vitest'
import { ACHIEVEMENTS, evaluateAchievements, hasAch } from '../src/game/achievements'
import { buyUpgrade } from '../src/game/actions'
import { emptySave } from '../src/game/state'
import { applyAchievements } from '../src/game/ach-apply'
import { resetAchExtra, noteSea, noteZero } from '../src/game/ach-store'

const BASE = {
  clicks: 0, level: 1, clickPower: 1, autoBps: 0, rate: 1, destruction: 0, chaos: 0, won: false, boughtClick: false, boughtAuto: false
}

describe('achievements', () => {
  it('unlocks first click and click milestones', () => {
    const first = evaluateAchievements(0, { ...BASE, clicks: 1 })
    expect(first.unlocked).toContain('first')
    const later = evaluateAchievements(first.bits, { ...BASE, clicks: 50 })
    expect(later.unlocked).toContain('clicks50')
    expect(hasAch(later.bits, 'first')).toBe(true)
  })

  it('unlocks upgrade, destruction, speed, and win flags', () => {
    const result = evaluateAchievements(0, {
      clicks: 10, level: 8, clickPower: 20, autoBps: 10, rate: 400, destruction: 0.8, chaos: 8, won: true, boughtClick: true, boughtAuto: true
    })
    for (const id of ['upgrade', 'auto', 'destroy', 'speed', 'power', 'win', 'crumb', 'level8'] as const) {
      expect(result.unlocked).toContain(id)
    }
  })

  it('does not grant the same achievement twice', () => {
    const once = evaluateAchievements(0, { ...BASE, clicks: 1, level: 2 })
    const twice = evaluateAchievements(once.bits, { ...BASE, clicks: 1, level: 2 })
    expect(twice.unlocked).toEqual([])
  })

  it('grants the click upgrade achievement on purchase', () => {
    resetAchExtra()
    const save = emptySave(false)
    save.hasRun = true
    save.run.total = 1000
    const unlocked = buyUpgrade(save, 0, 0)
    expect(unlocked?.unlocked).toContain('upgrade')
    expect(ACHIEVEMENTS.length).toBe(40)
    expect(ACHIEVEMENTS.slice(0, 16)).toEqual([
      'first', 'clicks50', 'clicks500', 'upgrade', 'auto', 'chaos',
      'level2', 'level4', 'level6', 'level8', 'level10',
      'destroy', 'speed', 'power', 'win', 'crumb'
    ])
  })

  it('refuses a 256th purchase of the same upgrade', () => {
    const save = emptySave(false)
    save.hasRun = true
    save.run.total = 1e12
    save.run.upgrades[0] = 255
    expect(buyUpgrade(save, 0, 0)).toBeNull()
    expect(save.run.upgrades[0]).toBe(255)
  })

  it('unlocks new click, earn, level, own, gold, recipe, reboot, offline, fast, and secret flags', () => {
    const result = evaluateAchievements(0, {
      ...BASE,
      clicks: 10000,
      level: 9,
      lifetime: 1e9,
      owned: 100,
      goldens: 10,
      recipes: 26,
      reboots: 5,
      returns: 1,
      fastMs: 12000,
      sea: 50,
      zero: 100
    })
    for (const id of ['clicks2k', 'clicks10k', 'earn1k', 'earn1m', 'earn1b', 'level1', 'level3', 'level5', 'level7', 'level9', 'own10', 'own50', 'own100', 'gold1', 'gold10', 'recipe1', 'recipe10', 'recipeAll', 'reboot1', 'reboot5', 'offline1', 'fast30', 'sea50', 'zero100'] as const) {
      expect(result.unlocked).toContain(id)
    }
  })

  it('unlocks ten thousand clicks from lifetime clicks', () => {
    resetAchExtra()
    const save = emptySave(false)
    save.hasRun = true
    save.run.clicks = 12
    save.meta.clicks = 10000
    const unlocked = applyAchievements(save, 0)
    expect(unlocked).toContain('clicks10k')
    expect(unlocked).not.toContain('clicks2k')
  })

  it('unlocks sea and zero damage secrets from counters', () => {
    resetAchExtra()
    const save = emptySave(false)
    save.hasRun = true
    for (let i = 0; i < 50; i++) noteSea()
    for (let i = 0; i < 100; i++) noteZero()
    const unlocked = applyAchievements(save, 0)
    expect(unlocked).toContain('sea50')
    expect(unlocked).toContain('zero100')
  })
})
