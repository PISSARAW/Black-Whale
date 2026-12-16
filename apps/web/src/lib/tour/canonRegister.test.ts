import { it, expect } from 'vitest'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import * as THREE from 'three'
import { theShip, type TierPlan } from './blueprint'
import { TierView, type TierRoomView } from './TierView'
import { detailTagRangesOf } from './detailTag'
import { createDeckMaterials } from './deckMaterials'
import { qualityProfile } from './quality'
import { EMPTY_WORLD } from './hatsu'
import { viewsForSpace } from './mangaViews'
import { unverifiedSurface } from './canonEvidence'
import { chapterChanges, claimIssues, geometryWarnings, references } from './canonAudit'
import { canonClaims } from './canonClaims'
import chapters from '../../../../../data/chapters/chapters.json'
import events from '../../../../../data/events/events.json'

const ship = theShip()
const dir = resolve(import.meta.dirname, '../../../../../data/ship')
const file = (name: string) => resolve(dir, 'canon-' + name + '.csv')
const read = (name: string) => (existsSync(file(name)) ? readFileSync(file(name), 'utf8') : '')
const digest = (data: unknown) =>
  createHash('sha256').update(JSON.stringify(data)).digest('hex').slice(0, 20)
const catalog = Object.fromEntries(
  chapters.map((c) => [c.number, digest([c, events.filter((e) => e.chapter === c.number)])]),
)
function surfaceStats(room: TierRoomView) {
  const tags = new Map<string, unknown>()
  let batches = 0,
    unverified = 0
  const geometry = createHash('sha256')
  for (const root of [room.details, room.doors])
    root?.traverse((o) => {
      const m = o as THREE.Mesh
      if (!m.isMesh) return
      batches++
      const position = m.geometry.getAttribute('position')
      // Quantise procedural geometry to the millimetre before comparison.
      for (let i = 0; i < position.count; i += 512) {
        const points = []
        for (let j = i; j < Math.min(position.count, i + 512); j++)
          points.push(position.getX(j), position.getY(j), position.getZ(j))
        geometry.update(points.map((n) => Math.round(n * 1000)).join(',') + ';')
      }
      const fallback = unverifiedSurface(o)
      if (fallback) unverified++
      const ranges = detailTagRangesOf(o)
      for (const { tag } of ranges) tags.set(tag.id, tag)
      geometry.update(JSON.stringify(ranges))
      if (!ranges.length && !fallback) throw Error('Missing evidence ' + room.spaceId)
    })
  return { tags: tags.size, batches, unverified, geometry: geometry.digest('hex').slice(0, 20) }
}
const columns =
  'space,origin,chapters,views,paginated,structures,nonPanelStructures,detailBatches,explicitTags,batchesWithUnverifiedFaces,review,footprintHash,itemsHash,viewsHash,detailHash,referenceHash'
function record(room: TierRoomView, plan: TierPlan) {
  const space = ship.spaces.get(room.spaceId)!
  const views = viewsForSpace(space.id),
    items = plan.structures.filter((s) => s.spaceId === space.id)
  const details = surfaceStats(room)
  const refs = [...new Set([...references(space.sourceFr), ...views.map((v) => v.chapter)])].sort()
  const warnings = geometryWarnings(space, plan, views)
  if (!refs.length && space.provenance === 'panel') warnings.push('check citation')
  for (const n of refs) if (!catalog[n]) warnings.push('check chapter ' + n)
  const links = plan.doorways.filter((d) => d.a === space.id || d.b === space.id)
  return [
    space.id,
    space.provenance,
    refs.join('|'),
    views.length,
    views.filter((v) => v.pages).length,
    items.length,
    items.filter((i) => i.provenance !== 'panel').length,
    details.batches,
    details.tags,
    details.unverified,
    warnings.join('|'),
    digest([space.footprint, space.floor, space.ceiling, plan.tier.ceiling, links]),
    digest(items),
    digest(views),
    details.geometry,
    digest([space.source, space.sourceFr, canonClaims.filter((c) => c.spaceId === space.id)]),
  ].join(',')
}
function inventory() {
  const view = new TierView(
    THREE,
    createDeckMaterials(THREE, qualityProfile({ tier: 'low', coarse: false })),
  )
  const rows = [columns]
  for (const plan of ship.plans.values()) {
    const built = view.build({ ship, tierId: plan.tier.id, reveal: false, world: EMPTY_WORLD })
    try {
      for (const room of built.rooms) rows.push(record(room, plan))
    } finally {
      view.dispose(built)
    }
  }
  return rows.join('\n') + '\n'
}
function fields(data: string) {
  return data
    .trim()
    .split('\n')
    .slice(1)
    .map((line) => line.split(','))
}
function revisions(old: string, next: string) {
  const before = new Map(fields(old).map((row) => [row[0], row]))
  const changes = []
  for (const row of fields(next)) {
    const prior = before.get(row[0])
    before.delete(row[0])
    if (!prior) {
      changes.push([row[0], 'added', '-', row[1]])
      continue
    }
    columns.split(',').forEach((key, i) => {
      if (prior[i] !== row[i]) changes.push([row[0], key, prior[i], row[i]])
    })
  }
  for (const [id, row] of before) changes.push([id, 'removed', row[1], '-'])
  return changes
}
function update(next: string, versions: string, changed: string[]) {
  const reason = process.env.TOUR_REVIEW
  if (!reason || /[\r\n,]/.test(reason))
    throw Error('Provide TOUR_REVIEW with a documented decision, without commas')
  const old = read('rooms')
  const lines = old ? revisions(old, next) : [['all', 'baseline', '-', String(ship.spaces.size)]]
  const date = new Date().toISOString().slice(0, 10)
  const previous = Object.fromEntries(fields(read('chapters')))
  for (const n of changed)
    lines.push(['chapter-' + n, 'catalog', previous[n] ?? '-', catalog[n] ?? '-'])
  const journal = read('history') || 'date,target,field,from,to,reason\n'
  writeFileSync(
    file('history'),
    journal + lines.map((row) => [date, ...row, reason].join(',') + '\n').join(''),
  )
  writeFileSync(file('rooms'), next)
  writeFileSync(file('chapters'), versions)
}
it('reviews the full geometry and chapter register before accepting a new edition', () => {
  const next = inventory()
  const versions =
    'chapter,digest\n' +
    Object.entries(catalog)
      .map((pair) => pair.join(','))
      .join('\n') +
    '\n'
  const changed = chapterChanges(Object.fromEntries(fields(read('chapters'))), catalog)
  const rows = fields(next)
  expect(new Set(rows.map((r) => r[0])).size).toBe(ship.spaces.size)
  expect(rows.length).toBe(ship.spaces.size)
  reviewQueue(rows, changed)
  for (const plan of ship.plans.values()) {
    const claims = canonClaims.filter((c) => plan.spaces.some((s) => s.id === c.spaceId))
    expect(claimIssues(claims, plan)).toEqual([])
  }
  for (const c of canonClaims) expect(ship.spaces.has(c.spaceId) && !!catalog[c.chapter]).toBe(true)
  if (process.env.TOUR_REVIEW && !process.env.CI) update(next, versions, changed)
  expect(
    read('chapters') === versions,
    'Review catalog changes before recording the new chapter',
  ).toBe(true)
  expect(revisions(read('rooms'), next).slice(0, 12)).toEqual([])
  expect(read('history')).toContain('baseline')
}, 120000)

function reviewQueue(rows: string[][], changed: string[]) {
  if (!changed.length) return
  const queue = rows.flatMap((row) => {
    const [id, origin, refs] = row
    const reasons = []
    if (refs.split('|').some((n) => changed.includes(n))) reasons.push('citation')
    if (origin !== 'panel') reasons.push(origin)
    if (Number(row[6]) > 0) reasons.push('objects')
    if (Number(row[9]) > 0) reasons.push('unverified')
    if (row[10]) reasons.push('warning')
    return reasons.length ? [[id, reasons.join('|')]] : []
  })
  const output = ['space,reason', ...queue.map((r) => r.join(','))].join('\n') + '\n'
  if (process.env.TOUR_QUEUE) writeFileSync(process.env.TOUR_QUEUE, output, { flag: 'wx' })
  console.warn(
    'Chapter changes',
    changed.join(' '),
    'review',
    queue.length,
    'rooms. Set TOUR_QUEUE to a new file to export the list.',
  )
}
