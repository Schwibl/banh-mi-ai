import { crc32 } from './crc'
import { fromBase64Url, Reader, toBase64Url, Writer } from './codec-bytes'
import { validSave } from './save-check'
import { emptyRun, emptySave, type SaveState, type ScoreRow } from './state'
import { UPGRADES } from './upgrades'

export const SAVE_VERSION = 2
export const SAVE_KEY = 'bm1'

function writeRun(w: Writer, save: SaveState): void {
  const r = save.run
  w.u8(r.level)
  w.f64(r.total)
  w.f64(r.clickPower)
  w.f64(r.autoBps)
  w.u32(r.clicks)
  w.u32(r.elapsedMs)
  w.f32(r.peakBps)
  w.f32(r.peakDest)
  w.u8(r.upgrades.length)
  w.bytes(r.upgrades)
}

function readRun(r: Reader, now: number) {
  const run = emptyRun(now)
  run.level = r.u8()
  run.total = r.f64()
  run.clickPower = r.f64()
  run.autoBps = r.f64()
  run.clicks = r.u32()
  run.elapsedMs = r.u32()
  run.peakBps = r.f32()
  run.peakDest = r.f32()
  const n = r.u8()
  const ups = r.bytes(n)
  run.upgrades = new Uint8Array(UPGRADES.length)
  run.upgrades.set(ups.subarray(0, UPGRADES.length))
  return run
}

function writeScore(w: Writer, row: ScoreRow): void {
  w.utf8(row.name)
  w.u32(row.clearMs)
  w.f32(row.peakBps)
  w.u32(row.clicks)
  w.u32(row.date)
  w.f64(row.total)
}

function readScore(r: Reader): ScoreRow {
  return {
    name: r.utf8(),
    clearMs: r.u32(),
    peakBps: r.f32(),
    clicks: r.u32(),
    date: r.u32(),
    total: r.f64()
  }
}

export function encodeSave(save: SaveState): string {
  const w = new Writer(1024)
  w.u8(0x42)
  w.u8(0x4D)
  w.u8(SAVE_VERSION)
  let flags = 0
  if (save.lang === 'ru') flags |= 1
  if (save.reduced) flags |= 2
  if (save.hasRun) flags |= 4
  w.u8(flags)
  w.utf8(save.name)
  w.u32(save.achievements)
  w.u8(Math.min(10, save.scores.length))
  for (let i = 0; i < Math.min(10, save.scores.length); i++) writeScore(w, save.scores[i])
  if (save.hasRun) writeRun(w, save)
  const body = w.done()
  const out = new Uint8Array(body.length + 4)
  out.set(body, 0)
  const crc = crc32(body)
  out[body.length] = crc & 255
  out[body.length + 1] = (crc >>> 8) & 255
  out[body.length + 2] = (crc >>> 16) & 255
  out[body.length + 3] = (crc >>> 24) & 255
  return toBase64Url(out)
}

export function decodeSave(text: string, reduced: boolean, now: number): SaveState | null {
  try {
    const raw = fromBase64Url(text)
    if (!raw || raw.length < 12) return null
    const body = raw.subarray(0, raw.length - 4)
    const got = raw[raw.length - 4] | (raw[raw.length - 3] << 8) | (raw[raw.length - 2] << 16) | (raw[raw.length - 1] << 24)
    if ((got >>> 0) !== crc32(body)) return null
    const r = new Reader(body)
    if (r.u8() !== 0x42 || r.u8() !== 0x4D) return null
    if (r.u8() !== SAVE_VERSION) return null
    const flags = r.u8()
    const save = emptySave(reduced)
    save.lang = flags & 1 ? 'ru' : 'en'
    save.reduced = (flags & 2) !== 0
    save.hasRun = (flags & 4) !== 0
    save.name = r.utf8()
    save.achievements = r.u32()
    const n = r.u8()
    if (n > 10) return null
    save.scores = []
    for (let i = 0; i < n; i++) save.scores.push(readScore(r))
    if (save.hasRun) save.run = readRun(r, now)
    if (r.pos !== body.length) return null
    if (!validSave(save)) return null
    return save
  } catch {
    return null
  }
}

export function encodedByteLength(text: string): number {
  const raw = fromBase64Url(text)
  return raw ? raw.length : 0
}
