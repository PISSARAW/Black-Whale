import { it, expect } from 'vitest'
import {
  catalog,
  root,
  faq,
  media,
  share,
  rooms,
  videos,
  spanishDocuments,
} from '$lib/server/spanishAtlas/catalog'
import { response } from '$lib/server/spanishAtlas/render'
import { spanishName } from '$lib/i18n/tour/spanishNames'
import { blueprint, theShip } from '$lib/tour/blueprint'
import { findPlaces } from '$lib/tour/search'
import { reroute } from '../../hooks'
import { visibleSearchDocuments } from '$lib/server/siteSearchRanking'
it('connects all rooms and renders Spanish pages and citations', async () => {
  const d = catalog()
  expect(d.resources).toHaveLength(35)
  expect(rooms).toHaveLength(24)
  for (const r of rooms) expect(blueprint.spaces.some((s) => s.id === r.id)).toBe(true)
  for (const p of [...d.resources.filter((p) => p.path.startsWith(root)), { path: share }]) {
    const res = response(p.path)
    expect(res.status).toBe(200)
    const html = await res.text()
    expect(html).toContain('<html lang="es">')
    expect(html).not.toMatch(/undefined|\p{Script=Arabic}/u)
  }
  const html = await response(faq).text()
  const { answers } = await response(root + '/answers.json').json()
  expect(new Set(d.answers.map((q) => q.id)).size).toBe(100)
  expect(answers).toHaveLength(100)
  for (const a of answers) {
    expect(html).toContain(a.answer)
    expect(html).toContain('id="' + new URL(a.url).hash.slice(1) + '"')
  }
  expect(await response(videos[0].path, undefined, 401).text()).toContain('?start=401')
  expect(await response(share).text()).toContain('Copiar')
})
it('filters late reveals in the guide, citations, snippets, media and search', async () => {
  for (const path of [
    root,
    faq,
    media,
    share,
    '/es/llms.txt',
    root + '/answers.json',
    root + '/source.md',
  ]) {
    const res = response(path, 360)
    expect(res.headers.get('cache-control')).toBe('private, no-store')
    expect(res.headers.get('x-robots-tag')).toBe('noindex')
    expect(await res.text()).not.toMatch(/suite-1014|Woble|casino|kakin-princes|heil-ly/i)
  }
  expect(response(root + '/suite-1014', 362).status).toBe(404)
  expect(response(root + '/suite-1014', 363).status).toBe(200)
  expect(response(videos[0].path, 420).status).toBe(404)
  expect(
    visibleSearchDocuments(spanishDocuments(), 360).some((p) => p.href.includes('suite-1014')),
  ).toBe(false)
})
it('uses Spanish room names and accepts accents and floor synonyms', () => {
  const url = new URL('https://exploreblackwhale.com/es/tour?world=free')
  expect(reroute({ url } as never)).toBe('/tour')
  const words = {
    nameOf: ({ name }: { name: string }) => spanishName(name),
    insideOf: (n: string) => n,
    sourceOf: () => '',
  }
  for (const text of ['salon del banquete piso 1', 'cocina 1004', 'mirador planta 3'])
    expect(findPlaces(theShip(), words, { text }).shown.length, text).toBeGreaterThan(0)
})

it('resolves regional questions to a single answer with or without a reading limit', async () => {
  const { createSiteSearch } = await import('$lib/server/siteSearch')
  const { loadSearchCatalog } = await import('$lib/server/siteSearchCatalog')
  const { regionalQuestions } = await import('$lib/server/spanishAtlas/variants')
  const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret: async () => null })
  const find = async (query: string, cap?: number) =>
    (await search({ query, cap, locale: 'en', semantic: false })).results[0]?.href
  const json = await response(root + '/answers.json').json()
  for (const q of regionalQuestions) {
    expect(await find(q.query, 0)).toBe(faq + '#' + q.id)
    expect(json.answers.find((a: { id: string }) => a.id === q.id).alternateQuestions).toContain(
      q.query,
    )
  }
  expect(await find('Visita virtual al Black Whale')).toBe(root)
  expect(await find('Habitacion de Woble')).toBe(root + '/suite-1014')
  expect(await find('Habitacion de Woble', 360)).not.toBe(root + '/suite-1014')
  expect(await find('planta 4')).toBe(root + '/tier-4')
})
it('keeps object and room serial numbers in the Spanish walk', () => {
  for (const { name } of [...blueprint.tiers, ...blueprint.spaces, ...blueprint.structures]) {
    const label = spanishName(name)
    expect(label).not.toMatch(/#|undefined/)
    expect(label.match(/\d+/g)).toEqual(name.match(/\d+/g))
  }
})
