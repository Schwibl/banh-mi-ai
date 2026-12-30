import { mapOf } from './maps'
import { MAP1_LANE_BOT, MAP1_LANE_LEFT, MAP1_LANE_RIGHT, MAP1_LANE_TOP } from './map1'
import { DISTRICT_BOT, DISTRICT_LEFT, DISTRICT_RIGHT, DISTRICT_TOP } from './lanes'
import { map2Water } from './water-mask'
import { addMech, EARTH_X, EARTH_Y, K_COUNCIL, K_DIPLO, K_FACTORY, K_ROCKET, K_SCOOT, K_WHISTLE, SUN_X, SUN_Y, type MapMech } from './map-mech'

const FACTORY_SPOTS = [
  748, 580, 628, 470, 735, 615, 808, 452, 688, 545, 655, 500
]

export function syncMapMech(m: MapMech, level: number, autoBps: number): void {
  if (m.level === level) {
    if (mapOf(level) === 2) growFactories(m, autoBps)
    return
  }
  m.level = level
  m.n = 0
  m.cue = 0
  m.dyson = 0
  m.idleCue = 0
  const map = mapOf(level)
  if (map === 1 && level >= 2) seedStreet(m, level)
  else if (map === 2) seedLand(m, autoBps)
  else if (map === 3) seedSpace(m, level)
  else if (map === 4) seedCouncil(m, level)
}

function seedStreet(m: MapMech, level: number): void {
  addMech(m, K_SCOOT, MAP1_LANE_LEFT + 40, MAP1_LANE_TOP, 78, 1)
  addMech(m, K_SCOOT, MAP1_LANE_RIGHT - 40, MAP1_LANE_BOT, -72, -1)
  addMech(m, K_WHISTLE, MAP1_LANE_LEFT + 180, MAP1_LANE_TOP - 36, 0, 1)
  if (level >= 4) {
    addMech(m, K_SCOOT, DISTRICT_LEFT + 80, DISTRICT_TOP, 64, 1)
    addMech(m, K_SCOOT, DISTRICT_RIGHT - 80, DISTRICT_BOT, -60, -1)
    addMech(m, K_WHISTLE, DISTRICT_LEFT + 220, DISTRICT_TOP - 34, 0, -1)
  } else {
    addMech(m, K_SCOOT, MAP1_LANE_LEFT + 220, MAP1_LANE_BOT, -66, -1)
  }
}

function seedLand(m: MapMech, autoBps: number): void {
  growFactories(m, autoBps)
  addMech(m, K_DIPLO, 690, 500, 0, 1)
  addMech(m, K_DIPLO, 642, 548, 0, -1)
}

function growFactories(m: MapMech, autoBps: number): void {
  const want = factoryWant(autoBps)
  let have = 0
  for (let i = 0; i < m.n; i++) if (m.kind[i] === K_FACTORY) have++
  for (let s = 0; have < want && s < 6; s++) {
    const x = FACTORY_SPOTS[s * 2]
    const y = FACTORY_SPOTS[s * 2 + 1]
    if (map2Water(x, y) || hasSpot(m, x, y)) continue
    addMech(m, K_FACTORY, x, y, 0, 1)
    have++
  }
}

function hasSpot(m: MapMech, x: number, y: number): boolean {
  for (let i = 0; i < m.n; i++) {
    if (m.kind[i] === K_FACTORY && m.x[i] === x && m.y[i] === y) return true
  }
  return false
}

function factoryWant(autoBps: number): number {
  if (autoBps >= 800) return 5
  if (autoBps >= 120) return 4
  if (autoBps >= 24) return 3
  if (autoBps >= 4) return 2
  return 1
}

function seedSpace(m: MapMech, level: number): void {
  if (level >= 8) {
    addMech(m, K_ROCKET, SUN_X - 110, SUN_Y - 160, 0, 1)
    addMech(m, K_ROCKET, SUN_X + 150, SUN_Y - 180, 0, -1)
    addMech(m, K_ROCKET, SUN_X + 90, SUN_Y + 170, 0, 1)
    return
  }
  addMech(m, K_ROCKET, EARTH_X - 120, EARTH_Y - 90, 0, 1)
  addMech(m, K_ROCKET, EARTH_X + 140, EARTH_Y - 70, 0, -1)
  addMech(m, K_ROCKET, EARTH_X - 40, EARTH_Y + 110, 0, 1)
}

function seedCouncil(m: MapMech, level: number): void {
  if (level >= 10) {
    addMech(m, K_COUNCIL, 280, 260, 18, 1)
    addMech(m, K_COUNCIL, 620, 340, -16, -1)
    addMech(m, K_COUNCIL, 960, 300, 14, 1)
    addMech(m, K_COUNCIL, 1180, 520, -12, -1)
    return
  }
  addMech(m, K_COUNCIL, 280, 430, 16, 1)
  addMech(m, K_COUNCIL, 430, 520, -14, -1)
  addMech(m, K_COUNCIL, 560, 460, 12, 1)
  addMech(m, K_COUNCIL, 640, 640, -12, -1)
}
