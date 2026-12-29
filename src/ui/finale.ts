import { finaleLine, t, type Lang } from '../i18n'

const STEPS = ['total', 'progressWrap', 'shop', 'sceneTools', 'scene']
let timers: number[] = []
let active = false
let skip: (() => void) | null = null

export function finaleActive(): boolean {
  return active
}

export function startFinale(lang: Lang, done: () => void): void {
  stopFinale()
  active = true
  skip = () => finish(done)
  paintFinale(lang, 1)
  bindSkip()
  for (let i = 0; i < STEPS.length; i++) {
    timers.push(window.setTimeout(() => fadeStep(i), 400 + i * 700))
  }
  timers.push(window.setTimeout(() => paintFinale(lang, 2), 4200))
  timers.push(window.setTimeout(() => paintFinale(lang, 3), 5600))
  timers.push(window.setTimeout(() => finish(done), 7200))
}

export function refreshFinale(lang: Lang): void {
  if (!active) return
  const host = document.getElementById('finale')
  const line = host?.dataset.slot
  paintFinale(lang, line === '2' ? 2 : line === '3' ? 3 : 1)
}

function fadeStep(i: number): void {
  const id = STEPS[i]
  const node = id === 'total'
    ? document.querySelector('.total')
    : id === 'progressWrap'
      ? document.querySelector('.progress-panel')
      : id === 'shop'
        ? document.getElementById('shop')
        : id === 'sceneTools'
          ? document.querySelector('.scene-toolbar')
          : document.getElementById('scene')
  node?.classList.add('finale-fade')
}

function paintFinale(lang: Lang, slot: 1 | 2 | 3): void {
  let host = document.getElementById('finale')
  if (!host) {
    host = document.createElement('div')
    host.id = 'finale'
    host.className = 'finale'
    document.getElementById('play')?.append(host)
  }
  host.dataset.slot = String(slot)
  host.replaceChildren()
  const eye = document.createElement('small')
  eye.textContent = t(lang, 'logEye')
  const text = document.createElement('strong')
  text.textContent = finaleLine(lang, slot)
  const hint = document.createElement('span')
  hint.textContent = t(lang, 'finaleSkip')
  host.append(eye, text, hint)
  host.hidden = false
}

function bindSkip(): void {
  window.addEventListener('pointerdown', onSkip, true)
  window.addEventListener('keydown', onSkip, true)
}

function onSkip(ev: Event): void {
  if (!active) return
  ev.preventDefault()
  skip?.()
}

function finish(done: () => void): void {
  if (!active) return
  stopFinale()
  done()
}

export function stopFinale(): void {
  active = false
  skip = null
  for (const id of timers) window.clearTimeout(id)
  timers = []
  window.removeEventListener('pointerdown', onSkip, true)
  window.removeEventListener('keydown', onSkip, true)
  document.querySelectorAll('.finale-fade').forEach((n) => n.classList.remove('finale-fade'))
  const host = document.getElementById('finale')
  if (host) host.hidden = true
}
