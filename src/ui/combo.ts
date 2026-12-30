import { comboMul, decayCombo } from '../game/combo'
import type { RunState } from '../game/state'
import { t, type Lang } from '../i18n'

let shown = 0
let hideAt = 0

export function renderCombo(lang: Lang, run: RunState, now: number, reduced: boolean): void {
  decayCombo(run, now)
  const badge = document.getElementById('comboBadge')
  if (!badge) return
  const count = document.getElementById('comboCount')
  const mul = document.getElementById('comboMul')
  const live = run.combo > 0
  badge.classList.toggle('combo-badge--calm', reduced)
  if (live) {
    hideAt = 0
    badge.classList.remove('combo-badge--idle')
    badge.setAttribute('aria-hidden', 'false')
    badge.classList.remove('combo-badge--gone')
    const text = comboMul(run.combo)
    const shownMul = lang === 'ru' ? text.toFixed(2).split('.').join(',') : text.toFixed(2)
    if (count) count.textContent = String(run.combo)
    if (mul) mul.textContent = 'x' + shownMul
    badge.setAttribute('aria-label', t(lang, 'combo') + ' ' + run.combo + ' x' + shownMul)
    if (run.combo > shown && !reduced) {
      badge.classList.remove('combo-badge--up')
      void badge.offsetWidth
      badge.classList.add('combo-badge--up')
    }
  } else if (shown > 0) {
    hideAt = now + 160
    badge.classList.remove('combo-badge--idle')
    badge.classList.add('combo-badge--gone')
  } else if (hideAt > 0 && now < hideAt) {
    badge.classList.remove('combo-badge--idle')
  } else {
    hideAt = 0
    badge.classList.add('combo-badge--idle')
    badge.setAttribute('aria-hidden', 'true')
    badge.classList.remove('combo-badge--gone')
  }
  shown = run.combo
}
