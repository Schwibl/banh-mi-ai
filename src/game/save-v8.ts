import { crc32 } from './crc'
import { fromBase64Url, Reader, toBase64Url } from './codec-bytes'
import { decodeSave, encodeSave, SAVE_VERSION } from './save-codec'
import { META_BYTES, META_BYTES_OLD, META_BYTES_V8, readMeta, readMetaOld, readMetaV8, writeMeta } from './save-meta'
import { emptyMeta } from './meta'
import { quotaOf } from './levels'
import type { SaveState } from './state'
import { Writer } from './codec-bytes'
import { grantStarter } from './prestige'
import { syncStats } from './stats'

export const SAVE_VERSION_V8 = 8

function packBody(body: Uint8Array): string {
  const out = new Uint8Array(body.length + 4)
  out.set(body, 0)
  const crc = crc32(body)
  out[body.length] = crc & 255
  out[body.length + 1] = (crc >>> 8) & 255
  out[body.length + 2] = (crc >>> 16) & 255
  out[body.length + 3] = (crc >>> 24) & 255
  return toBase64Url(out)
}

function bindPrestige(save: SaveState): void {
  save.run.weights = save.meta.weightsTotal
  save.run.perks = save.meta.perks
  save.run.keptRecipes = save.meta.keptRecipes
  grantStarter(save.run)
  if (save.hasRun) syncStats(save.run)
}

function seededLifetime(save: SaveState): number {
  const won = save.scores.length > 0
  const done = won ? 10 : Math.max(0, (save.hasRun ? save.run.level : 1) - 1)
  let sum = 0
  for (let level = 1; level <= done; level++) sum += quotaOf(level)
  if (save.hasRun && !won) sum += Math.max(0, save.run.levelEarned)
  return sum
}

function attachMeta(body: Uint8Array, size: number, kind: 'new' | 'v8' | 'old', reduced: boolean, now: number): SaveState | null {
  try {
    if (body.length < 8 + size) return null
    const inner = new Uint8Array(body.length - size)
    inner.set(body.subarray(0, inner.length))
    inner[2] = SAVE_VERSION
    const save = decodeSave(packBody(inner), reduced, now)
    if (!save) return null
    const reader = new Reader(body.subarray(inner.length))
    save.meta = kind === 'old' ? readMetaOld(reader) : kind === 'v8' ? readMetaV8(reader) : readMeta(reader)
    bindPrestige(save)
    return save
  } catch {
    return null
  }
}

export function encodeSaveV8(save: SaveState): string {
  const inner = fromBase64Url(encodeSave(save))
  if (!inner) return encodeSave(save)
  const body = inner.subarray(0, inner.length - 4)
  const w = new Writer(body.length + META_BYTES)
  w.bytes(body)
  const packed = w.done()
  packed[2] = SAVE_VERSION_V8
  const meta = new Writer(META_BYTES)
  writeMeta(meta, save.meta)
  const full = new Uint8Array(packed.length + META_BYTES)
  full.set(packed, 0)
  full.set(meta.done(), packed.length)
  return packBody(full)
}

export function decodeSaveV8(text: string, reduced: boolean, now: number): SaveState | null {
  try {
    const raw = fromBase64Url(text)
    if (!raw || raw.length < 12) return null
    const body = raw.subarray(0, raw.length - 4)
    const got = raw[raw.length - 4] | (raw[raw.length - 3] << 8) | (raw[raw.length - 2] << 16) | (raw[raw.length - 1] << 24)
    if ((got >>> 0) !== crc32(body)) return null
    if (body[2] !== SAVE_VERSION_V8) {
      const save = decodeSave(text, reduced, now)
      if (!save) return null
      save.meta = emptyMeta()
      save.meta.lifetime = seededLifetime(save)
      if (save.scores.length > 0) save.meta.won = 1
      save.meta.lastSeen = now
      bindPrestige(save)
      return save
    }
    return attachMeta(body, META_BYTES, 'new', reduced, now)
      ?? attachMeta(body, META_BYTES_V8, 'v8', reduced, now)
      ?? attachMeta(body, META_BYTES_OLD, 'old', reduced, now)
  } catch {
    return null
  }
}

export function encodedByteLengthV8(text: string): number {
  const raw = fromBase64Url(text)
  return raw ? raw.length : 0
}
