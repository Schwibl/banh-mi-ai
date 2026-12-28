export type ViewMap = {
  cssW: number
  cssH: number
  worldW: number
  worldH: number
  scale: number
  ox: number
  oy: number
}

export function fitCanvas(canvas: HTMLCanvasElement, worldW: number, worldH: number): ViewMap {
  const cssW = canvas.clientWidth || 1
  const cssH = canvas.clientHeight || 1
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  const pw = Math.max(1, Math.floor(cssW * dpr))
  const ph = Math.max(1, Math.floor(cssH * dpr))
  if (canvas.width !== pw || canvas.height !== ph) {
    canvas.width = pw
    canvas.height = ph
  }
  const scale = Math.min(cssW / worldW, cssH / worldH)
  const ox = (cssW - worldW * scale) / 2
  const oy = (cssH - worldH * scale) / 2
  return { cssW, cssH, worldW, worldH, scale, ox, oy }
}

export function beginFrame(canvas: HTMLCanvasElement, view: ViewMap): CanvasRenderingContext2D {
  const ctx = canvas.getContext('2d')!
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, view.cssW, view.cssH)
  ctx.save()
  ctx.translate(view.ox, view.oy)
  ctx.scale(view.scale, view.scale)
  return ctx
}

export function pointerToWorld(canvas: HTMLCanvasElement, view: ViewMap, clientX: number, clientY: number): { x: number; y: number } {
  const r = canvas.getBoundingClientRect()
  const x = (clientX - r.left - view.ox) / view.scale
  const y = (clientY - r.top - view.oy) / view.scale
  return { x, y }
}
