import { crc32 } from './crc'
import { fromBase64Url, Reader, toBase64Url } from './codec-bytes'
import { decodeSave, encodeSave, SAVE_VERSION } from './save-codec'
import { META_BYTES, readMeta, writeMeta } from './save-meta'
import { emptyMeta } from './meta'
import type { SaveState } from './state'
import { Writer } from './codec-bytes'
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
  if (save.hasRun) syncStats(save.run)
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
      if (save.hasRun) save.meta.lifetime = Math.max(0, save.run.total)
      save.meta.lastSeen = now
      bindPrestige(save)
      return save
    }
    if (body.length < 8 + META_BYTES) return null
    const inner = new Uint8Array(body.length - META_BYTES)
    inner.set(body.subarray(0, inner.length))
    inner[2] = SAVE_VERSION
    const save = decodeSave(packBody(inner), reduced, now)
    if (!save) return null
    save.meta = readMeta(new Reader(body.subarray(inner.length)))
    bindPrestige(save)
    return save
  } catch {
    return null
  }
}

export function encodedByteLengthV8(text: string): number {
  const raw = fromBase64Url(text)
  return raw ? raw.length : 0
}
