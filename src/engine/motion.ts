export function prefersReduced(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function isMobile(): boolean {
  return window.innerWidth < 600
}

export function sceneSize(): { w: number; h: number } {
  if (window.innerWidth < 600) return { w: 600, h: 640 }
  return { w: 1200, h: 720 }
}

export function sceneScale(worldW: number, worldH: number): { sx: number; sy: number; us: number } {
  const sx = worldW / 1200
  const sy = worldH / 720
  return { sx, sy, us: Math.min(sx, sy) }
}

export function squashScale(t: number): { x: number; y: number } {
  if (t <= 0 || t >= 1) return { x: 1, y: 1 }
  if (t < 0.25) {
    const k = t / 0.25
    return { x: 1 + 0.16 * k, y: 1 - 0.18 * k }
  }
  if (t < 0.55) {
    const k = (t - 0.25) / 0.3
    return { x: 1.16 - 0.25 * k, y: 0.82 + 0.3 * k }
  }
  if (t < 0.78) {
    const k = (t - 0.55) / 0.23
    return { x: 0.91 + 0.13 * k, y: 1.12 - 0.15 * k }
  }
  const k = (t - 0.78) / 0.22
  return { x: 1.04 - 0.04 * k, y: 0.97 + 0.03 * k }
}
