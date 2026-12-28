const MAX = 160
const COLORS = ['#F5C982', '#FFADC0', '#CDB9EB', '#BDE5A8', '#C9E8F2', '#FFE99C']

export type ParticlePool = {
  x: Float32Array
  y: Float32Array
  vx: Float32Array
  vy: Float32Array
  life: Float32Array
  max: Float32Array
  size: Float32Array
  rot: Float32Array
  spin: Float32Array
  star: Uint8Array
  color: Uint8Array
  alive: Uint8Array
  cursor: number
}

export function createParticles(): ParticlePool {
  return {
    x: new Float32Array(MAX),
    y: new Float32Array(MAX),
    vx: new Float32Array(MAX),
    vy: new Float32Array(MAX),
    life: new Float32Array(MAX),
    max: new Float32Array(MAX),
    size: new Float32Array(MAX),
    rot: new Float32Array(MAX),
    spin: new Float32Array(MAX),
    star: new Uint8Array(MAX),
    color: new Uint8Array(MAX),
    alive: new Uint8Array(MAX),
    cursor: 0
  }
}

export function spawnParticle(p: ParticlePool, x: number, y: number, mobile: boolean, star: boolean): void {
  const i = p.cursor
  p.cursor = (p.cursor + 1) % MAX
  const a = Math.random() * Math.PI * 2
  const dist = (mobile ? 45 : 70) + Math.random() * (mobile ? 90 : 180)
  p.x[i] = x
  p.y[i] = y
  p.vx[i] = Math.cos(a) * dist
  p.vy[i] = Math.sin(a) * dist - 25
  p.life[i] = 0
  p.max[i] = 0.9 + Math.random() * 0.5
  p.size[i] = star ? 22 : 12
  p.rot[i] = 0
  p.spin[i] = 4 + Math.random() * 4
  p.star[i] = star ? 1 : 0
  p.color[i] = i % 6
  p.alive[i] = 1
}

export function burstParticles(p: ParticlePool, x: number, y: number, count: number, mobile: boolean): void {
  for (let i = 0; i < count; i++) spawnParticle(p, x, y, mobile, i % 3 === 0)
}

export function stepParticles(p: ParticlePool, dt: number): void {
  for (let i = 0; i < MAX; i++) {
    if (!p.alive[i]) continue
    p.life[i] += dt
    if (p.life[i] >= p.max[i]) p.alive[i] = 0
  }
}

export function drawParticles(ctx: CanvasRenderingContext2D, p: ParticlePool): void {
  for (let i = 0; i < MAX; i++) {
    if (!p.alive[i]) continue
    const t = p.life[i] / p.max[i]
    const x = p.x[i] + p.vx[i] * t
    const y = p.y[i] + p.vy[i] * t + 40 * t * t
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(p.rot[i] + p.spin[i] * t)
    ctx.globalAlpha = t < 0.65 ? 1 : 1 - (t - 0.65) / 0.35
    ctx.fillStyle = COLORS[p.color[i]]
    ctx.strokeStyle = '#4A3728'
    ctx.lineWidth = 2
    if (p.star[i]) {
      ctx.beginPath()
      for (let k = 0; k < 10; k++) {
        const a = -Math.PI / 2 + k * Math.PI / 5
        const r = k % 2 ? 5 : 11
        const px = Math.cos(a) * r
        const py = Math.sin(a) * r
        if (k === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
    } else {
      ctx.beginPath()
      ctx.roundRect(-6, -6, 12, 12, 4)
      ctx.fill()
      ctx.stroke()
    }
    ctx.restore()
  }
}

export function clearParticles(p: ParticlePool): void {
  p.alive.fill(0)
}
