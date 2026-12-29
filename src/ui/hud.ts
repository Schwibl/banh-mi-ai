import { formatInt } from '../game/math'
import { currentRate, gateRate, levelProgress, quotaProgress } from '../game/progression'
import { quotaOf, targetOf } from '../game/levels'
import type { RunState } from '../game/state'
import { levelLabel, t, type Lang } from '../i18n'

let shownRate = 0
let shownQuota = 0

export function renderHud(lang: Lang, run: RunState, now: number, bakedPct: number): void {
  const rate = gateRate(run, now)
  const live = currentRate(run, now)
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
  const boost = document.getElementById('boostChip')
  if (total) total.textContent = formatInt(run.total, lang)
  if (rateEl) rateEl.textContent = formatInt(rate, lang) + ' ' + t(lang, 'perSec')
  if (targetEl) targetEl.textContent = t(lang, 'target') + ': ' + formatInt(target, lang) + t(lang, 'rate')
  const shown = Math.min(run.levelEarned, quota)
  if (quotaEl) quotaEl.textContent = t(lang, 'quota') + ': ' + formatInt(shown, lang) + ' / ' + formatInt(quota, lang)
  const hint = document.getElementById('quotaHint')
  if (hint) {
    const wait = run.levelEarned >= quota && rate < target
    hint.hidden = !wait
    hint.textContent = wait ? t(lang, 'quotaHint') : ''
  }
  if (levelOf) levelOf.textContent = levelLabel(lang, run.level)
  if (baked) baked.textContent = t(lang, 'banhmified') + ': ' + Math.round(bakedPct) + '%'
  if (boost) {
    if (live > 0 && run.frenzyLeft > 0) {
      boost.hidden = false
      boost.textContent = t(lang, 'boostFrenzy').split('{n}').join(String(Math.ceil(run.frenzyLeft / 1000))) + ' ' + formatInt(live, lang) + t(lang, 'rate')
    } else if (live > 0 && run.stormLeft > 0) {
      boost.hidden = false
      boost.textContent = t(lang, 'boostStorm').split('{n}').join(String(Math.ceil(run.stormLeft / 1000))) + ' ' + formatInt(live, lang) + t(lang, 'rate')
    } else boost.hidden = true
  }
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

export function syncSlowHint(lang: Lang, run: RunState): void {
  const hint = document.getElementById('slowHint')
  if (!hint) return
  let owned = 0
  for (let i = 0; i < run.upgrades.length; i++) owned += run.upgrades[i]
  const show = run.level === 1 && run.elapsedMs >= 25000 && owned === 0 && run.recipes === 0 && run.levelEarned < quotaOf(1) * 0.5
  hint.hidden = !show
  if (show) hint.textContent = t(lang, 'slowHint')
}
