import { formatInt } from '../game/math'
import { canReboot, hasPerk, pendingWeights, PERKS } from '../game/prestige'
import type { SaveState } from '../game/state'
import { rememberOpener } from './dialog'
import { t, type Lang } from '../i18n'

export function jokeLine(lang: Lang, reboots: number): string {
  const keys = ['joke1', 'joke2', 'joke3', 'joke4']
  return t(lang, keys[Math.abs(reboots) % keys.length])
}

export function syncPrestigeButtons(save: SaveState): void {
  const lang = save.lang
  const reboot = document.getElementById('rebootBtn') as HTMLButtonElement | null
  const shop = document.getElementById('weightsBtn') as HTMLButtonElement | null
  const win = document.getElementById('winReboot') as HTMLButtonElement | null
  const open = canReboot(save)
  if (reboot) {
    reboot.hidden = !open
    reboot.textContent = t(lang, 'reboot')
  }
  if (shop) {
    shop.hidden = save.meta.weightsTotal <= 0 && !open
    shop.textContent = t(lang, 'weightsShop')
  }
  if (win) {
    win.hidden = !open
    win.textContent = t(lang, 'reboot')
  }
}

export function openRebootAsk(save: SaveState, opener = 'rebootBtn'): void {
  const lang = save.lang
  const dialog = document.getElementById('dialog') as HTMLDialogElement
  const title = document.getElementById('dialogTitle')
  const content = document.getElementById('dialogContent')
  const close = document.getElementById('closeDialog')
  if (title) title.textContent = t(lang, 'reboot')
  if (close) close.textContent = t(lang, 'rebootCancel')
  const box = document.createElement('div')
  box.className = 'reboot-card'
  box.id = 'rebootCard'
  const joke = document.createElement('p')
  joke.className = 'reboot-joke'
  joke.id = 'rebootJoke'
  joke.textContent = jokeLine(lang, save.meta.reboots)
  const ask = document.createElement('p')
  ask.textContent = t(lang, 'rebootAsk')
  const gain = document.createElement('p')
  gain.id = 'rebootGain'
  gain.textContent = t(lang, 'weightsGain').split('{n}').join(formatInt(pendingWeights(save), lang))
  const go = document.createElement('button')
  go.type = 'button'
  go.className = 'reboot-go big'
  go.id = 'rebootConfirm'
  go.textContent = t(lang, 'rebootGo')
  box.append(joke, ask, gain, go)
  content?.replaceChildren(box)
  dialog.showModal()
  rememberOpener(opener)
  close?.focus()
}

export function openWeights(save: SaveState, onBuy: (bit: number) => void): void {
  const lang = save.lang
  const dialog = document.getElementById('dialog') as HTMLDialogElement
  const title = document.getElementById('dialogTitle')
  const content = document.getElementById('dialogContent')
  const close = document.getElementById('closeDialog')
  if (title) title.textContent = t(lang, 'weightsShop')
  if (close) close.textContent = t(lang, 'close')
  const box = document.createElement('div')
  box.className = 'weights-shop'
  box.id = 'weightsShop'
  const have = document.createElement('p')
  have.id = 'weightsHave'
  have.textContent = t(lang, 'weightsHave').split('{n}').join(formatInt(save.meta.weights, lang))
  const bonus = document.createElement('p')
  bonus.textContent = t(lang, 'weightsBonus')
  const list = document.createElement('ul')
  list.className = 'perk-list'
  for (const perk of PERKS) {
    const li = document.createElement('li')
    const name = document.createElement('strong')
    name.textContent = t(lang, perk.id)
    const blurb = document.createElement('span')
    blurb.textContent = t(lang, perk.id + 's')
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.dataset.perk = String(perk.bit)
    const owned = hasPerk(save.meta.perks, perk.bit)
    btn.textContent = owned ? t(lang, 'perkOwned') : t(lang, 'perkBuy').split('{n}').join(String(perk.cost))
    btn.disabled = owned || save.meta.weights < perk.cost
    btn.addEventListener('click', () => onBuy(perk.bit))
    li.append(name, blurb, btn)
    list.append(li)
  }
  box.append(have, bonus, list)
  content?.replaceChildren(box)
  if (!dialog.open) dialog.showModal()
  rememberOpener('weightsBtn')
}
