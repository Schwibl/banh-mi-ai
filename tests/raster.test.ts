import { describe, expect, it } from 'vitest'
import { createWorld } from '../src/game/world'
import { resetWorld } from '../src/game/spawn'
import { applyCam, camScale } from '../src/game/camera'
import { plannedRasterDensity } from '../src/engine/map-cache'

describe('phone map raster density', () => {
  it('keeps at least one device pixel per screen pixel on every phone level', () => {
    for (const [cssW, cssH] of [[360, 800], [390, 844]] as const) {
      for (let level = 1; level <= 10; level++) {
        const w = createWorld(true, true)
        resetWorld(w, level)
        applyCam(w, level, 0, cssW, cssH)
        camScale(w, cssW, cssH)
        for (const dpr of [1, 2]) {
          const density = plannedRasterDensity(dpr, cssW, cssH)
          expect(density, 'L' + level + ' ' + cssW + ' dpr ' + dpr).toBeGreaterThanOrEqual(1)
          expect(density, 'L' + level + ' ' + cssW + ' dpr ' + dpr).toBeGreaterThanOrEqual(dpr)
        }
      }
    }
  })
})
