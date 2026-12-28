import { formatInt } from '../game/math'
import { currentRate, levelProgress } from '../game/progression'
import { targetOf } from '../game/levels'
import type { RunState } from '../game/state'
import { t, type Lang } from '../i18n'

export function renderHud(lang: Lang, run: RunState, now: number): void {
  const rate = currentRate(run, now)
  const target = targetOf(run.level)
  const p = levelProgress(run, now)
  const total = document.getElementById('total')
  const rateEl = document.getElementById('rate')
  const targetEl = document.getElementById('target')
  const fill = document.getElementById('progressFill')
  const bar = document.getElementById('progress')
  if (total) total.textContent = formatInt(run.total, lang)
  if (rateEl) rateEl.textContent = formatInt(rate, lang) + ' ' + t(lang, 'perSec')
  if (targetEl) targetEl.textContent = t(lang, 'target') + ': ' + formatInt(target, lang) + t(lang, 'rate')
  if (fill) fill.style.transform = 'scaleX(' + p + ')'
  if (bar) {
    bar.setAttribute('aria-valuenow', String(Math.round(p * 100)))
    bar.setAttribute('aria-label', t(lang, 'progress'))
  }
}
