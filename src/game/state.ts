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
}

export type SaveState = {
  lang: 'en' | 'ru'
  reduced: boolean
  name: string
  achievements: number
  hasRun: boolean
  run: RunState
  scores: ScoreRow[]
  migrated: boolean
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
    deadIds: new Uint8Array(256)
  }
}

export function emptySave(reduced: boolean): SaveState {
  return {
    lang: 'en',
    reduced,
    name: '',
    achievements: 0,
    hasRun: false,
    run: emptyRun(0),
    scores: [],
    migrated: false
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
    deadIds: new Uint8Array(run.deadIds)
  }
}
