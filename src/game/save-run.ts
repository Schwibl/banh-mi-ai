import type { Reader, Writer } from './codec-bytes'
import { BOOST_QUOTA_CAP } from './golden'
import { quotaOf } from './levels'
import { emptyRun } from './state'
import { syncStats } from './stats'
import { UPGRADES } from './upgrades'

export function writeRun(w: Writer, run: ReturnType<typeof emptyRun>): void {
  w.u8(run.level)
  w.f64(run.total)
  w.f64(run.clickPower)
  w.f64(run.autoBps)
  w.u32(run.clicks)
  w.u32(run.elapsedMs)
  w.f32(run.peakBps)
  w.f32(run.peakDest)
  w.u32(run.bakes)
  w.u8(Math.min(255, run.levelBakes))
  w.f64(run.levelEarned)
  w.u8(run.upgrades.length)
  w.bytes(run.upgrades)
  let n = 0
  for (let i = 0; i < run.deadIds.length; i++) if (run.deadIds[i]) n++
  w.u8(Math.min(255, n))
  let wrote = 0
  for (let i = 0; i < run.deadIds.length && wrote < 255; i++) {
    if (!run.deadIds[i]) continue
    w.u8(i)
    wrote++
  }
  w.u32(run.recipes >>> 0)
  w.u8(run.buyMode)
  w.u32(Math.max(0, run.goldenWaitMs) >>> 0)
  w.u32(Math.max(0, run.goldenLifeMs) >>> 0)
  w.u8(Math.max(0, Math.min(100, run.goldenX)))
  w.u8(Math.max(0, Math.min(100, run.goldenY)))
  w.u8(run.goldenForce)
  w.u32(Math.max(0, run.frenzyLeft) >>> 0)
  w.u32(Math.max(0, run.stormLeft) >>> 0)
  w.f64(Math.max(0, run.boostRoom))
}

export function readRun(r: Reader, now: number, ver: number) {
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
  if (ver >= 5) {
    run.recipes = r.u32()
    run.buyMode = r.u8()
    run.goldenWaitMs = r.u32()
    run.goldenLifeMs = r.u32()
    run.goldenX = r.u8()
    run.goldenY = r.u8()
    run.goldenForce = r.u8()
    run.frenzyLeft = r.u32()
    run.stormLeft = r.u32()
    if (ver >= 6) run.boostRoom = r.f64()
    else if (run.frenzyLeft > 0 || run.stormLeft > 0) run.boostRoom = quotaOf(run.level) * BOOST_QUOTA_CAP
  }
  syncStats(run)
  return run
}
