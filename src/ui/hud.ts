import { formatInt } from '../game/math'
import { currentRate, levelProgress, quotaProgress } from '../game/progression'
import { quotaOf, targetOf } from '../game/levels'
import type { RunState } from '../game/state'
import { levelLabel, t, type Lang } from '../i18n'

let shownRate = 0
let shownQuota = 0

export function renderHud(lang: Lang, run: RunState, now: number, bakedPct: number): void {
  const rate = currentRate(run, now)
  const target = targetOf(run.level)
  const quota = quotaOf(run.level)
  const rateP = levelProgress(run, now)
  const quotaP = quotaProgress(run)
  shownRate += (rateP - shownRate) * 0.18
  shownQuota += (quotaP - shownQuota) * 0.18
  const total = document.getElementById('total')
  const rateEl = document.getElementById('rate')
  const targetEl = document.getElementById('target')
  const quotaEl = document.getElementById('quota')
  const fill = document.getElementById('progressFill')
  const quotaFill = document.getElementById('quotaFill')
  const bar = document.getElementById('progress')
  const quotaBar = document.getElementById('quotaBar')
  const levelOf = document.getElementById('levelOf')
  const baked = document.getElementById('bakedPct')
  if (total) total.textContent = formatInt(run.total, lang)
  if (rateEl) rateEl.textContent = formatInt(rate, lang) + ' ' + t(lang, 'perSec')
  if (targetEl) targetEl.textContent = t(lang, 'target') + ': ' + formatInt(target, lang) + t(lang, 'rate')
  if (quotaEl) quotaEl.textContent = t(lang, 'quota') + ': ' + formatInt(run.levelEarned, lang) + ' / ' + formatInt(quota, lang)
  if (levelOf) levelOf.textContent = levelLabel(lang, run.level)
  if (baked) baked.textContent = t(lang, 'banhmified') + ': ' + Math.round(bakedPct) + '%'
  if (fill) fill.style.transform = 'scaleX(' + shownRate + ')'
  if (quotaFill) quotaFill.style.transform = 'scaleX(' + shownQuota + ')'
  if (bar) {
    bar.setAttribute('aria-valuenow', String(Math.round(shownRate * 100)))
    bar.setAttribute('aria-label', t(lang, 'progress'))
  }
  if (quotaBar) {
    quotaBar.setAttribute('aria-valuenow', String(Math.round(shownQuota * 100)))
    quotaBar.setAttribute('aria-label', t(lang, 'quotaProgress'))
  }
}
