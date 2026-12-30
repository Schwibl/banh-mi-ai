import { resetMilk } from './ach-milk'
import { emptyMeta, type MetaState } from './meta'
import { CLICK_CAP } from './math'
import { UPGRADES } from './upgrades'

export type Screen = 'title' | 'menu' | 'name' | 'intro' | 'play' | 'win'

export type RunState = {
  level: number
  total: number
  clickPower: number
  autoBps: number
  clicks: number
  startedAt: number
  elapsedMs: number
  peakBps: number
  upgrades: Uint8Array
  clickTimes: Float64Array
  clickHead: number
  chaosReadyAt: number
  peakDest: number
  bakes: number
  levelBakes: number
  levelEarned: number
  deadIds: Uint8Array
  recipes: number
  buyMode: number
  goldenWaitMs: number
  goldenLifeMs: number
  goldenX: number
  goldenY: number
  goldenForce: number
  frenzyLeft: number
  stormLeft: number
  boostRoom: number
  weights: number
  perks: number
  keptRecipes: number
  combo: number
  comboAt: number
}

export type SaveState = {
  lang: 'en' | 'ru'
  reduced: boolean
  name: string
  achievements: number
  achHi: number
  hasRun: boolean
  run: RunState
  scores: ScoreRow[]
  migrated: boolean
  meta: MetaState
}

export type ScoreRow = {
  name: string
  clearMs: number
  peakBps: number
  clicks: number
  date: number
  total: number
}

export function emptyRun(now: number): RunState {
  return {
    level: 1,
    total: 0,
    clickPower: 1,
    autoBps: 0,
    clicks: 0,
    startedAt: now,
    elapsedMs: 0,
    peakBps: 0,
    upgrades: new Uint8Array(UPGRADES.length),
    clickTimes: new Float64Array(CLICK_CAP),
    clickHead: 0,
    chaosReadyAt: 0,
    peakDest: 0,
    bakes: 0,
    levelBakes: 0,
    levelEarned: 0,
    deadIds: new Uint8Array(256),
    recipes: 0,
    buyMode: 0,
    goldenWaitMs: 90000,
    goldenLifeMs: 0,
    goldenX: 50,
    goldenY: 40,
    goldenForce: 255,
    frenzyLeft: 0,
    stormLeft: 0,
    boostRoom: 0,
    weights: 0,
    perks: 0,
    keptRecipes: 0,
    combo: 0,
    comboAt: 0
  }
}

export function emptySave(reduced: boolean): SaveState {
  resetMilk()
  return {
    lang: 'en',
    reduced,
    name: '',
    achievements: 0,
    achHi: 0,
    hasRun: false,
    run: emptyRun(0),
    scores: [],
    migrated: false,
    meta: emptyMeta()
  }
}

export function cloneRun(run: RunState): RunState {
  return {
    level: run.level,
    total: run.total,
    clickPower: run.clickPower,
    autoBps: run.autoBps,
    clicks: run.clicks,
    startedAt: run.startedAt,
    elapsedMs: run.elapsedMs,
    peakBps: run.peakBps,
    upgrades: new Uint8Array(run.upgrades),
    clickTimes: new Float64Array(run.clickTimes),
    clickHead: run.clickHead,
    chaosReadyAt: run.chaosReadyAt,
    peakDest: run.peakDest,
    bakes: run.bakes,
    levelBakes: run.levelBakes,
    levelEarned: run.levelEarned,
    deadIds: new Uint8Array(run.deadIds),
    recipes: run.recipes,
    buyMode: run.buyMode,
    goldenWaitMs: run.goldenWaitMs,
    goldenLifeMs: run.goldenLifeMs,
    goldenX: run.goldenX,
    goldenY: run.goldenY,
    goldenForce: run.goldenForce,
    frenzyLeft: run.frenzyLeft,
    stormLeft: run.stormLeft,
    boostRoom: run.boostRoom,
    weights: run.weights,
    perks: run.perks,
    keptRecipes: run.keptRecipes,
    combo: run.combo,
    comboAt: run.comboAt
  }
}
