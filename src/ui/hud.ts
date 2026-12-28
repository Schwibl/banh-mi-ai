import { formatInt } from '../game/math'
import { currentRate, levelProgress } from '../game/progression'
import { targetOf } from '../game/levels'
import type { RunState } from '../game/state'
import { levelLabel, t, type Lang } from '../i18n'

let shown = 0

export function renderHud(lang: Lang, run: RunState, now: number, bakedPct: number): void {
  const rate = currentRate(run, now)
  const target = targetOf(run.level)
  const p = levelProgress(run, now)
  shown += (p - shown) * 0.18
  const total = document.getElementById('total')
  const rateEl = document.getElementById('rate')
  const targetEl = document.getElementById('target')
  const fill = document.getElementById('progressFill')
  const bar = document.getElementById('progress')
  const levelOf = document.getElementById('levelOf')
  const baked = document.getElementById('bakedPct')
  if (total) total.textContent = formatInt(run.total, lang)
  if (rateEl) rateEl.textContent = formatInt(rate, lang) + ' ' + t(lang, 'perSec')
  if (targetEl) targetEl.textContent = t(lang, 'target') + ': ' + formatInt(target, lang) + t(lang, 'rate')
  if (levelOf) levelOf.textContent = levelLabel(lang, run.level)
  if (baked) baked.textContent = t(lang, 'banhmified') + ': ' + Math.round(bakedPct) + '%'
  if (fill) fill.style.transform = 'scaleX(' + shown + ')'
  if (bar) {
    bar.setAttribute('aria-valuenow', String(Math.round(shown * 100)))
    bar.setAttribute('aria-label', t(lang, 'progress'))
  }
}
