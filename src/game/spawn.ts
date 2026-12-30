import { addEnt, compactGone, recount, seedKey, type World } from './world'
import { camOf, mapOf } from './maps'

import { MAP1_SPAWNS } from './spawn-m1'
import { MAP1_L4_SPAWNS } from './spawn-m1b'
import { MAP2_SPAWNS } from './spawn-m2'
import { MAP3_SPAWNS } from './spawn-m3'
import { MAP4_SPAWNS } from './spawn-m4'
import { clampLand, onWater } from './land'
import { K_STAND, MAX_ENT, ST_DEAD, ST_GONE, ST_IDLE, ST_POP, isCivilian, isEnemy, isMinorRemain, isRoadVehicle, minLive } from './kinds'
import { DISTRICT_BOT, DISTRICT_LEFT, DISTRICT_RIGHT, DISTRICT_TOP, onDistrictRoad } from './lanes'
import { clearFallen } from './fallen'
import { MAP1_LANE_BOT, MAP1_LANE_TOP, shiftMap1 } from './map1'
import { balanceLive, inVisible } from './view'

const MAP1_WORLD = shiftMap1(MAP1_SPAWNS).concat(Array.from(MAP1_L4_SPAWNS))
const TABLES = [MAP1_WORLD, MAP1_WORLD, MAP2_SPAWNS, MAP3_SPAWNS, MAP4_SPAWNS]

export function resetWorld(w: World, level: number, keepDead = false): void {
  w.level = level
  w.mapId = mapOf(level)
  w.l4Look = level === 4 ? 1 : 0
  w.count = 0
  w.nextId = 1
  w.baked = 0
  w.time = 0
  if (!keepDead) {
    w.deadIds.fill(0)
    w.seedGone.clear()
  }
  clearFallen(w)
  const cam = camOf(level)
  w.camX = cam.x
  w.camY = cam.y
  w.camW = cam.w
  w.camH = cam.h
  seedMap(w, level)
  if (keepDead) rememberDeadSeeds(w)
  balanceLive(w)
  recount(w)
}

export function seedMap(w: World, level: number): void {
  const table = TABLES[w.mapId]
  const seen = new Set<string>()
  for (let i = 0; i < table.length; i += 6) {
    const kind = table[i]
    if (w.mapId >= 2 && kind === K_STAND) continue
    const x = table[i + 1]
    const y = table[i + 2]
    const hp = table[i + 3]
    const born = table[i + 4]
    const face = table[i + 5]
    if (born > level) continue
    if (level <= 1 && (isCivilian(kind) || isEnemy(kind))) continue
    const key = kind + ':' + Math.round(x) + ':' + Math.round(y)
    if (seen.has(key)) continue
    seen.add(key)
    if (onWater(w.mapId, kind, x, y)) continue
    const p = clampLand(w.mapId, kind, x, y)
    if (w.mapId === 1) snapDistrictRoad(kind, p)
    addEnt(w, kind, p.x, p.y, hp, face, born)
  }
}

export function revealLevel(w: World, level: number): void {
  w.level = level
  if (level !== 4) w.l4Look = 0
  freeSeedRoom(w, level)
  const table = TABLES[w.mapId]
  for (let i = 0; i < table.length; i += 6) {
    const born = table[i + 4]
    if (born !== level) continue
    const kind = table[i]
    if (level <= 1 && (isCivilian(kind) || isEnemy(kind))) continue
    if (w.mapId >= 2 && kind === K_STAND) continue
    const x = table[i + 1]
    const y = table[i + 2]
    if (onWater(w.mapId, kind, x, y)) continue
    const p = clampLand(w.mapId, kind, x, y)
    if (w.mapId === 1) snapDistrictRoad(kind, p)
    let exists = false
    for (let e = 0; e < w.count; e++) {
      if (w.kind[e] === kind && Math.abs(w.homeX[e] - p.x) < 1 && Math.abs(w.homeY[e] - p.y) < 1) {
        exists = true
        break
      }
    }
    if (exists) continue
    addEnt(w, kind, p.x, p.y, table[i + 3], table[i + 5], born)
  }
  restoreSeed(w)
  balanceLive(w)
  recount(w)
}

export function seedHome(w: World, kind: number, x: number, y: number): boolean {
  const table = TABLES[w.mapId]
  for (let i = 0; i < table.length; i += 6) {
    if (table[i] !== kind) continue
    if (Math.abs(table[i + 1] - x) < 1.5 && Math.abs(table[i + 2] - y) < 1.5) return true
    const p = clampLand(w.mapId, kind, table[i + 1], table[i + 2])
    if (w.mapId === 1) snapDistrictRoad(kind, p)
    if (Math.abs(p.x - x) < 1.5 && Math.abs(p.y - y) < 1.5) return true
  }
  return false
}

export function restoreSeed(w: World): void {
  const table = TABLES[w.mapId]
  const seen = new Set<string>()
  for (let e = 0; e < w.count; e++) seen.add(w.kind[e] + ':' + Math.round(w.homeX[e]) + ':' + Math.round(w.homeY[e]))
  for (let i = 0; i < table.length; i += 6) {
    const born = table[i + 4]
    if (born > w.level) continue
    const kind = table[i]
    if (w.level <= 1 && (isCivilian(kind) || isEnemy(kind))) continue
    if (w.mapId >= 2 && kind === K_STAND) continue
    const x = table[i + 1]
    const y = table[i + 2]
    const p = clampLand(w.mapId, kind, x, y)
    if (w.mapId === 1) snapDistrictRoad(kind, p)
    if (!inVisible(w, p.x, p.y) || onWater(w.mapId, kind, p.x, p.y)) continue
    const key = seedKey(kind, p.x, p.y)
    const raw = seedKey(kind, x, y)
    if (seen.has(key) || seen.has(raw) || w.seedGone.has(key) || w.seedGone.has(raw)) continue
    addEnt(w, kind, p.x, p.y, table[i + 3], table[i + 5], born)
    seen.add(key)
  }
}

function freeSeedRoom(w: World, level: number): void {
  const table = TABLES[w.mapId]
  let need = 0
  for (let i = 0; i < table.length; i += 6) {
    if (table[i + 4] !== level) continue
    need++
  }
  compactGone(w)
  while (w.count + need > MAX_ENT) {
    let pick = -1
    for (let i = 0; i < w.count; i++) {
      if (w.state[i] === ST_DEAD && isMinorRemain(w.kind[i])) {
        pick = i
        break
      }
    }
    if (pick < 0) {
      for (let i = 0; i < w.count; i++) {
        if (w.state[i] === ST_IDLE) {
          pick = i
          break
        }
      }
    }
    if (pick < 0) {
      for (let i = 0; i < w.count; i++) {
        if (w.state[i] === ST_DEAD) {
          pick = i
          break
        }
      }
    }
    if (pick < 0) break
    w.state[pick] = ST_GONE
    compactGone(w)
  }
}

function snapDistrictRoad(kind: number, p: { x: number; y: number }): void {
  if (!isRoadVehicle(kind)) return
  if (p.x < DISTRICT_LEFT || p.x > DISTRICT_RIGHT || p.y <= 1200 || p.y >= 2800) return
  if (onDistrictRoad(p.y)) return
  if (Math.abs(p.y - MAP1_LANE_TOP) <= 28 || Math.abs(p.y - MAP1_LANE_BOT) <= 28) return
  p.y = p.y < 2000 ? DISTRICT_TOP : DISTRICT_BOT
}

function rememberDeadSeeds(w: World): void {
  for (let i = 0; i < w.count; i++) {
    if (w.state[i] !== ST_DEAD && w.state[i] !== ST_POP) continue
    w.seedGone.add(seedKey(w.kind[i], w.homeX[i], w.homeY[i]))
  }
}

export function liveInside(w: World): number {
  let n = 0
  for (let i = 0; i < w.count; i++) {
    if (w.state[i] > 1 || w.state[i] === ST_IDLE) continue
    if (!inVisible(w, w.x[i], w.y[i])) continue
    n++
  }
  return n
}

export function needsFill(w: World): boolean {
  return liveInside(w) < minLive(w.level, w.mobile)
}
