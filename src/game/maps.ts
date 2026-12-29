import { MAP1_H, MAP1_STAND_X, MAP1_STAND_Y, MAP1_W } from './map1'

export const WORLD_W = 1440
export const WORLD_H = 900

export type CamRect = { x: number; y: number; w: number; h: number }

export const LEVEL_MAP = [0, 1, 1, 1, 1, 2, 2, 3, 3, 4, 4]

export const LEVEL_CAM: CamRect[] = [
  { x: 0, y: 0, w: 1, h: 1 },
  { x: MAP1_STAND_X - 200, y: MAP1_STAND_Y - 125, w: 400, h: 250 },
  { x: MAP1_STAND_X - 500, y: MAP1_STAND_Y - 312, w: 1000, h: 625 },
  { x: MAP1_STAND_X - 1250, y: MAP1_STAND_Y - 781, w: 2500, h: 1562 },
  { x: 20, y: 20, w: MAP1_W - 40, h: MAP1_H - 40 },
  { x: 646, y: 450, w: 148, h: 220 },
  { x: 14, y: 91, w: 1412, h: 794 },
  { x: 655, y: 210, w: 530, h: 400 },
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

export function mapView(mapId: number): CamRect {
  if (mapId === 1) return { x: 20, y: 20, w: MAP1_W - 40, h: MAP1_H - 40 }
  if (mapId === 2) return { x: 14, y: 91, w: 1412, h: 794 }
  return { x: 14, y: 91, w: 1412, h: 794 }
}

export function camArea(level: number): number {
  const cam = camOf(level)
  return cam.w * cam.h
}
