import { countAch } from '../game/achievements'
import { milkBonusPct } from '../game/ach-milk'
import { formatInt, formatPct, formatPlayTime, formatTime } from '../game/math'
import type { SaveState } from '../game/state'
import { rememberOpener } from './dialog'
import { t, type Lang } from '../i18n'

function row(label: string, value: string): HTMLLIElement {
  const li = document.createElement('li')
  const name = document.createElement('span')
  name.textContent = label
  const strong = document.createElement('strong')
  strong.textContent = value
  li.append(name, strong)
  return li
}

export function openStats(save: SaveState): void {
  const lang = save.lang
  const dialog = document.getElementById('dialog') as HTMLDialogElement
  const title = document.getElementById('dialogTitle')
  const content = document.getElementById('dialogContent')
  const close = document.getElementById('closeDialog')
  if (title) title.textContent = t(lang, 'stats')
  if (close) close.textContent = t(lang, 'close')
  const list = document.createElement('ul')
  list.className = 'stat-list'
  list.id = 'statList'
  const none = t(lang, 'statNone')
  const meta = save.meta
  list.append(
    row(t(lang, 'statLifetime'), formatInt(meta.lifetime, lang)),
    row(t(lang, 'statClicks'), formatInt(meta.clicks, lang)),
    row(t(lang, 'statPlay'), formatPlayTime(meta.playMs)),
    row(t(lang, 'statGoldens'), formatInt(meta.goldens, lang)),
    row(t(lang, 'statReboots'), formatInt(meta.reboots, lang)),
    row(t(lang, 'statWeights'), formatInt(meta.weightsTotal, lang)),
    row(t(lang, 'statBest'), meta.bestRunMs > 0 ? formatTime(meta.bestRunMs) : none),
    row(t(lang, 'statFast'), meta.fastestLevelMs > 0 ? formatTime(meta.fastestLevelMs) : none),
    row(t(lang, 'statMilk'), t(lang, 'statMilkVal').split('{n}').join(formatPct(milkBonusPct(countAch({ lo: save.achievements, hi: save.achHi })), lang)))
  )
  content?.replaceChildren(list)
  dialog.showModal()
  rememberOpener('statsBtn')
}

export function syncStatsButton(lang: Lang): void {
  const btn = document.getElementById('statsBtn')
  if (btn) btn.textContent = t(lang, 'stats')
}
