import { bitsFromLo, cloneBits, emptyBits, maskBits, mergeBits, type AchBits } from './achievements'
import { setMilkFromBits } from './ach-milk'

export const ACH_KEY = 'bmAch'

export type AchExtra = {
  bits: AchBits
  sea: number
  zero: number
  returns: number
  fast: number
}

let extra: AchExtra = blankExtra()
let gen = 1
let holdFuture = false

function blankExtra(): AchExtra {
  return { bits: emptyBits(), sea: 0, zero: 0, returns: 0, fast: 0 }
}

export function achExtra(): AchExtra {
  return extra
}

export function achGen(): number {
  return gen
}

export function resetAchExtra(): void {
  extra = blankExtra()
  gen++
  holdFuture = false
  setMilkFromBits(extra.bits)
}

function store(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  } catch {
    return null
  }
}

export function encodeAchExtra(data: AchExtra): string {
  const b = data.bits
  return [
    '1',
    (b.lo >>> 0).toString(36),
    (b.hi >>> 0).toString(36),
    Math.max(0, data.sea | 0).toString(36),
    Math.max(0, data.zero | 0).toString(36),
    Math.max(0, data.returns | 0).toString(36),
    Math.max(0, data.fast | 0).toString(36)
  ].join('.')
}

export function decodeAchExtra(text: string | null): AchExtra | null {
  if (!text) return null
  const p = text.split('.')
  if (p.length < 7 || p[0] !== '1') return null
  const lo = parseInt(p[1], 36)
  const hi = parseInt(p[2], 36)
  const sea = parseInt(p[3], 36)
  const zero = parseInt(p[4], 36)
  const returns = parseInt(p[5], 36)
  const fast = parseInt(p[6], 36)
  if (![lo, hi, sea, zero, returns, fast].every((n) => Number.isFinite(n) && n >= 0)) return null
  return {
    bits: maskBits({ lo: lo >>> 0, hi: hi >>> 0 }),
    sea: sea | 0,
    zero: zero | 0,
    returns: returns | 0,
    fast: fast | 0
  }
}

export function achKeyHeld(): boolean {
  return holdFuture
}

export function loadAchExtra(legacyLo: number): AchExtra {
  let raw: string | null = null
  try { raw = store()?.getItem(ACH_KEY) ?? null } catch { raw = null }
  const parsed = decodeAchExtra(raw)
  holdFuture = !!raw && !parsed && raw.split('.')[0] !== '1'
  extra = parsed ?? blankExtra()
  extra.bits = mergeBits(maskBits(extra.bits), bitsFromLo(legacyLo))
  gen++
  setMilkFromBits(extra.bits)
  return extra
}

export function persistAchExtra(): void {
  if (holdFuture) return
  extra.bits = maskBits(extra.bits)
  try { store()?.setItem(ACH_KEY, encodeAchExtra(extra)) } catch { }
}

export function setAchBits(bits: AchBits): void {
  extra.bits = maskBits(cloneBits(bits))
  setMilkFromBits(extra.bits)
}

export function noteSea(): number {
  extra.sea++
  return extra.sea
}

export function noteZero(): number {
  extra.zero++
  return extra.zero
}

export function noteReturn(): number {
  extra.returns++
  return extra.returns
}

export function noteFast(ms: number): void {
  if (ms > 0 && (extra.fast <= 0 || ms < extra.fast)) extra.fast = ms
}

export function bitsOfSave(lo: number, hi: number): AchBits {
  return { lo: lo >>> 0, hi: hi >>> 0 }
}
