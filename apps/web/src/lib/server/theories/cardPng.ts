import { createHash } from 'node:crypto'
import { execFile } from 'node:child_process'
import { error } from '@sveltejs/kit'

// Only server-generated SVG enters the converter. Bound concurrent renders and
// cache by complete artwork so locales and chapter snapshots cannot collide.
const cache = new Map<string, Promise<Uint8Array>>()
let active = 0

function render(svg: string) {
  return new Promise<Uint8Array>((resolve, reject) => {
    const child = execFile(
      'rsvg-convert',
      ['--format=png'],
      { encoding: 'buffer', timeout: 5000, maxBuffer: 4 * 1024 * 1024 },
      (err, output) => {
        if (err) reject(err)
        else resolve(new Uint8Array(output))
      },
    )
    child.stdin?.on('error', reject)
    child.stdin?.end(svg)
  })
}

export function cardPng(svg: string) {
  const key = createHash('sha256').update(svg).digest('hex')
  const existing = cache.get(key)
  if (existing) return existing
  if (active >= 4) error(503, 'Card renderer busy')
  active++
  const pending = render(svg)
    .catch(() => {
      cache.delete(key)
      error(503, 'Card renderer unavailable')
    })
    .finally(() => {
      active--
    })
  if (cache.size >= 24) cache.delete(cache.keys().next().value!)
  cache.set(key, pending)
  return pending
}
