import { HP_OF, MAX_ENT, ST_GONE, ST_HIT, ST_LIVE } from './kinds'
import { MAX_FALLEN } from './fallen'
import { camOf } from './maps'

export type World = {
  mapId: number
  level: number
  count: number
  nextId: number
  time: number
  baked: number
  live: number
  hover: number
  mobile: boolean
  reduced: boolean
  camX: number
  camY: number
  camW: number
  camH: number
  viewW: number
  viewH: number
  fit: number
  l4Look: number
  id: Uint16Array
  kind: Uint8Array
  hp: Uint8Array
  maxHp: Uint8Array
  state: Uint8Array
  face: Int8Array
  born: Uint8Array
  panic: Float32Array
  hitT: Float32Array
  x: Float32Array
  y: Float32Array
  vx: Float32Array
  vy: Float32Array
  homeX: Float32Array
  homeY: Float32Array
  cool: Float32Array
  deadIds: Uint8Array
  seedGone: Set<string>
  fallenN: number
  fallenHead: number
  fallenKind: Uint8Array
  fallenFace: Int8Array
  fallenSeed: Uint16Array
  fallenX: Float32Array
  fallenY: Float32Array
}

export function createWorld(mobile: boolean, reduced: boolean): World {
  return {
    mapId: 1,
    level: 1,
    count: 0,
    nextId: 1,
    time: 0,
    baked: 0,
    live: 0,
    hover: -1,
    mobile,
    reduced,
    camX: camOf(1).x,
    camY: camOf(1).y,
    camW: camOf(1).w,
    camH: camOf(1).h,
    viewW: 0,
    viewH: 0,
    fit: 0,
    l4Look: 0,
    id: new Uint16Array(MAX_ENT),
    kind: new Uint8Array(MAX_ENT),
    hp: new Uint8Array(MAX_ENT),
    maxHp: new Uint8Array(MAX_ENT),
    state: new Uint8Array(MAX_ENT),
    face: new Int8Array(MAX_ENT),
    born: new Uint8Array(MAX_ENT),
    panic: new Float32Array(MAX_ENT),
    hitT: new Float32Array(MAX_ENT),
    x: new Float32Array(MAX_ENT),
    y: new Float32Array(MAX_ENT),
    vx: new Float32Array(MAX_ENT),
    vy: new Float32Array(MAX_ENT),
    homeX: new Float32Array(MAX_ENT),
    homeY: new Float32Array(MAX_ENT),
    cool: new Float32Array(MAX_ENT),
    deadIds: new Uint8Array(256),
    seedGone: new Set<string>(),
    fallenN: 0,
    fallenHead: 0,
    fallenKind: new Uint8Array(MAX_FALLEN),
    fallenFace: new Int8Array(MAX_FALLEN),
    fallenSeed: new Uint16Array(MAX_FALLEN),
    fallenX: new Float32Array(MAX_FALLEN),
    fallenY: new Float32Array(MAX_FALLEN)
  }
}

export function addEnt(w: World, kind: number, x: number, y: number, hp: number, face: number, born: number): number {
  if (w.count >= MAX_ENT) compactGone(w)
  if (w.count >= MAX_ENT) return -1
  const i = w.count++
  const id = w.nextId++
  w.id[i] = id
  w.kind[i] = kind
  w.maxHp[i] = hp || HP_OF[kind] || 1
  w.hp[i] = w.maxHp[i]
  w.state[i] = ST_LIVE
  w.face[i] = face < 0 ? -1 : 1
  w.born[i] = born
  w.panic[i] = 0
  w.hitT[i] = 0
  w.x[i] = x
  w.y[i] = y
  w.vx[i] = 0
  w.vy[i] = 0
  w.homeX[i] = x
  w.homeY[i] = y
  w.cool[i] = 0
  if (id < 256 && w.deadIds[id]) {
    w.hp[i] = 0
    w.state[i] = 3
  }
  return i
}

export function recount(w: World): number {
  let n = 0
  for (let i = 0; i < w.count; i++) {
    if (w.state[i] === ST_LIVE || w.state[i] === ST_HIT) n++
  }
  w.live = n
  return n
}

export function seedKey(kind: number, x: number, y: number): string {
  return kind + ':' + Math.round(x) + ':' + Math.round(y)
}

export function markDead(w: World, i: number): void {
  const id = w.id[i]
  if (id < 256) w.deadIds[id] = 1
  w.seedGone.add(seedKey(w.kind[i], w.homeX[i], w.homeY[i]))
}

export function findId(w: World, id: number): number {
  for (let i = 0; i < w.count; i++) if (w.id[i] === id) return i
  return -1
}

export function compactGone(w: World): void {
  let n = 0
  let hover = -1
  for (let i = 0; i < w.count; i++) {
    if (w.state[i] === ST_GONE) continue
    if (n !== i) copyEnt(w, i, n)
    if (i === w.hover) hover = n
    n++
  }
  w.count = n
  w.hover = hover
}

function copyEnt(w: World, from: number, to: number): void {
  w.id[to] = w.id[from]
  w.kind[to] = w.kind[from]
  w.hp[to] = w.hp[from]
  w.maxHp[to] = w.maxHp[from]
  w.state[to] = w.state[from]
  w.face[to] = w.face[from]
  w.born[to] = w.born[from]
  w.panic[to] = w.panic[from]
  w.hitT[to] = w.hitT[from]
  w.x[to] = w.x[from]
  w.y[to] = w.y[from]
  w.vx[to] = w.vx[from]
  w.vy[to] = w.vy[from]
  w.homeX[to] = w.homeX[from]
  w.homeY[to] = w.homeY[from]
  w.cool[to] = w.cool[from]
}
