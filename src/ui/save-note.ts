import { currentSaveReadable, persistSave } from '../game/storage'
import { releaseSave, saveIsHeld } from '../game/save-extra'
import { t } from '../i18n'
import { rememberOpener } from './dialog'
import type { AppModel } from '../app/model'
import { showScreen, syncChrome } from '../app/flow'

function focusNext(): void {
  document.getElementById('newGameBtn')?.focus()
}

function reloadIfReadable(model: AppModel): boolean {
  if (!saveIsHeld()) return false
  if (!currentSaveReadable(model.save.reduced, Date.now())) return false
  location.reload()
  return true
}

export function openSaveAsk(model: AppModel): void {
  const lang = model.save.lang
  const dialog = document.getElementById('dialog') as HTMLDialogElement
  const title = document.getElementById('dialogTitle')
  const content = document.getElementById('dialogContent')
  const close = document.getElementById('closeDialog')
  if (title) title.textContent = t(lang, 'newGame')
  if (close) close.textContent = t(lang, 'saveAskWait')
  const box = document.createElement('div')
  box.className = 'save-ask'
  box.id = 'saveAsk'
  const ask = document.createElement('p')
  ask.textContent = t(lang, 'saveAsk')
  const go = document.createElement('button')
  go.type = 'button'
  go.className = 'primary big'
  go.id = 'saveAskGo'
  go.textContent = t(lang, 'saveAskGo')
  go.addEventListener('click', () => {
    dialog.close()
    queueMicrotask(() => {
      if (reloadIfReadable(model)) return
      showScreen(model, 'name')
      document.getElementById('nameInput')?.focus()
    })
  })
  box.append(ask, go)
  content?.replaceChildren(box)
  dialog.showModal()
  rememberOpener('newGameBtn')
  close?.focus()
}

export function wireSaveNote(model: AppModel): void {
  document.getElementById('saveFreshBtn')?.addEventListener('click', () => {
    if (reloadIfReadable(model)) return
    releaseSave()
    persistSave(model.save, true)
    model.saveWait = false
    syncChrome(model)
    focusNext()
  })
  document.getElementById('saveWaitBtn')?.addEventListener('click', () => {
    model.saveWait = true
    syncChrome(model)
    focusNext()
  })
  document.getElementById('newGameBtn')?.addEventListener('click', () => {
    if (reloadIfReadable(model)) return
    if (saveIsHeld()) {
      openSaveAsk(model)
      return
    }
    showScreen(model, 'name')
    document.getElementById('nameInput')?.focus()
  })
}
