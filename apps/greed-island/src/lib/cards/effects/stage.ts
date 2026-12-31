import { gain, storePending, type Book, type Copy, type Material } from '../book'
import { titleOf } from '../catalogue'
import { materialForm } from './materialForm'
import { worldSites } from '@black-whale/island-kit/worldPassages'
import { jobDisplay, type MaterialPresentation } from './materialPresentation'
import type { SpellPresentation } from './spellManifestations'
import { aspect, type Point } from '@black-whale/island-kit/geography'
import { distance, walkable } from '../../terrain'
import { townResidentProps } from '../../townResidents'
import type { FieldProp } from './state'
import { choiceArtifacts } from './worldChoices'
import { exchangeActors, worldActors } from './worldActors'
import { caveReturn, sectorStations, villageOnIsland } from './worldStations'
import { seaPassageProps } from './seaPassages'

export { materialForm }

export type Placement = { point: Point; sector?: string; height?: number }
export type CueKind =
  'book' | 'gain' | 'spell' | 'flight' | 'angel' | 'dice' | 'gem' | 'use' | 'encounter' | 'store'
export type CardCue = {
  kind: CueKind
  id?: string
  at: number
  wallAt?: number
  from: Placement
  variant?: string
  spell?: SpellPresentation
  item?: MaterialPresentation
}
export type CardStage = {
  locate: (reach?: number) => Placement
  revision?: () => number | undefined
  emit: (
    kind: CueKind,
    id?: string,
    presentation?: {
      from?: Placement
      variant?: string
      spell?: SpellPresentation
      item?: MaterialPresentation
    },
  ) => void
}

export function islandPlacement(
  origin: Point,
  heading: number,
  { bridgeOpen, reach = 1.8 }: { bridgeOpen: boolean; reach?: number },
): Placement {
  const point = {
    x: origin.x + reach * Math.sin(heading) - 0.76 * Math.cos(heading),
    y: origin.y + (reach * Math.cos(heading) + 0.76 * Math.sin(heading)) * aspect,
  }
  return { point: walkable(point, bridgeOpen) ? point : { ...origin } }
}

export function placePendingArtifacts(book: Book, stage: CardStage) {
  for (const [index, item] of book.pending.entries()) {
    if (item.placement) continue
    const spot = stage.locate()
    spot.point.x += (index % 5) * 0.39
    spot.point.y += Math.floor(index / 5) * 0.36
    item.placement = spot
  }
}

export function storeInScene(
  { book, stage }: { book: Book; stage?: CardStage },
  artifact: FieldProp,
  pocket: 'specified' | 'free',
) {
  const count = book[pocket].length
  const message = storePending(book, artifact.key, pocket)
  if (book[pocket].length > count) {
    stage?.emit('store', artifact.id, { from: artifact.placement ?? { point: artifact.point } })
  }
  return message
}

function freePlacement(book: Book, stage: CardStage) {
  const preferred = stage.locate()
  const nearby = book.material.flatMap(({ placement, used }) =>
    placement?.sector === preferred.sector && placement && !used ? [placement.point] : [],
  )
  const candidates = [preferred, ...[2.65, 3.35, 1.15].map((reach) => stage.locate(reach))]
  return (
    candidates.find(({ point }) => nearby.every((other) => distance(point, other) > 0.62)) ??
    preferred
  )
}

export function gainInScene(context: { book: Book; stage?: CardStage }, copy: Copy) {
  const { book, stage } = context
  if (book.outside || ![...book.free, ...book.specified].some(({ key }) => key === copy.key))
    return 'Cet exemplaire n’est plus disponible.'
  const message = gain(book, copy)
  const material = book.material.find(({ key }) => key === copy.key)
  if (material && stage) {
    material.placement = freePlacement(book, stage)
    stage.emit(copy.id === '081' ? 'gem' : 'gain', copy.id)
  }
  return message
}

export function exposeInScene(book: Book, copy: Copy, stage: CardStage | undefined) {
  if (
    !stage ||
    book.outside ||
    ![...book.specified, ...book.free].some(({ key }) => key === copy.key)
  )
    return 'Prends une carte en main sur le terrain.'
  const placement = freePlacement(book, stage)
  book.field.props = book.field.props
    .filter(({ copyKey }) => !copyKey)
    .concat({
      key: -1_000 - copy.key,
      copyKey: copy.key,
      id: copy.id,
      form: 'card',
      name: titleOf(copy.id),
      point: placement.point,
      size: 0.88,
      placement,
    })
  return `${titleOf(copy.id)} est présentée sur le terrain.`
}

function legacySector(prop: FieldProp, material: Material | undefined, sector?: string) {
  return sector ? prop.site : material?.placement?.sector
}

function inSceneProp(prop: FieldProp, material: Material | undefined, sector?: string) {
  const { placement } = prop
  const scene = placement ? placement.sector : legacySector(prop, material, sector)
  if (scene !== sector) return
  const point = placement?.point ?? (sector ? oldSectorPoint(prop.point) : prop.point)
  return { ...prop, id: material ? material.id : prop.id, point }
}

const largeModels: Record<string, number> = { '25008': 3.2, '25003': 1.65, '527': 1.6 }

function placedMaterial(material: Material, sector?: string): FieldProp | undefined {
  const { id, key, placement, used } = material
  if (used || !placement || placement.sector !== sector) return
  const size = largeModels[id] ?? 1
  return {
    key,
    id,
    form: materialForm(id),
    placement,
    point: placement.point,
    name: titleOf(id),
    size,
  }
}

function includeFieldObjects(
  book: Book,
  {
    byKey,
    material,
    sector,
  }: {
    byKey: Map<number, FieldProp>
    material: Map<number, Material>
    sector?: string
  },
) {
  const active = book.field.props.filter(
    ({ name }) => name !== 'Rayon du Bouclier de la foi · 20 m',
  )
  for (const prop of active) {
    if (prop.copyKey) {
      const copy = [...book.specified, ...book.free].find(({ key }) => key === prop.copyKey)
      if (copy && prop.placement?.sector === sector) {
        byKey.set(prop.key, { ...prop, id: copy.id, name: titleOf(copy.id) })
      }
      continue
    }
    const item = material.get(prop.key)
    if (item?.used) continue
    const visible = inSceneProp(prop, item, sector)
    if (visible) byKey.set(prop.key, visible)
  }
}

function offstageObjects(book: Book) {
  return new Set(
    book.field.jobs.flatMap((job) => {
      if (job.delivery) return [job.delivery.key]
      if (job.event === 'repair' && job.key !== Number(job.value)) return [Number(job.value)]
      return []
    }),
  )
}

export function sceneArtifacts(book: Book, sector?: string) {
  const byKey = new Map<number, FieldProp>()
  const offstage = offstageObjects(book)
  const material = new Map(book.material.map((item) => [item.key, item]))
  for (const item of material.values()) {
    if (offstage.has(item.key)) continue
    const prop = placedMaterial(item, sector)
    if (prop) byKey.set(item.key, prop)
  }
  book.pending.forEach(({ id, key, placement }) => {
    if (placement && placement.sector === sector)
      byKey.set(key, {
        key,
        id,
        form: 'card',
        placement,
        point: placement.point,
        name: titleOf(id),
        size: 0.75,
      })
  })
  includeFieldObjects(book, { byKey, material, sector })
  const props = [...byKey.values()]
    .filter(({ key }) => !offstage.has(key))
    .map((prop) => dressArtifact(book, byKey, prop))
    .concat(choiceArtifacts(book, sector))
  return sector
    ? [...props, ...sectorStations(book, sector), ...exchangeActors(book, sector)]
    : [
        ...props,
        ...seaPassageProps(book),
        ...caveReturn(book),
        ...worldActors(book),
        ...townResidentProps(),
        ...villageOnIsland(book),
        ...guideArtifact(book),
      ]
}

function attached(book: Book, byKey: Map<number, FieldProp>, key: number): FieldProp['link'] {
  const connection = book.field.fields[`liaison:${key}`]
  if (!connection) return
  const [a, b] = connection.split('+').map((value) => byKey.get(Number(value))?.point)
  return a && b ? [a, b] : undefined
}

const displayFor: Record<string, (book: Book, key: number) => string | undefined> = {
  '003': () => 'spring',
  '011': (book, key) => book.field.fields[`plateau:${key}`],
  '036': (book, key) => (book.field.jobs.some((job) => job.key === key) ? 'busy' : 'ready'),
  '046': dailyOutput,
  '049': (book, key) => (book.field.fields[`compagnon:${key}`] ? 'installed' : undefined),
  '051': (book, key) => book.field.fields[`compagnon:${key}`],
  '098': dailyOutput,
  '15979': vesselFill,
  '15980': vesselFill,
}

function dailyOutput(book: Book, key: number) {
  const field = book.field
  const today = Math.floor((Date.now() + field.offset) / 86_400_000)
  return field.fields[`quotidien:${key}`] === String(today) ? 'produced' : 'ready'
}

function vesselFill(book: Book, key: number) {
  return book.field.fields[`récipient:${key}`]
}

function artifactInscription(book: Book, prop: FieldProp) {
  if (prop.id === '100') return book.visited.join('|')
  if (prop.id === '101') return '12|13|18|20|21|22|23|24'
  return book.field.fields[`affiche:${prop.key}`]
}

function dressArtifact(book: Book, byKey: Map<number, FieldProp>, prop: FieldProp): FieldProp {
  return {
    ...prop,
    broken: book.field.fields[`repair:${prop.key}`] === 'cassé',
    display:
      displayFor[prop.id ?? '']?.(book, prop.key) ?? jobDisplay(book.field, prop.id, prop.key),
    inscription: artifactInscription(book, prop),
    link: attached(book, byKey, prop.key),
  }
}

function guideArtifact(book: Book): FieldProp[] {
  const site = book.field.fields['repère-sort']
  const point = site ? worldSites.get(site) : undefined
  return point
    ? [
        {
          key: -1060,
          form: 'spell-guide',
          size: 2,
          point,
          name: 'Destination indiquée',
        },
      ]
    : []
}

function oldSectorPoint(point: Point) {
  return {
    x: 2.2 + (Math.round(point.x * 10) % 35) / 10,
    y: -2.5 - (Math.round(point.y * 10) % 36) / 10,
  }
}

export function nearestArtifact(
  props: FieldProp[],
  point: Point,
  distance: (a: Point, b: Point) => number,
) {
  let nearest: FieldProp | undefined
  let range = Infinity
  for (const prop of props) {
    if (!prop.id || prop.form === 'barrier') continue
    const gap = distance(prop.point, point)
    if (gap > Math.min(3.8, 1.8 + prop.size * 0.6) || gap >= range) continue
    nearest = prop
    range = gap
  }
  return nearest
}
