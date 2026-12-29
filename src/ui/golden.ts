import { t, type Lang } from '../i18n'
import type { RunState } from '../game/state'

export function goldenArt(): string {
  return '<svg viewBox="0 0 80 56" aria-hidden="true"><ellipse cx="40" cy="32" rx="30" ry="16" fill="#F5C542"/><ellipse cx="40" cy="26" rx="26" ry="13" fill="#FFE27A"/><path d="M22 26Q40 36 58 26" fill="none" stroke="#BDE5A8" stroke-width="5"/><circle cx="32" cy="24" r="2.4" fill="#4A3728"/><circle cx="48" cy="24" r="2.4" fill="#4A3728"/><path d="M34 32Q40 38 46 32" fill="none" stroke="#4A3728" stroke-width="2"/><path d="M14 10L18 18L26 20L18 22L14 30L10 22L2 20L10 18Z" fill="#FFF4B0"/><path d="M66 8L69 14L76 16L69 18L66 24L63 18L56 16L63 14Z" fill="#FFF4B0"/></svg>'
}

let goldenBtn: HTMLButtonElement | null = null
let lastLive = false
let lastX = -1
let lastY = -1
let lastCalm = false
let lastLang = ''

export function syncGolden(lang: Lang, run: RunState, reduced: boolean): void {
  if (!goldenBtn) goldenBtn = document.getElementById('goldenBanh') as HTMLButtonElement | null
  const btn = goldenBtn
  if (!btn) return
  const live = run.goldenLifeMs > 0
  if (btn.hidden === live) btn.hidden = !live
  if (lastLang !== lang) {
    btn.setAttribute('aria-label', t(lang, 'goldenName'))
    lastLang = lang
  }
  if (lastCalm !== reduced) {
    btn.classList.toggle('golden-banh--calm', reduced)
    lastCalm = reduced
  }
  if (!live) {
    lastLive = false
    return
  }
  if (!lastLive || lastX !== run.goldenX) {
    btn.style.left = run.goldenX + '%'
    lastX = run.goldenX
  }
  if (!lastLive || lastY !== run.goldenY) {
    btn.style.top = run.goldenY + '%'
    lastY = run.goldenY
  }
  lastLive = true
}

export function mountGolden(scene: HTMLElement): void {
  if (document.getElementById('goldenBanh')) return
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.id = 'goldenBanh'
  btn.className = 'golden-banh'
  btn.hidden = true
  btn.innerHTML = goldenArt()
  scene.append(btn)
  goldenBtn = btn
}
