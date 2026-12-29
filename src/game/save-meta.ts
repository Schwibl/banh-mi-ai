import type { Reader, Writer } from './codec-bytes'
import { emptyMeta, type MetaState, validMeta } from './meta'

export const META_BYTES = 53

export function writeMeta(w: Writer, meta: MetaState): void {
  w.f64(Math.max(0, meta.lifetime))
  w.u32(Math.max(0, meta.clicks) >>> 0)
  w.u32(Math.max(0, meta.playMs) >>> 0)
  w.u32(Math.max(0, meta.goldens) >>> 0)
  w.u32(Math.max(0, meta.reboots) >>> 0)
  w.u32(Math.max(0, meta.weights) >>> 0)
  w.u32(Math.max(0, meta.weightsTotal) >>> 0)
  w.u32(Math.max(0, meta.perks) >>> 0)
  w.u32(Math.max(0, meta.bestRunMs) >>> 0)
  w.u32(Math.max(0, meta.fastestLevelMs) >>> 0)
  w.f64(Math.max(0, meta.lastSeen))
  w.u8(meta.won ? 1 : 0)
}

export function readMeta(r: Reader): MetaState {
  const meta = emptyMeta()
  meta.lifetime = r.f64()
  meta.clicks = r.u32()
  meta.playMs = r.u32()
  meta.goldens = r.u32()
  meta.reboots = r.u32()
  meta.weights = r.u32()
  meta.weightsTotal = r.u32()
  meta.perks = r.u32()
  meta.bestRunMs = r.u32()
  meta.fastestLevelMs = r.u32()
  meta.lastSeen = r.f64()
  meta.won = r.u8() ? 1 : 0
  if (!validMeta(meta)) throw new Error('meta')
  return meta
}
