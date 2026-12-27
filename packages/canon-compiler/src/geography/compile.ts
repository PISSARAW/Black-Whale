import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { places } from './entities.js'
import { constraints } from './relations.js'
import { coverage, mapLeads, sourceURL } from './evidence.js'
import type { PlaceId } from './model.js'

type Reader = (file: string) => string
function registry(read: Reader) {
  const records = places(read('places.tsv'))
  const aliases = new Map<string, Set<PlaceId>>()
  const catalogue = records.map(({ keys, relation: _relation, target: _target, ...place }) => {
    sourceURL(place.source)
    for (const key of keys) {
      const ids = aliases.get(key) ?? new Set<PlaceId>()
      ids.add(place.id)
      aliases.set(key, ids)
    }
    return { ...place, status: 'unreviewed', geometry: null }
  })
  const index = Array.from(aliases, ([name, ids]) => [name, Array.from(ids)] as const)
  return {
    catalogue,
    aliases: Object.fromEntries(index),
    conflicts: index.filter(([, ids]) => ids.length > 1),
    edges: constraints(records),
  }
}
export function compileGeography(read: Reader) {
  const reviews = coverage(read)
  const maps = mapLeads(read)
  const db = registry(read)
  const summary = {
    places: db.catalogue.length,
    relations: db.edges.length,
    chapters: reviews.filter((r) => Number.isInteger(Number(r.chapter))).length,
    specials: reviews.filter((r) => r.chapter?.startsWith('kurapika-')).length,
    withLeads: reviews.filter((r) => r.leads.length > 0).length,
    pendingMaps: maps.length,
    primaryVerified: 0,
  }
  return { version: 1, audience: 'editorial', summary, ...db, reviews, maps }
}
export function compileDirectory(root: string) {
  const read = (name: string) => readFileSync(resolve(root, name), 'utf8')
  const result = compileGeography(read)
  const locations = JSON.parse(read('../locations/locations.json')) as { id: string }[]
  const chapters = JSON.parse(read('../chapters/chapters.json')) as { id: string }[]
  for (const place of result.catalogue) {
    if (place.shipLocationId && !locations.some((row) => row.id === place.shipLocationId))
      throw Error('Unknown ship')
  }
  for (const review of result.reviews) {
    if (Number(review.chapter) >= 340 && !chapters.some((row) => row.id === 'ch-' + review.chapter))
      throw Error('Unknown catalogue chapter ' + review.chapter)
  }
  return result
}
if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const root = process.argv[2]
  if (!root) throw Error('Expected path to data/geography')
  process.stdout.write(JSON.stringify(compileDirectory(root), null, 2) + '\n')
}
