export const MAP1_W = 8200
export const MAP1_H = 4000
export const MAP1_OX = 2480
export const MAP1_OY = 1550
export const MAP1_STAND_X = MAP1_OX + 710
export const MAP1_STAND_Y = MAP1_OY + 376
export const MAP1_LANE_TOP = MAP1_OY + 526
export const MAP1_LANE_BOT = MAP1_OY + 605
export const MAP1_LANE_LEFT = MAP1_OX + 230
export const MAP1_LANE_RIGHT = MAP1_OX + 1210
export const MAP1_ROAD_Y0 = MAP1_OY + 500
export const MAP1_ROAD_Y1 = MAP1_OY + 630
export const MAP1_ROAD_X0 = MAP1_OX + 216
export const MAP1_ROAD_X1 = MAP1_OX + 1224
export const MAP1_ROAD_MID = MAP1_OY + 565
export const MAP1_ROAD_UP = MAP1_OY + 488
export const MAP1_ROAD_DN = MAP1_OY + 642
export const MAP1_RIVER_X0 = 4120
export const MAP1_RIVER_X1 = 4700
export const MAP1_SEA_X0 = 7500
export const MAP1_SAND_X0 = 7320
export const MAP1_EAST_X0 = 4740

export function map1X(x: number): number {
  return x + MAP1_OX
}

export function map1Y(y: number): number {
  return y + MAP1_OY
}

export function map1Peninsula(x: number, y: number): boolean {
  if (y < -220 || y > 1020) return false
  if (x < 4720 || x > 8180) return false
  const dx = (x - 6400) / 1720
  const dy = (y - 400) / 560
  if (dx * dx + dy * dy <= 1) return true
  const nx = (x - 7600) / 620
  const ny = (y - 180) / 380
  if (nx * nx + ny * ny <= 1) return true
  return x >= 4760 && x <= 7480 && y >= 560 && y <= 1020
}

export function map1Marble(x: number, y: number): boolean {
  return x >= 6560 && x <= 7100 && y >= 3220 && y <= 3800
}

export function map1Solid(x: number, y: number): boolean {
  return map1Peninsula(x, y) || map1Marble(x, y)
}

export function map1Bay(x: number, y: number): boolean {
  if (map1Peninsula(x, y)) return false
  if (y < -980 || y > 640) return false
  if (x < 1760 || x > 4780) return false
  const shore = x >= MAP1_RIVER_X0 ? 80 + (MAP1_RIVER_X1 - x) * 0.12 : 160 + ((MAP1_RIVER_X0 - x) / 1800) * 420
  return y <= shore
}

export function map1River(x: number, y: number): boolean {
  if (map1Peninsula(x, y)) return false
  if (map1Bay(x, y)) return true
  if (x >= MAP1_SEA_X0 && x <= MAP1_W - 20 && y >= -980 && y <= 3960) return true
  if (y < 40 || y > 3960) return false
  if (x >= MAP1_RIVER_X0 && x <= MAP1_RIVER_X1) return !map1Bridge(y)
  return false
}

export function map1Bridge(y: number): boolean {
  if (y >= 1938 && y <= 2000) return true
  if (y >= 1410 && y <= 1500) return true
  if (y >= 2510 && y <= 2600) return true
  return false
}

export function shiftMap1(table: readonly number[]): number[] {
  const out = Array.from(table)
  for (let i = 0; i < out.length; i += 6) {
    out[i + 1] += MAP1_OX
    out[i + 2] += MAP1_OY
  }
  return out
}
