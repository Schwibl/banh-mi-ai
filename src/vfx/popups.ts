const MAX = 18
const RAINBOW = ['#AD2340', '#9C4300', '#765600', '#176B3A', '#175DA5', '#7136A5']

export type PopupPool = {
  nodes: HTMLDivElement[]
  life: Float32Array
  x: Float32Array
  y: Float32Array
  rot: Float32Array
  delay: Float32Array
}

export function createPopups(layer: HTMLElement): PopupPool {
  const nodes: HTMLDivElement[] = []
  for (let i = 0; i < MAX; i++) {
    const el = document.createElement('div')
    el.className = 'popup'
    el.hidden = true
    layer.append(el)
    nodes.push(el)
  }
  return {
    nodes,
    life: new Float32Array(MAX),
    x: new Float32Array(MAX),
    y: new Float32Array(MAX),
    rot: new Float32Array(MAX),
    delay: new Float32Array(MAX)
  }
}

function paintWord(el: HTMLDivElement, text: string, index: number): void {
  el.replaceChildren()
  const chars = [...text]
  for (let i = 0; i < chars.length; i++) {
    const sp = document.createElement('span')
    sp.textContent = chars[i]
    sp.style.setProperty('--c', RAINBOW[(i + index) % RAINBOW.length])
    el.append(sp)
  }
}

export function spawnPopup(pool: PopupPool, text: string, x: number, y: number, w: number, h: number, index: number, delay: number): void {
  let slot = 0
  let oldest = -1
  for (let i = 0; i < MAX; i++) {
    if (pool.nodes[i].hidden) { slot = i; break }
    if (pool.life[i] > oldest) { oldest = pool.life[i]; slot = i }
  }
  const el = pool.nodes[slot]
  paintWord(el, text, index)
  el.hidden = false
  const half = 70
  let live = 0
  for (let i = 0; i < MAX; i++) if (!pool.nodes[i].hidden) live++
  const step = (live - 1 + 6) % 6
  const jx = ((step % 3) - 1) * 26 + (Math.random() - 0.5) * 6
  const jy = step * 28 + (Math.random() - 0.5) * 4
  pool.x[slot] = Math.max(half, Math.min(w - half, x + jx))
  pool.y[slot] = Math.max(28, Math.min(h - 28, y - jy))
  pool.rot[slot] = [-9, 7, -4, 10, -6, 4][index % 6]
  pool.life[slot] = 0
  pool.delay[slot] = delay
}

export function stepPopups(pool: PopupPool, dt: number, reduced: boolean): void {
  for (let i = 0; i < MAX; i++) {
    const el = pool.nodes[i]
    if (el.hidden) continue
    if (pool.delay[i] > 0) {
      pool.delay[i] -= dt
      el.style.opacity = '0'
      continue
    }
    pool.life[i] += dt
    const t = pool.life[i] / 1.6
    if (t >= 1) {
      el.hidden = true
      continue
    }
    el.style.left = pool.x[i] + 'px'
    el.style.top = pool.y[i] + 'px'
    if (reduced) {
      el.style.opacity = t < 0.12 ? String(t / 0.12) : t > 0.8 ? String((1 - t) / 0.2) : '1'
      el.style.transform = 'none'
    } else {
      const scale = t < 0.14 ? 0.3 + 0.85 * (t / 0.14) : t < 0.25 ? 1.15 - 0.15 * ((t - 0.14) / 0.11) : 1
      const drift = t * 42
      el.style.opacity = t > 0.75 ? String((1 - t) / 0.25) : '1'
      el.style.transform = 'translateY(' + (-drift) + 'px) scale(' + scale + ') rotate(' + pool.rot[i] + 'deg)'
    }
  }
}

export function clearPopups(pool: PopupPool): void {
  for (let i = 0; i < MAX; i++) pool.nodes[i].hidden = true
}
