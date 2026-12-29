export const WORLD_W = 1440
export const WORLD_H = 900

export type CamRect = { x: number; y: number; w: number; h: number }

export const LEVEL_MAP = [0, 1, 1, 1, 2, 2, 2, 3, 3, 4, 4]

export const LEVEL_CAM: CamRect[] = [
  { x: 0, y: 0, w: 1, h: 1 },
  { x: 510, y: 270, w: 400, h: 202 },
  { x: 168, y: 86, w: 1104, h: 732 },
  { x: 14, y: 91, w: 1412, h: 794 },
  { x: 480, y: 365, w: 470, h: 260 },
  { x: 250, y: 91, w: 980, h: 794 },
  { x: 14, y: 91, w: 1412, h: 794 },
  { x: 510, y: 125, w: 735, h: 615 },
  { x: 14, y: 91, w: 1412, h: 794 },
  { x: 65, y: 405, w: 535, h: 410 },
  { x: 14, y: 91, w: 1412, h: 794 }
]

export function mapOf(level: number): number {
  return LEVEL_MAP[Math.max(1, Math.min(10, level))]
}

export function camOf(level: number): CamRect {
  return LEVEL_CAM[Math.max(1, Math.min(10, level))]
}

export function isSwap(from: number, to: number): boolean {
  return mapOf(from) !== mapOf(to)
}

export function mapUrl(mapId: number): string {
  return './maps/map-' + mapId + '.svg'
}
