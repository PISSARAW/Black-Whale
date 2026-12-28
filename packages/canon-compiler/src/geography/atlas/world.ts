import { islandPoint } from './voyage.js'
import { lakeKm, windowKm, humanKm } from './planet.js'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { compileDirectory } from '../compile.js'
import { checkPoint, type Point } from '../coordinates.js'
import { frame, sizes, polygon, vertices, type Area } from './projection.js'
import { mainlands } from './mainlands.js'
import { islands } from './islands.js'
import { powers } from './powers.js'
import { members, mitene } from './mitene.js'
import { landmarks } from './landmarks.js'
import { scaleStudy, imageArea } from './scale.js'

const lake = polygon(
  { id: 'mobius', place: 'he-109', source: 'layout', view: 'lake' },
  vertices(
    '74,239 113,165 194,116 274,87 339,94 420,135 495,138 569,115 634,83 738,96 810,119 888,186 929,266 903,309 913,379 835,453 764,474 679,503 593,470 507,455 425,469 355,505 257,486 164,446 130,398 87,346',
    'lake',
  ).map(([x, y]): Point => [
    0.5 + (((x * 1000 - 501.5) / 855) * lakeKm.width) / windowKm.width,
    0.5 + (((y * 600 - 294) / 422) * lakeKm.height) / windowKm.height,
  ]),
)
const destination = polygon(
  { id: 'new-continent', place: 'he-120', source: 'voyage', view: 'lake', host: 'mobius' },
  vertices(
    '689,239 707,251 717,279 713,304 728,322 720,341 693,347 671,338 665,316 674,302 671,271',
    'lake',
  ).map(islandPoint),
)
// Only the area between the view clipping boundary and the lake is drawn as land.
const exterior = polygon(
  { id: 'dark-window', place: 'he-110', source: 'layout', view: 'lake' },
  vertices('0,0 1000,0 1000,600 0,600', 'lake'),
)
const width = humanKm.width / windowKm.width
const height = humanKm.height / windowKm.height
const inset = {
  start: [0.5 - width / 2, 0.5 - height / 2] as Point,
  end: [0.5 + width / 2, 0.5 + height / 2] as Point,
}
export const outerAtlas = { lake, destination, inset }
export function toLake(p: Point): Point {
  checkPoint(frame('human'), p)
  const [x, y] = inset.start
  return [x + p[0] * (inset.end[0] - x), y + p[1] * (inset.end[1] - y)]
}
export function toHuman([x, y]: Point): Point {
  const [u, v] = inset.start
  const result: Point = [(x - u) / (inset.end[0] - u), (y - v) / (inset.end[1] - v)]
  checkPoint(frame('human'), result)
  return result
}
type Edge = readonly [Point, Point]
function edges(a: Area): Edge[] {
  return a.points.slice(1).map((p, i) => [a.points[i]!, p])
}
function side([[x, y], [u, v]]: Edge, [a, b]: Point) {
  const cross = (u - x) * (b - y) - (v - y) * (a - x)
  return Math.abs(cross) < 1e-12 ? 0 : Math.sign(cross)
}
function onEdge(e: Edge, p: Point) {
  const [a, b] = e
  return (
    side(e, p) === 0 &&
    (p[0] - a[0]) * (p[0] - b[0]) <= 1e-12 &&
    (p[1] - a[1]) * (p[1] - b[1]) <= 1e-12
  )
}
function crosses(a: Edge, b: Edge) {
  return side(a, b[0]) * side(a, b[1]) < 0 && side(b, a[0]) * side(b, a[1]) < 0
}
export function locate(area: Area, p: Point) {
  let inside = false
  for (const e of edges(area)) {
    if (onEdge(e, p)) return 'boundary'
    const [[x, y], [u, v]] = e
    if (y > p[1] !== v > p[1] && p[0] < x + ((p[1] - y) * (u - x)) / (v - y)) inside = !inside
  }
  return inside ? 'inside' : 'outside'
}
function touch(a: Edge, b: Edge) {
  return crosses(a, b) || a.some((p) => onEdge(b, p)) || b.some((p) => onEdge(a, p))
}
export function simple(area: Area) {
  const list = edges(area)
  for (const [i, e] of list.entries()) {
    const next = list[(i + 1) % list.length]!
    if (onEdge(e, next[1]) || onEdge(next, e[0])) throw Error('Fold ' + area.id)
    for (let j = i + 2; j < list.length; j++) {
      if (i === 0 && j === list.length - 1) continue
      if (touch(e, list[j]!)) throw Error('Self-intersection ' + area.id)
    }
  }
}
function samples(a: Area): Point[] {
  return edges(a).flatMap(([p, q]) => [p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2] as Point])
}
function cuts(a: Area, b: Area) {
  return edges(a).some((e) => edges(b).some((f) => crosses(e, f)))
}
function containsVertex(a: Area, b: Area) {
  return samples(b).some((p) => locate(a, p) === 'inside')
}
export function disjoint(group: Area[]) {
  for (const [i, a] of group.entries()) {
    for (const b of group.slice(i + 1)) {
      if (
        cuts(a, b) ||
        containsVertex(a, b) ||
        containsVertex(b, a) ||
        a.points.every((p) => locate(b, p) === 'boundary')
      ) {
        throw Error('Overlap ' + a.id + ' / ' + b.id)
      }
    }
  }
}
export function within(child: Area, parent: Area) {
  if (
    child.view !== parent.view ||
    cuts(child, parent) ||
    samples(child).some((p) => locate(parent, p) === 'outside')
  )
    throw Error('Outside host ' + child.id)
}
export const land = [...mainlands, ...islands, mitene]
const regions = [...powers, ...members]
function validateAtlas() {
  const all = [...land, ...regions, lake, exterior, destination]
  const index = new Map(all.map((area) => [area.id, area]))
  if (index.size !== all.length) throw Error('Duplicate shape')
  for (const area of all) {
    simple(area)
    if (area.host) within(area, index.get(area.host)!)
  }
  disjoint(land)
  disjoint(regions)
  for (const mark of landmarks) {
    if (locate(index.get(mark.host)!, mark.point) !== 'inside')
      throw Error('Offshore ' + mark.place)
  }
  const total = members.reduce((sum, m) => sum + imageArea(m), 0)
  if (Math.abs(total - imageArea(mitene)) > 1e-7) throw Error('Mitene coverage')
  const box = polygon(
    { id: 'inset', view: 'lake', source: 'layout' },
    [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ].map(([x, y]) => toLake([x!, y!])),
  )
  within(box, lake)
  disjoint([box, destination])
  return all
}
export function buildAtlas(root: string) {
  const db = compileDirectory(root)
  const all = validateAtlas()
  const placed = new Set(
    [...all.map((a) => a.place), ...landmarks.map((m) => m.place)].filter(Boolean),
  )
  const names = new Map(db.catalogue.map((p) => [p.id, p.aliases]))
  for (const id of placed) if (id && !names.has(id)) throw Error('Unknown place ' + id)
  return {
    version: 1,
    audience: 'editorial',
    level: 'hypothesis',
    sizes,
    inset,
    land,
    regions,
    landmarks,
    outer: {
      lake,
      destination,
      exterior: { ...exterior, holes: [lake.points.slice().reverse()], clipped: true },
    },
    scaleStudy,
    labels: Object.fromEntries(
      db.catalogue.filter((p) => placed.has(p.id)).map((p) => [p.id, p.aliases]),
    ),
    unresolved: db.catalogue.filter((p) => !placed.has(p.id)).map((p) => p.id),
  }
}
if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  if (!process.argv[2]) throw Error('Expected data/geography directory')
  process.stdout.write(JSON.stringify(buildAtlas(process.argv[2]), null, 2) + '\n')
}
