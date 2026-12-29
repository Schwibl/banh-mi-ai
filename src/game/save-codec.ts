import { crc32 } from './crc'
import { fromBase64Url, Reader, toBase64Url, Writer } from './codec-bytes'
import { validSave } from './save-check'
import { emptyRun, emptySave, type SaveState, type ScoreRow } from './state'
import { UPGRADES } from './upgrades'
import { migrateV2 } from './save-migrate'

export const SAVE_VERSION = 4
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
  w.u32(r.bakes)
  w.u8(Math.min(255, r.levelBakes))
  w.f64(r.levelEarned)
  w.u8(r.upgrades.length)
  w.bytes(r.upgrades)
  let n = 0
  for (let i = 0; i < r.deadIds.length; i++) if (r.deadIds[i]) n++
  w.u8(Math.min(255, n))
  let wrote = 0
  for (let i = 0; i < r.deadIds.length && wrote < 255; i++) {
    if (!r.deadIds[i]) continue
    w.u8(i)
    wrote++
  }
}

function readRun(r: Reader, now: number, ver: number) {
  const run = emptyRun(now)
  run.level = r.u8()
  run.total = r.f64()
  run.clickPower = r.f64()
  run.autoBps = r.f64()
  run.clicks = r.u32()
  run.elapsedMs = r.u32()
  run.peakBps = r.f32()
  run.peakDest = r.f32()
  run.bakes = r.u32()
  run.levelBakes = r.u8()
  if (ver >= 4) run.levelEarned = r.f64()
  const n = r.u8()
  const ups = r.bytes(n)
  run.upgrades = new Uint8Array(UPGRADES.length)
  run.upgrades.set(ups.subarray(0, UPGRADES.length))
  const dn = r.u8()
  for (let i = 0; i < dn; i++) {
    const id = r.u8()
    if (id < run.deadIds.length) run.deadIds[id] = 1
  }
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

function readHeader(r: Reader, reduced: boolean): SaveState {
  const flags = r.u8()
  const save = emptySave(reduced)
  save.lang = flags & 1 ? 'ru' : 'en'
  save.reduced = (flags & 2) !== 0
  save.hasRun = (flags & 4) !== 0
  save.name = r.utf8()
  save.achievements = r.u32()
  const n = r.u8()
  if (n > 10) throw new Error('scores')
  save.scores = []
  for (let i = 0; i < n; i++) save.scores.push(readScore(r))
  return save
}

export function encodeSave(save: SaveState): string {
  const w = new Writer(2048)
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
    const ver = r.u8()
    if (ver === 2) return decodeV2(r, reduced, now)
    if (ver !== 3 && ver !== SAVE_VERSION) return null
    const save = readHeader(r, reduced)
    if (save.hasRun) save.run = readRun(r, now, ver)
    if (r.pos !== body.length) return null
    if (!validSave(save)) return null
    return save
  } catch {
    return null
  }
}

function decodeV2(r: Reader, reduced: boolean, now: number): SaveState | null {
  const save = readHeader(r, reduced)
  let level = 1
  let total = 0
  let clickPower = 1
  let autoBps = 0
  let clicks = 0
  let elapsedMs = 0
  let peakBps = 0
  let peakDest = 0
  let upgrades = new Uint8Array(40)
  if (save.hasRun) {
    level = r.u8()
    total = r.f64()
    clickPower = r.f64()
    autoBps = r.f64()
    clicks = r.u32()
    elapsedMs = r.u32()
    peakBps = r.f32()
    peakDest = r.f32()
    const n = r.u8()
    upgrades = new Uint8Array(r.bytes(n))
  }
  return migrateV2({
    lang: save.lang,
    reduced: save.reduced,
    name: save.name,
    achievements: save.achievements,
    hasRun: save.hasRun,
    scores: save.scores,
    level, total, clickPower, autoBps, clicks, elapsedMs, peakBps, peakDest, upgrades
  }, now)
}

export function encodedByteLength(text: string): number {
  const raw = fromBase64Url(text)
  return raw ? raw.length : 0
}
