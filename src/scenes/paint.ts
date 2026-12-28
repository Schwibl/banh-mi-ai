function tiles(ctx: CanvasRenderingContext2D, w: number, h: number, a: string, b: string, size: number): void {
  ctx.fillStyle = a
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = b
  for (let y = 0; y < h; y += size) {
    for (let x = 0; x < w; x += size) {
      if (((x / size) + (y / size)) % 2 === 0) ctx.fillRect(x, y, size, size)
    }
  }
}

function cosmos(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = '#EDE3FA'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#F8E5ED'
  ctx.beginPath()
  ctx.ellipse(w * 0.15, h * 0.2, w * 0.4, h * 0.45, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#FFE8D6'
  ctx.beginPath()
  ctx.ellipse(w * 0.85, h * 0.8, w * 0.45, h * 0.5, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#FFF8EC'
  for (let i = 0; i < 80; i++) {
    const x = ((i * 97) % w)
    const y = ((i * 53) % h)
    ctx.beginPath()
    ctx.arc(x, y, 1.5 + (i % 3), 0, Math.PI * 2)
    ctx.fill()
  }
}

function awning(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const n = 12
  const step = w / n
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = i % 2 ? '#FFF8EC' : '#F5B8C5'
    ctx.beginPath()
    ctx.moveTo(i * step, 0)
    ctx.lineTo((i + 1) * step, 0)
    ctx.lineTo((i + 1) * step, h - 25)
    ctx.quadraticCurveTo((i + 1) * step, h + 8, i * step + step / 2, h + 8)
    ctx.quadraticCurveTo(i * step, h + 8, i * step, h - 25)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = '#4A3728'
    ctx.lineWidth = 3
    ctx.stroke()
  }
}

export function paintBg(ctx: CanvasRenderingContext2D, bg: string, w: number, h: number, destruction: number): void {
  if (bg === 'kitchen') {
    tiles(ctx, w, h, '#E8F8F0', '#DDF2E7', 80)
    ctx.fillStyle = '#F8DFBA'
    roundRect(ctx, 30, 88, w - 76, h - 250, 42)
    ctx.fill()
    ctx.strokeStyle = '#4A3728'
    ctx.lineWidth = 3
    ctx.stroke()
    ctx.fillStyle = '#FFEFD3'
    roundRect(ctx, 49, 107, w - 114, h - 290, 30)
    ctx.fill()
    awning(ctx, w, 92)
    return
  }
  if (bg === 'sidewalk' || bg === 'market' || bg === 'block' || bg === 'avenue' || bg === 'street' || bg === 'hood' || bg === 'city') {
    ctx.fillStyle = destruction > 0.5 ? '#F3E2C4' : '#DDF2D5'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = destruction > 0.4 ? '#F5D49B' : '#E4D9E8'
    ctx.fillRect(0, h * 0.34, w, h * 0.34)
    ctx.fillStyle = '#FFF8EC'
    for (let x = 20; x < w; x += 120) ctx.fillRect(x, h * 0.5, 65, 10)
    return
  }
  if (bg === 'region' || bg === 'country' || bg === 'continent') {
    ctx.fillStyle = destruction > 0.45 ? '#F5D49B' : '#DDF2D5'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = destruction > 0.5 ? '#E8AC62' : '#C9E8F2'
    ctx.fillRect(0, h * 0.62, w, h * 0.38)
    return
  }
  if (bg === 'ocean') {
    ctx.fillStyle = destruction > 0.5 ? '#F5D49B' : '#B9E2EF'
    ctx.fillRect(0, 0, w, h)
    return
  }
  cosmos(ctx, w, h)
  if (bg === 'galaxy' || bg === 'arm') {
    ctx.strokeStyle = '#FFF8EC'
    ctx.globalAlpha = 0.65
    ctx.lineWidth = 70
    for (let arm = 0; arm < 3; arm++) {
      ctx.beginPath()
      for (let i = 0; i <= 40; i++) {
        const t = i / 40
        const a = arm * Math.PI * 2 / 3 + t * Math.PI * 1.65
        const x = w / 2 + Math.cos(a) * w * 0.42 * (0.12 + 0.88 * t)
        const y = h / 2 + Math.sin(a) * h * 0.4 * (0.12 + 0.88 * t)
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
    }
    ctx.globalAlpha = 1
  }
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}
