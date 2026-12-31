import { attachVent, cabinVent, hasCabinVent } from './cabinVent'
import { BanquetDetailBuilder } from './banquetDetailBuilder'
import { ceilingOf, floorOf } from './blueprint'
import { corridorWallRuns, wallPoint, type CorridorWallRun } from './corridorWallLayout'
import { appearanceOf, type RoomAppearance } from './roomAppearance'
import type { RoomDetailOptions } from './TierView'
import type { Space } from '@black-whale/scene-kit/tour/types'
import type { TourDetailTag } from './detailTag'

/** Architectural finishes only. No added solids, openings or named possessions. */
function styleFor(s: Space) {
  if (s.id.endsWith('-void') || /exterior|gangway/.test(s.id)) return 'seam'
  if (s.category === 'medical') return 'washable'
  if (s.category === 'quarters' || s.category === 'residential') return 'panels'
  if (['prison', 'infrastructure', 'military', 'evacuation'].includes(s.category)) return 'steel'
  return 'rail'
}
interface Lining {
  into: BanquetDetailBuilder
  finish: ReturnType<typeof styleFor>
  palette: RoomAppearance
  floor: number
  height: number
  tag: TourDetailTag
}
function dressRun(context: Lining, run: CorridorWallRun) {
  const { into, palette: p, finish, floor, height, tag } = context
  const rotation = [0, run.angle, 0] as const
  const middle = run.length / 2
  function strip(y: number, size: [number, number], paint: { colour: number; along?: number }) {
    const at = wallPoint(run, { along: paint.along ?? middle, y: floor + y, inset: 0.014 })
    into.plane(size, { at, rotation, colour: paint.colour, tag })
  }
  const span = run.length - 0.05
  strip(0.075, [span, 0.14], { colour: p.metal })
  if (finish === 'seam') return
  const belt = Math.min(1.02, height * 0.42)
  const rail = finish === 'panels' ? p.wood : p.metal
  const centre = wallPoint(run, { along: middle, y: floor + belt, inset: 0.027 })
  into.box([span, 0.068, 0.046], { at: centre, rotation, colour: rail, tag })
  strip(height - 0.16, [span, 0.065], { colour: rail })
  const count = Math.min(16, Math.max(1, Math.round(span / 2.1)))
  const pitch = span / count
  for (let i = 0; i < count; i++) {
    const along = 0.025 + (i + 0.5) * pitch
    if (finish === 'panels') {
      strip(0.24, [pitch - 0.25, 0.038], { along, colour: p.wood })
      strip(belt - 0.15, [pitch - 0.25, 0.038], { along, colour: p.wood })
      for (const sign of [-1, 1])
        strip((belt + 0.09) / 2, [0.035, belt - 0.39], {
          along: along + (sign * (pitch - 0.28)) / 2,
          colour: p.wood,
        })
    } else if (finish === 'steel') {
      strip(height * 0.5, [0.045, height - 0.36], { along, colour: p.metal })
      for (const y of [0.23, height - 0.29]) strip(y, [0.09, 0.055], { along, colour: p.accent })
    } else {
      strip(belt + 0.095, [pitch - 0.06, finish === 'washable' ? 0.1 : 0.027], {
        along,
        colour: p.accent,
      })
    }
  }
}

export function liningTag(s: Space): TourDetailTag {
  return {
    id: 'lining:' + s.id,
    spaceId: s.id,
    name: 'Bulkhead finish',
    nameFr: 'Habillage de cloison',
    provenance: 'inferred',
    reconstructionRole: 'functional-reconstruction',
    source:
      'Finish reconstructed along the existing wall runs. The trim and colours are interpretive.',
    sourceFr:
      'Habillage reconstitué sur les pans de mur existants. Les moulures et les couleurs sont interprétées.',
  }
}
export function lineCompartment(options: RoomDetailOptions) {
  const { THREE, plan, spaceId, reveal } = options
  if (reveal) return null
  const space = plan.spaces.find((s) => s.id === spaceId)
  if (!space || space.openAir) return null
  const into = new BanquetDetailBuilder(THREE)
  const context: Lining = {
    into,
    palette: appearanceOf(space, plan.tier),
    finish: styleFor(space),
    floor: floorOf(space, plan.tier),
    height: ceilingOf(space, plan.tier),
    tag: liningTag(space),
  }
  const runs = corridorWallRuns(plan, space)
  for (const run of runs) dressRun(context, run)
  const longest = runs.sort((a, b) => b.length - a.length)[0]
  const cover =
    longest && hasCabinVent(space.id)
      ? cabinVent(THREE, longest, { body: into, floor: context.floor, tag: context.tag })
      : null
  const group = into.finish('compartment-lining')
  if (cover) attachVent(group, cover)
  return group.children.length ? group : null
}
