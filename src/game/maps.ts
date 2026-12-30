import { MAP1_H, MAP1_STAND_X, MAP1_STAND_Y, MAP1_W } from './map1'

export const WORLD_W = 1440
export const WORLD_H = 900
export const SPACE_PAD = 1800
export const SPACE_SIDE = 2800
export const SPACE_VIEW_PAD = 1500
export const SPACE_H = 3900
export const MAP1_PAD = 6200
export const MAP1_SIDE = 9800
export const MAP2_PAD = 900
export const MAP2_SIDE = 1600

export type CamRect = { x: number; y: number; w: number; h: number }

export const LEVEL_MAP = [0, 1, 1, 1, 1, 2, 2, 3, 3, 4, 4]

export const LEVEL_CAM: CamRect[] = [
  { x: 0, y: 0, w: 1, h: 1 },
  { x: MAP1_STAND_X - 200, y: MAP1_STAND_Y - 125, w: 400, h: 250 },
  { x: MAP1_STAND_X - 500, y: MAP1_STAND_Y - 312, w: 1000, h: 625 },
  { x: MAP1_STAND_X - 1250, y: MAP1_STAND_Y - 781, w: 2500, h: 1562 },
  { x: 20, y: Math.round((MAP1_H - Math.round((MAP1_W - 40) * 3960 / 6360)) / 2), w: MAP1_W - 40, h: Math.round((MAP1_W - 40) * 3960 / 6360) },
  { x: 600, y: 424, w: 390, h: 268 },
  { x: 14, y: 91, w: 1412, h: 794 },
  { x: 616, y: 168, w: 620, h: 396 },
  { x: 14, y: 91, w: 1412, h: 794 },
  { x: 177, y: 365, w: 535, h: 390 },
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

export function mapPad(mapId: number): number {
  if (mapId === 1) return MAP1_PAD
  if (mapId === 2) return MAP2_PAD
  return mapId >= 3 ? SPACE_PAD : 0
}

export function mapPadX(mapId: number): number {
  if (mapId === 1) return MAP1_SIDE
  if (mapId === 2) return MAP2_SIDE
  return mapId >= 3 ? SPACE_SIDE : 0
}

export function mapView(mapId: number): CamRect {
  if (mapId === 1) return padView(1)
  if (mapId === 2) return { x: 14, y: 91, w: 1412, h: 794 }
  return { x: 0, y: -SPACE_VIEW_PAD, w: WORLD_W, h: SPACE_H }
}

export function padView(mapId: number): CamRect {
  const pad = mapPad(mapId)
  const padX = mapPadX(mapId)
  if (mapId === 1) return { x: -padX, y: -pad, w: MAP1_W + padX * 2, h: MAP1_H + pad * 2 }
  return { x: -padX, y: -pad, w: WORLD_W + padX * 2, h: WORLD_H + pad * 2 }
}

export function camArea(level: number): number {
  const cam = camOf(level)
  return cam.w * cam.h
}
