export const MAX_ENT = 192

export const ST_LIVE = 0
export const ST_HIT = 1
export const ST_POP = 2
export const ST_DEAD = 3
export const ST_GONE = 4
export const ST_IDLE = 5

export const K_PERSON = 1
export const K_GRANNY = 2
export const K_KID = 3
export const K_VENDOR = 4
export const K_TOURIST = 5
export const K_JOGGER = 6
export const K_COMMUTER = 7
export const K_CAT = 8
export const K_DOG = 9
export const K_STOOL = 10
export const K_STAND = 11
export const K_JAR = 12
export const K_STOVE = 13
export const K_PALM = 14
export const K_TREE = 15
export const K_HOUSE = 16
export const K_SCOOTER = 17
export const K_CAR = 18
export const K_BUS = 19
export const K_TAXI = 20
export const K_VAN = 21
export const K_BIKE = 22
export const K_PENSIONER = 23
export const K_COP = 24
export const K_SWAT = 25
export const K_POLICE = 26
export const K_SWATVAN = 27
export const K_CITY = 28
export const K_BRIDGE = 29
export const K_BOAT = 30
export const K_UMBRELLA = 31
export const K_MOUNTAIN = 32
export const K_TANK = 33
export const K_JET = 34
export const K_SOLDIER = 35
export const K_CARRIER = 36
export const K_TRAIN = 37
export const K_EARTH = 38
export const K_MOON = 39
export const K_SUN = 40
export const K_PLANET = 41
export const K_STAR = 42
export const K_SAT = 43
export const K_FIGHTER = 44
export const K_DREAD = 45
export const K_UFO = 46
export const K_FORT = 47
export const K_FLAG = 48
export const K_CAFE = 49
export const K_PARKED = 50

export const HP_OF = new Uint8Array(64)
HP_OF[K_PERSON] = 1
HP_OF[K_GRANNY] = 1
HP_OF[K_KID] = 1
HP_OF[K_VENDOR] = 1
HP_OF[K_TOURIST] = 1
HP_OF[K_JOGGER] = 1
HP_OF[K_COMMUTER] = 1
HP_OF[K_CAT] = 1
HP_OF[K_DOG] = 1
HP_OF[K_STOOL] = 1
HP_OF[K_STAND] = 5
HP_OF[K_JAR] = 1
HP_OF[K_STOVE] = 2
HP_OF[K_PALM] = 2
HP_OF[K_TREE] = 2
HP_OF[K_HOUSE] = 3
HP_OF[K_SCOOTER] = 1
HP_OF[K_CAR] = 2
HP_OF[K_BUS] = 3
HP_OF[K_TAXI] = 2
HP_OF[K_VAN] = 2
HP_OF[K_BIKE] = 1
HP_OF[K_PENSIONER] = 1
HP_OF[K_COP] = 2
HP_OF[K_SWAT] = 2
HP_OF[K_POLICE] = 2
HP_OF[K_SWATVAN] = 3
HP_OF[K_CITY] = 4
HP_OF[K_BRIDGE] = 6
HP_OF[K_BOAT] = 2
HP_OF[K_UMBRELLA] = 1
HP_OF[K_MOUNTAIN] = 4
HP_OF[K_TANK] = 5
HP_OF[K_JET] = 3
HP_OF[K_SOLDIER] = 2
HP_OF[K_CARRIER] = 6
HP_OF[K_TRAIN] = 3
HP_OF[K_EARTH] = 8
HP_OF[K_MOON] = 6
HP_OF[K_SUN] = 8
HP_OF[K_PLANET] = 5
HP_OF[K_STAR] = 2
HP_OF[K_SAT] = 2
HP_OF[K_FIGHTER] = 3
HP_OF[K_DREAD] = 6
HP_OF[K_UFO] = 3
HP_OF[K_FORT] = 6
HP_OF[K_FLAG] = 8
HP_OF[K_CAFE] = 2
HP_OF[K_PARKED] = 1

export const RAD_OF = new Float32Array(64)
for (let i = 0; i < 64; i++) RAD_OF[i] = 22
RAD_OF[K_STAND] = 48
RAD_OF[K_HOUSE] = 36
RAD_OF[K_CITY] = 28
RAD_OF[K_BRIDGE] = 42
RAD_OF[K_BUS] = 34
RAD_OF[K_EARTH] = 90
RAD_OF[K_MOON] = 48
RAD_OF[K_SUN] = 70
RAD_OF[K_PLANET] = 36
RAD_OF[K_CARRIER] = 40
RAD_OF[K_DREAD] = 38
RAD_OF[K_FORT] = 36
RAD_OF[K_FLAG] = 52
RAD_OF[K_MOUNTAIN] = 34
RAD_OF[K_CAFE] = 28

export function isPerson(kind: number): boolean {
  return kind >= K_PERSON && kind <= K_COMMUTER || kind === K_PENSIONER || kind === K_COP || kind === K_SWAT || kind === K_SOLDIER
}

export function isCivilian(kind: number): boolean {
  return kind >= K_PERSON && kind <= K_DOG
}

export function isEnemy(kind: number): boolean {
  return kind === K_PENSIONER || kind === K_COP || kind === K_SWAT || kind === K_POLICE || kind === K_SWATVAN || kind === K_TANK || kind === K_JET || kind === K_SOLDIER || kind === K_CARRIER || kind === K_FIGHTER || kind === K_DREAD || kind === K_FORT || kind === K_FLAG || kind === K_SAT
}

export function isVehicle(kind: number): boolean {
  return kind === K_SCOOTER || kind === K_CAR || kind === K_BUS || kind === K_TAXI || kind === K_VAN || kind === K_BIKE || kind === K_POLICE || kind === K_SWATVAN || kind === K_PARKED || kind === K_TANK || kind === K_TRAIN || kind === K_BOAT
}

export function isRoadVehicle(kind: number): boolean {
  return kind === K_SCOOTER || kind === K_CAR || kind === K_BUS || kind === K_TAXI || kind === K_VAN || kind === K_BIKE || kind === K_POLICE || kind === K_SWATVAN
}

export function isFood(kind: number): boolean {
  return kind >= 51 && kind <= 59
}

export function isMinorRemain(kind: number): boolean {
  return isMobile(kind) || kind === K_STOOL || kind === K_JAR || isFood(kind)
}

export function isMobile(kind: number): boolean {
  return isPerson(kind) || kind === K_CAT || kind === K_DOG || isVehicle(kind) || kind === K_JET || kind === K_FIGHTER || kind === K_DREAD || kind === K_UFO || kind === K_SAT || kind === K_PLANET || kind === K_MOON || kind === K_STAR
}

export function isBuilding(kind: number): boolean {
  return kind === K_HOUSE || kind === K_CITY || kind === K_STAND || kind === K_CAFE || kind === K_BRIDGE || kind === K_MOUNTAIN
}

export function svgBacked(kind: number): boolean {
  return kind === K_HOUSE || kind === K_STAND || kind === K_PALM || kind === K_TREE || kind === K_CITY || kind === K_BRIDGE || kind === K_MOUNTAIN || kind === K_EARTH || kind === K_MOON || kind === K_SUN || kind === K_PLANET || kind === K_CAFE
}

export function waterOk(kind: number): boolean {
  return kind === K_BOAT || kind === K_CARRIER || kind === K_BRIDGE || kind === K_JET || kind === K_FIGHTER
}

export function pointsOf(kind: number): number {
  if (isEnemy(kind)) return 3
  if (kind === K_EARTH || kind === K_SUN || kind === K_FLAG || kind === K_BRIDGE) return 4
  if (isBuilding(kind) || kind === K_PLANET || kind === K_MOON) return 2
  return 1
}

export function minLive(level: number, mobile: boolean): number {
  if (level <= 1) return mobile ? 8 : 10
  if (level === 2) return mobile ? 12 : 18
  if (level === 3) return mobile ? 14 : 22
  if (level <= 6) return mobile ? 12 : 18
  return mobile ? 12 : 16
}

export function wantLive(level: number, mobile: boolean): number {
  if (level <= 1) return mobile ? 11 : 16
  if (level === 2) return mobile ? 18 : 32
  if (level === 3) return mobile ? 20 : 38
  if (level <= 6) return mobile ? 18 : 32
  return mobile ? 16 : 28
}
