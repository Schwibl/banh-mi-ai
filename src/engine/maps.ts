import { mapUrl } from '../game/maps'
import { warmMapRaster } from './map-cache'

const images: (HTMLImageElement | null)[] = [null, null, null, null, null]
const pending: boolean[] = [false, false, false, false, false]

export function getMapImage(mapId: number): HTMLImageElement | null {
  return images[mapId] ?? null
}

export function loadMapImage(mapId: number): void {
  if (images[mapId] || pending[mapId]) return
  pending[mapId] = true
  const img = new Image()
  img.onload = () => {
    images[mapId] = img
    pending[mapId] = false
    warmMapRaster(mapId, img)
  }
  img.onerror = () => {
    pending[mapId] = false
  }
  img.src = mapUrl(mapId)
}

export function preloadMaps(): void {
  for (let i = 1; i <= 4; i++) loadMapImage(i)
}
