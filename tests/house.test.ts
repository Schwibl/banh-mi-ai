import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const ROOT = join(process.cwd())
const EXT = new Set(['.ts', '.css', '.html', '.js', '.mjs'])
const HTML_OPEN = '<' + '!' + '-' + '-'
const BLOCK_OPEN = '/' + '*'
const BLOCK_CLOSE = '*' + '/'
const LINE_MARK = '/' + '/'

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'dist' || name === '.git') continue
    const path = join(dir, name)
    const st = statSync(path)
    if (st.isDirectory()) walk(path, out)
    else if ([...EXT].some((ext) => name.endsWith(ext))) out.push(path)
  }
  return out
}

function lineCount(text: string): number {
  if (!text) return 0
  const parts = text.split('\n')
  return text.endsWith('\n') ? parts.length - 1 : parts.length
}

function stripStrings(src: string): string {
  let out = ''
  let i = 0
  while (i < src.length) {
    const ch = src[i]
    if (ch === '"' || ch === "'" || ch === '`') {
      const q = ch
      i++
      while (i < src.length) {
        if (src[i] === '\\') { i += 2; continue }
        if (src[i] === q) { i++; break }
        i++
      }
      out += '""'
      continue
    }
    out += ch
    i++
  }
  return out
}

describe('house rules', () => {
  const files = [
    ...walk(join(ROOT, 'src')),
    ...walk(join(ROOT, 'tests')),
    join(ROOT, 'index.html'),
    join(ROOT, 'vite.config.ts'),
    join(ROOT, 'vitest.config.ts'),
    join(ROOT, 'vitest.sweep.config.ts')
  ]

  it('keeps every source and test file at or under 200 lines', () => {
    for (const file of files) {
      const n = lineCount(readFileSync(file, 'utf8'))
      expect(n, file).toBeLessThanOrEqual(200)
    }
  })

  it('contains no code comments', () => {
    for (const file of files) {
      const text = readFileSync(file, 'utf8')
      expect(text.includes(HTML_OPEN), file).toBe(false)
      const stripped = stripStrings(text)
      expect(stripped.includes(BLOCK_OPEN), file).toBe(false)
      expect(stripped.includes(BLOCK_CLOSE), file).toBe(false)
      const lines = stripped.split('\n')
      for (const line of lines) {
        const idx = line.indexOf(LINE_MARK)
        if (idx >= 0 && line[idx - 1] !== ':') expect(idx, file + ' ' + line).toBe(-1)
      }
    }
  })

  it('contains no en or em dashes in source or tests', () => {
    for (const file of files) {
      const text = readFileSync(file, 'utf8')
      expect(/[\u2013\u2014]/.test(text), file).toBe(false)
    }
  })
})
