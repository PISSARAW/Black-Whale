import { escapeXml } from '../../../seo/xml'
import { describe, expect, it, vi } from 'vitest'
import type { RequestEvent } from '@sveltejs/kit'
import { earthTheoryLink, earthTheoryPath } from '../../../earthTheory'
import { theoryLanguages } from '../../../seo/theoryLanguages'
import { includeEarthStudy } from './catalogue'
import { GET } from './page'
import editions from './editions.json'
import fieldwork from './fieldwork.json'
import fieldSources from './fieldSources.json'
import references from './references.json'

vi.mock('../../effectiveLimit', () => ({
  readChapterBounds: async () => ({ first: 340, last: 420 }),
}))

async function read(path: string, limit?: number) {
  const url = new URL(path, 'https://exploreblackwhale.com')
  const cookies = {
    getAll: () => [],
    get: (key: string) => (key === 'userSpoilerLimit' ? limit?.toString() : undefined),
  }
  return GET({ url, cookies } as unknown as RequestEvent)
}

describe('Hunter Earth editorial theory', () => {
  const languages = theoryLanguages(earthTheoryPath)
  it.each(languages)('accepts a final slash for $tag', async ({ path, tag }) => {
    const response = await read(path + '/?chapter=359')
    expect(response.headers.get('content-language')).toBe(tag)
    await expect(read(path + '/', 358)).rejects.toMatchObject({ status: 404 })
  })
  it('covers the site languages and retains every source', () => {
    expect(Object.keys(editions).sort()).toEqual(languages.map((l) => l.code).sort())
    expect(new Set(references.map((ref) => ref.url)).size).toBe(68)
    expect(Object.keys(fieldwork).sort()).toEqual(Object.keys(editions).sort())
    const all = [...references, ...fieldSources]
    expect(new Set(all.map(({ url }) => url)).size).toBe(all.length)
    expect(all.every((ref) => new URL(ref.url).protocol === 'https:')).toBe(true)
  })
  it.each(languages)(
    'renders $tag including alternates, references and calculator',
    async ({ code, path, tag }) => {
      const response = await read(path + '?chapter=359')
      const body = await response.text()
      const copy = editions[code as keyof typeof editions]
      expect(response.headers.get('content-language')).toBe(tag)
      expect(response.headers.get('cache-control')).toContain('no-store')
      expect(response.headers.get('x-robots-tag')).toBe('noindex')
      expect(body).toContain('dir="' + (code === 'ar' ? 'rtl' : 'ltr') + '"')
      expect(body).toContain(copy.title)
      expect(body).toContain(copy.reset)
      expect(body).toContain(copy.conclusion)
      expect(body.match(/<h2>/g)).toHaveLength(10)
      for (const section of [4, 7, 9]) expect(body).toContain('id="study-' + section + '"')
      expect(body.match(/<li>/g)).toHaveLength(
        references.length + fieldSources.filter((ref) => ref.chapter <= 359).length,
      )
      expect(body.match(/data-factor=/g)).toHaveLength(4)
      for (const other of languages) expect(body).toContain('href="' + other.path + '?chapter=359"')
    },
  )
  it.each(languages)(
    'localises the findings and respects the effective limit in $tag',
    async ({ code, path }) => {
      const f = fieldwork[code as keyof typeof fieldwork]
      expect(Object.keys(f).sort()).toEqual(Object.keys(fieldwork.fr).sort())
      for (const limit of [359, 361, 397, 398]) {
        const html = await (await read(path + '?chapter=420', limit)).text()
        for (const [key, value] of Object.entries(f)) {
          expect(value.trim()).not.toBe('')
          const expected = key === 'coast' ? limit >= 361 : key === 'fleet' ? limit >= 398 : true
          expect(html.includes(escapeXml(value))).toBe(expected)
        }
        for (const source of fieldSources)
          expect(html.includes(escapeXml(source.url))).toBe(limit >= source.chapter)
        expect(html.includes('1 500 × 800 × 800 m')).toBe(limit >= 398)
        expect(html).toContain('7 min 53 s')
        expect(html).not.toContain('undefined')
      }
    },
  )
  it('links from the atlas and finds the article in the catalogue', () => {
    expect(earthTheoryLink(true, 359)).toBe('/fr/theories/hunter-earth?chapter=359')
    expect(earthTheoryLink(false, null)).toBe(earthTheoryPath)
    expect(earthTheoryLink(true, 358)).toBeNull()
    expect(includeEarthStudy(358, '', {})).toBe(false)
    for (const query of [
      '',
      'Hunter Earth',
      'Bruney',
      'monde au milieu du lac',
      'lac Möbius',
      'Greed Island',
    ])
      expect(includeEarthStudy(359, query, {})).toBe(true)
    expect(includeEarthStudy(420, 'Hisoka', {})).toBe(false)
    expect(includeEarthStudy(420, '', { actor: 'gon' })).toBe(false)
  })
  it('enforces the cap for the article and the original file', async () => {
    await expect(read(earthTheoryPath + '?chapter=358')).rejects.toMatchObject({ status: 404 })
    await expect(
      read('/fr' + earthTheoryPath + '?original=fr&chapter=420', 358),
    ).rejects.toMatchObject({ status: 404 })
    await expect(read('/ar' + earthTheoryPath + '?chapter=bad')).rejects.toMatchObject({
      status: 400,
    })
    const response = await read('/fr' + earthTheoryPath + '?original=fr')
    expect(response.headers.get('content-disposition')).toContain('attachment')
    expect(await response.text()).toContain('Le monde au milieu du lac')
  })
})
