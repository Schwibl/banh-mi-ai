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

const PENINSULA = [4720, 1380, 4720, 260, 4980, 40, 5460, -70, 6040, -100, 6680, -130, 7260, -40, 7640, 90, 7880, 180, 8000, 320, 7920, 500, 7820, 760, 7640, 1080, 7460, 1280, 7380, 1360, 7300, 1380, 7160, 1380]
const BAY_SHORE = shoreTable()
const RIVER_LEFT = bankTable(true)
const RIVER_RIGHT = bankTable(false)
const SEA_WEST = seaTable()

export function map1Peninsula(x: number, y: number): boolean {
  if (y < -140 || y > 1380 || x < 4720 || x > 8000) return false
  let inside = false
  for (let i = 0, j = PENINSULA.length - 2; i < PENINSULA.length; j = i, i += 2) {
    const xi = PENINSULA[i]
    const yi = PENINSULA[i + 1]
    const xj = PENINSULA[j]
    const yj = PENINSULA[j + 1]
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}

export function map1Marble(x: number, y: number): boolean {
  return x >= 6560 && x <= 7100 && y >= 3220 && y <= 3800
}

export function map1Solid(x: number, y: number): boolean {
  return map1Peninsula(x, y) || map1Marble(x, y)
}

export function map1Bay(x: number, y: number): boolean {
  if (map1Peninsula(x, y)) return false
  if (y < -6200 || y > 640) return false
  if (x < 1760 || x > 8600) return false
  if (x >= 7920) return y <= 560
  return y <= shoreAt(x)
}

export function map1River(x: number, y: number): boolean {
  if (map1Peninsula(x, y)) return false
  if (map1Bay(x, y)) return true
  if (x >= seaWest(y) && y >= -6200 && y <= 10200) return true
  if (y < -1800 || y > 5800) return false
  if (x >= riverLeft(y) && x <= riverRight(y)) return !map1Bridge(y)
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

function shoreAt(x: number): number {
  const i = Math.max(0, Math.min(BAY_SHORE.length - 1, Math.round(x - 1760)))
  return BAY_SHORE[i]
}

function riverLeft(y: number): number {
  if (y <= 60) return 4120
  if (y >= 3940) return 4180
  return RIVER_LEFT[Math.max(0, Math.min(RIVER_LEFT.length - 1, Math.round(y - 60)))]
}

function riverRight(y: number): number {
  if (y <= 60) return 4640
  if (y >= 3940) return 4700
  return RIVER_RIGHT[Math.max(0, Math.min(RIVER_RIGHT.length - 1, Math.round(y - 60)))]
}

function seaWest(y: number): number {
  if (y < 40 || y > 3960) return 7500
  return SEA_WEST[Math.max(0, Math.min(SEA_WEST.length - 1, Math.round(y - 40)))]
}

function shoreTable(): Float32Array {
  const curves = [
    [1760, -980, 1720, -80, 1780, 150, 1900, 280],
    [1900, 280, 2100, 470, 2420, 610, 2780, 580],
    [2780, 580, 3220, 540, 3680, 380, 4120, 180],
    [4120, 180, 4400, 80, 4680, 180, 4720, 260],
    [4720, 260, 4980, 40, 5460, -70, 6040, -100],
    [6040, -100, 6680, -130, 7260, -40, 7640, 90],
    [7640, 90, 7880, 180, 8000, 320, 7920, 500]
  ]
  const out = new Float32Array(6161)
  out.fill(Number.NaN)
  for (const c of curves) stampShore(out, c)
  fillGaps(out)
  return out
}

function stampShore(out: Float32Array, c: number[]): void {
  for (let s = 0; s <= 48; s++) {
    const t = s / 48
    const x = bez(c[0], c[2], c[4], c[6], t)
    const y = bez(c[1], c[3], c[5], c[7], t)
    const i = Math.max(0, Math.min(out.length - 1, Math.round(x - 1760)))
    if (!Number.isFinite(out[i]) || y > out[i]) out[i] = y
  }
}

function bankTable(left: boolean): Float32Array {
  const a = left ? [4120, 60, 4180, 700, 4060, 1400, 4160, 2000] : [4640, 60, 4700, 700, 4580, 1400, 4680, 2000]
  const b = left ? [4160, 2000, 4260, 2600, 4080, 3200, 4180, 3940] : [4680, 2000, 4780, 2600, 4600, 3200, 4700, 3940]
  const out = new Float32Array(3881)
  out.fill(Number.NaN)
  stampBank(out, a, 60)
  stampBank(out, b, 60)
  fillGaps(out)
  return out
}

function seaTable(): Float32Array {
  const out = new Float32Array(3921)
  out.fill(Number.NaN)
  stampBank(out, [7500, 3960, 7580, 3300, 7430, 2700, 7540, 2100], 40)
  stampBank(out, [7540, 2100, 7650, 1500, 7420, 800, 7500, 40], 40)
  fillGaps(out)
  return out
}

function stampBank(out: Float32Array, c: number[], y0: number): void {
  for (let s = 0; s <= 64; s++) {
    const t = s / 64
    const y = bez(c[1], c[3], c[5], c[7], t)
    const x = bez(c[0], c[2], c[4], c[6], t)
    const i = Math.max(0, Math.min(out.length - 1, Math.round(y - y0)))
    out[i] = x
  }
}

function fillGaps(out: Float32Array): void {
  let last = 0
  while (last < out.length && !Number.isFinite(out[last])) last++
  if (last >= out.length) return
  for (let i = 0; i < last; i++) out[i] = out[last]
  for (let i = last + 1; i < out.length; i++) {
    if (Number.isFinite(out[i])) {
      last = i
      continue
    }
    let next = i + 1
    while (next < out.length && !Number.isFinite(out[next])) next++
    if (next >= out.length) {
      out[i] = out[last]
      continue
    }
    const t = (i - last) / (next - last)
    out[i] = out[last] + (out[next] - out[last]) * t
  }
}

function bez(a: number, b: number, c: number, d: number, t: number): number {
  const u = 1 - t
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d
}

