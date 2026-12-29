import { readDataFile } from './data-files'
import type { Plan } from '$lib/war/desk/model'

type XY = [number, number]
interface Blueprint {
  tiers: { id: string; hull: XY[] }[]
  spaces: { tierId: string; id: string; footprint: XY[]; nameFr: string; name: string }[]
  doors: { a: string; b: string; at: XY; width: number }[]
  structures: {
    kind: string
    height: number
    spaceId: string
    at: XY
    size: XY
    rotation: number
  }[]
}
type Scene = { level: string; tier: string; location: string; references: Record<string, number[]> }
const cabin = 'tier-1-royal-residential-sector-room-1014'
const scenes: Record<string, Scene> = {
  silent: {
    level: 'interior-room-1014',
    tier: 'tier-1',
    location: cabin,
    references: { [cabin + '-living']: [0, 1, 2], [cabin + '-bathroom']: [3] },
  },
  pod: {
    level: 'interior-lifeboat',
    tier: 'tier-1-c',
    location: 'tier-1-lifeboats-port-pod-cabin',
    references: { 'tier-1-lifeboats-port-pod-cabin': [1, 2] },
  },
  twins: {
    level: 'tier-1-c',
    tier: 'tier-1-c',
    location: 'tier-1-lifeboats-port',
    references: { 'tier-1-lifeboats-port': [1, 2], 'tier-1-lifeboats-starboard': [1, 2] },
  },
  lineage: {
    level: 'interior-beyond-cell',
    tier: 'tier-1-b',
    location: 'tier-1-vvip-prison-beyond',
    references: { 'tier-1-vvip-prison-beyond-cell': [0] },
  },
  rights: {
    level: 'tier-3',
    tier: 'tier-3',
    location: 'tier-3-central-hospital',
    references: { 'tier-3-central-courthouse': [0], 'tier-3-central-hospital': [1] },
  },
  'heil-ly': {
    level: 'interior-room-3101',
    tier: 'tier-3-b',
    location: 'tier-3-residential-room-3101',
    references: { 'tier-3-residential-room-3101-living': [0, 1, 2] },
  },
}
function bounds(points: XY[]) {
  const x = points.map((p) => p[0])
  const y = points.map((p) => p[1])
  const left = Math.min(...x),
    top = Math.min(...y)
  return [left, top, Math.max(...x) - left, Math.max(...y) - top]
}
function shape(points: XY[]) {
  return 'M' + points.map((p) => p.join(',')).join('L') + 'Z'
}
// Send geometry only. Names of unrelated rooms and the blueprint's source notes may spoil later chapters.
export async function warPlan(key: string, count: number, fr: boolean): Promise<Plan> {
  const { level, tier, location, references } = scenes[key]
  const data = await readDataFile<Blueprint>('ship/blueprint.json')
  const spaces = data.spaces.filter((s) => s.tierId === level)
  const hull = key === 'pod' ? spaces[0].footprint : data.tiers.find((t) => t.id === level)!.hull
  // The two launch bays are outboard of the main deck envelope.
  const extent = bounds([...hull, ...spaces.flatMap((s) => s.footprint)])
  const rooms = spaces.map((s) => {
    const [left, top, w, h] = bounds(s.footprint)
    const refs = (references[s.id] ?? []).filter((i) => i < count)
    const visible = level.startsWith('interior-') || refs.length
    const name = visible ? ((fr ? s.nameFr : s.name) ?? s.name).split(' — ')[0] : ''
    return {
      vertices: s.footprint,
      path: shape(s.footprint),
      key: visible ? s.id : '',
      name,
      x: left + w / 2,
      y: top + h / 2,
      refs,
    }
  })
  const ids = new Set(spaces.map((s) => s.id))
  const fittings = data.structures
    .filter((s) => ids.has(s.spaceId))
    .map((s) => ({
      kind: s.kind,
      height: s.height,
      x: s.at[0],
      y: s.at[1],
      w: s.size[0],
      h: s.size[1],
      angle: s.rotation,
    }))
  const doors = data.doors
    .filter((d) => ids.has(d.a) && ids.has(d.b))
    .map(({ at, width }) => ({ at, width }))
  return {
    tier,
    location,
    hull,
    doors,
    outline: shape(hull),
    view: extent.join(' '),
    rooms,
    fittings,
  }
}
