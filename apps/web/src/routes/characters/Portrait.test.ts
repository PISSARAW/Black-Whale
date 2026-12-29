import { existsSync } from 'node:fs'
import { render } from 'svelte/server'
import { describe, expect, it, vi } from 'vitest'
import catalogue from '$lib/photos/catalogue.json'
import { isApproximatePortrait } from '$lib/photos'
import Portrait from './Portrait.svelte'

vi.mock('$app/paths', () => ({ base: '' }))
vi.mock('$app/stores', async () => {
  const { readable } = await import('svelte/store')
  const url = new URL('http://localhost/fr/characters')
  return { page: readable({ url, data: { localizedContent: {} } }) }
})

describe('personnages – portraits', () => {
  it('keeps the original indicative Morrissey portrait on both surfaces', () => {
    expect(isApproximatePortrait('morrissey')).toBe(true)
    for (const primary of [false, true]) {
      const props = { id: 'morrissey', name: 'Morrissey', primary }
      expect(render(Portrait, { props }).body).toContain('src="/photos/portraits/morrissey.webp"')
    }
  })

  it('uses the catalogued file in the list and the profile for every portrait', () => {
    for (const id of catalogue.portraits) {
      const path = `/photos/portraits/${id}.webp`
      expect(existsSync(new URL(`../../../static${path}`, import.meta.url)), id).toBe(true)
      for (const primary of [false, true]) {
        const html = render(Portrait, { props: { id, name: id, primary } }).body
        expect(html).toContain(`src="${path}"`)
        expect(html).toContain(primary ? `alt="Portrait de ${id}"` : 'alt=""')
      }
    }
  })

  it('uses initials without a substitute image when a portrait is missing', () => {
    const html = render(Portrait, { props: { id: 'no-portrait', name: 'A B' } }).body
    expect(html).toContain('AB')
    expect(html).not.toContain('<img')
  })
})
