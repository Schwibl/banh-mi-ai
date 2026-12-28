export class Writer {
  buf: Uint8Array
  view: DataView
  pos: number
  constructor(size: number) {
    this.buf = new Uint8Array(size)
    this.view = new DataView(this.buf.buffer)
    this.pos = 0
  }
  u8(v: number): void { this.buf[this.pos++] = v & 255 }
  u16(v: number): void { this.view.setUint16(this.pos, v, true); this.pos += 2 }
  u32(v: number): void { this.view.setUint32(this.pos, v >>> 0, true); this.pos += 4 }
  f32(v: number): void { this.view.setFloat32(this.pos, v, true); this.pos += 4 }
  f64(v: number): void { this.view.setFloat64(this.pos, v, true); this.pos += 8 }
  bytes(src: Uint8Array): void { this.buf.set(src, this.pos); this.pos += src.length }
  utf8(text: string): void {
    const enc = new TextEncoder().encode(text.slice(0, 24))
    this.u8(enc.length)
    this.bytes(enc)
  }
  done(): Uint8Array { return this.buf.subarray(0, this.pos) }
}

export class Reader {
  buf: Uint8Array
  view: DataView
  pos: number
  constructor(buf: Uint8Array) {
    this.buf = buf
    this.view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength)
    this.pos = 0
  }
  need(n: number): void { if (this.pos + n > this.buf.length) throw new Error('eof') }
  u8(): number { this.need(1); return this.buf[this.pos++] }
  u16(): number { this.need(2); const v = this.view.getUint16(this.pos, true); this.pos += 2; return v }
  u32(): number { this.need(4); const v = this.view.getUint32(this.pos, true); this.pos += 4; return v }
  f32(): number { this.need(4); const v = this.view.getFloat32(this.pos, true); this.pos += 4; return v }
  f64(): number { this.need(8); const v = this.view.getFloat64(this.pos, true); this.pos += 8; return v }
  bytes(n: number): Uint8Array { this.need(n); const v = this.buf.subarray(this.pos, this.pos + n); this.pos += n; return v }
  utf8(): string {
    const n = this.u8()
    return new TextDecoder().decode(this.bytes(n))
  }
}

export function toBase64Url(bytes: Uint8Array): string {
  let bin = ''
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i])
  return btoa(bin).split('+').join('-').split('/').join('_').replace(/=+$/g, '')
}

export function fromBase64Url(text: string): Uint8Array | null {
  try {
    const pad = text.length % 4 === 0 ? '' : '===='.slice(text.length % 4)
    const b64 = text.split('-').join('+').split('_').join('/') + pad
    const bin = atob(b64)
    const out = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
    return out
  } catch {
    return null
  }
}
