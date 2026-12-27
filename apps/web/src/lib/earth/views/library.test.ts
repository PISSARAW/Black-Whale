import { expect, it } from 'vitest'
import { lookup } from '../bridge/index.server'
import { gallery } from './library.server'
import { features } from '../ground/profiles'
import type { Solid } from '../ground/scene'

it('matches every visible destination with the Hunterpedia inventory', () => {
  const files = new Set<string>()
  const places = lookup(null, true)
  expect(places.size).toBe(196)
  let empty = 0
  for (const id of places.keys()) {
    const item = gallery(id, null)!
    expect(item.article, id).toBeTruthy()
    if (!item.frames.length) empty++
    for (const f of item.frames) {
      expect(f.path).toMatch(/^[a-f0-9]\/[a-f0-9]{2}\/[^/]+\/revision\/latest/)
      files.add(f.path.split('/')[2]!)
    }
  }
  expect(files.size).toBe(330)
  expect(empty).toBe(12)
  expect(gallery('__proto__', null)).toBeNull()
})
it('omits undated material, external articles and later panels in limited editions', () => {
  expect(gallery('he-014', 1)?.frames.map((f) => f.media)).toEqual(['Manga'])
  expect(gallery('he-014', 0)).toBeNull()
  for (const id of lookup(null, false).keys()) {
    const item = gallery(id, 120)
    if (!item) continue
    expect(item.article).toBe('')
    for (const f of item.frames) {
      expect(f.credit).toBe('')
      expect(f.media).toBe('Manga')
      expect(Number(f.number.slice(4))).toBeLessThanOrEqual(120)
    }
  }
})
it('distinguishes the three towers and keeps their geometry finite', () => {
  const heights = [29, 77, 79].map((n) => {
    const solids: Solid[] = []
    expect(features(n, solids)).toBe(true)
    for (const s of solids) expect(Math.min(s.w, s.d, s.height)).toBeGreaterThan(0)
    return Math.max(...solids.map((s) => s.base + s.height))
  })
  expect(new Set(heights).size).toBe(3)
})

it('separates Knov’s staging island from the mineral deposits near Pap', () => {
  expect(gallery('he-119', null)?.article).toBe('Chapter_359')
  expect(gallery('he-119', 344)).toBeNull()
  expect(gallery('he-122', null)?.frames.some((f) => f.credit === 'Unmanned_Rock')).toBe(true)
})
it('keeps anime-only station images and later Greed Island panels out of early chapters', () => {
  expect(gallery('he-151', 126)).toBeNull()
  expect(gallery('he-152', 126)?.frames.map((f) => f.media)).toEqual(['Manga'])
  expect(gallery('he-158', 147)).toBeNull()
  expect(gallery('he-158', 172)?.frames).toHaveLength(1)
  for (let i = 170; i <= 185; i++) expect(gallery('he-' + i, 420)).toBeNull()
})
