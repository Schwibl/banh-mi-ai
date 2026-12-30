const MAX = 18
const RAINBOW = ['#AD2340', '#9C4300', '#765600', '#176B3A', '#175DA5', '#7136A5']

export type PopupPool = {
  nodes: HTMLDivElement[]
  life: Float32Array
  x: Float32Array
  y: Float32Array
  rot: Float32Array
  delay: Float32Array
  layer: HTMLElement
  goldLayer: HTMLElement
}

export function createPopups(layer: HTMLElement, goldLayer: HTMLElement): PopupPool {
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
    delay: new Float32Array(MAX),
    layer,
    goldLayer
  }
}

function paintLetter(text: string, index: number, slot: number): HTMLSpanElement {
  const sp = document.createElement('span')
  sp.textContent = text
  sp.style.setProperty('--c', RAINBOW[(slot + index) % RAINBOW.length])
  return sp
}

export function paintPopup(el: HTMLDivElement, text: string, index: number, wrap: boolean, pool?: PopupPool, gold = false): void {
  el.replaceChildren()
  el.classList.toggle('popup--wrap', wrap)
  if (pool) (gold ? pool.goldLayer : pool.layer).append(el)
  if (!wrap) {
    const chars = [...text]
    for (let i = 0; i < chars.length; i++) el.append(paintLetter(chars[i], index, i))
    return
  }
  const words = text.split(' ')
  let slot = 0
  for (let w = 0; w < words.length; w++) {
    if (w > 0) el.append(document.createTextNode(' '))
    const word = document.createElement('span')
    word.className = 'popup-word'
    const chars = [...words[w]]
    for (let i = 0; i < chars.length; i++) {
      word.append(paintLetter(chars[i], index, slot))
      slot++
    }
    el.append(word)
  }
}

function clampCenter(pos: number, low: number, high: number, size: number): number {
  if (low + high >= size) return size / 2
  return Math.max(low, Math.min(size - high, pos))
}

export function spawnPopup(pool: PopupPool, text: string, x: number, y: number, w: number, h: number, index: number, delay: number, wrap = false, gold = false, crit = false, steady = false): void {
  let slot = 0
  let oldest = -1
  for (let i = 0; i < MAX; i++) {
    if (pool.nodes[i].hidden) { slot = i; break }
    if (pool.life[i] > oldest) { oldest = pool.life[i]; slot = i }
  }
  const el = pool.nodes[slot]
  let useWrap = wrap
  paintPopup(el, text, index, useWrap, pool, gold || crit)
  el.classList.toggle('popup--crit', crit)
  if (crit) pool.goldLayer.append(el)
  el.hidden = false
  if (!useWrap && text.includes(' ') && el.offsetWidth * 1.15 > w - 16) {
    useWrap = true
    paintPopup(el, text, index, true, pool, gold || crit)
  }
  let live = 0
  for (let i = 0; i < MAX; i++) if (!pool.nodes[i].hidden) live++
  const step = (live - 1 + 6) % 6
  const jx = crit || steady ? 0 : ((step % 3) - 1) * 26 + (Math.random() - 0.5) * 6
  const jy = crit || steady ? 0 : step * 28 + (Math.random() - 0.5) * 4
  const rot = [-9, 7, -4, 10, -6, 4][index % 6]
  const rad = Math.abs(rot) * Math.PI / 180
  const boxW = el.offsetWidth * 1.15
  const boxH = el.offsetHeight * 1.15
  const halfW = (Math.abs(boxW * Math.cos(rad)) + Math.abs(boxH * Math.sin(rad))) / 2 + 4
  const halfH = (Math.abs(boxW * Math.sin(rad)) + Math.abs(boxH * Math.cos(rad))) / 2 + 4
  pool.x[slot] = clampCenter(x + jx, halfW, halfW, w)
  pool.y[slot] = clampCenter(y - jy, halfH + 42, halfH, h)
  pool.rot[slot] = rot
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
