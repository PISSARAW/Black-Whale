import type * as Three from 'three'
import { BanquetDetailBuilder } from './banquetDetailBuilder'
import type { TourDetailTag } from './detailTag'
import { wallPoint, type CorridorWallRun } from './corridorWallLayout'
import type { BuiltTierView } from './TierView'

export const hasCabinVent = (id: string) =>
  /^tier-4-general-area-east-cabin-(port|starboard)-[1-8]$/.test(id)
const vents = new WeakMap<Three.Group, Three.Group>()
export function cabinVent(
  THREE: typeof Three,
  wall: CorridorWallRun,
  room: { body: BanquetDetailBuilder; floor: number; tag: TourDetailTag },
) {
  const tag: TourDetailTag = {
    ...room.tag,
    id: 'vent:' + room.tag.spaceId,
    name: 'Sliding vent',
    nameFr: 'Volet d’aération',
    source: 'Functional reconstruction. Use View tools to slide the cover.',
    sourceFr: 'Reconstitution fonctionnelle. Actionnez le volet dans Outils de vue.',
  }
  const strip = (y: number, inset: number, colour: number) => ({
    at: wallPoint(wall, { along: wall.length / 2, y: room.floor + y, inset }),
    rotation: [0, wall.angle, 0] as const,
    colour,
    tag,
  })
  room.body.box([0.76, 0.36, 0.038], strip(1.67, 0.032, 0x283037))
  for (let i = 0; i < 6; i++)
    room.body.box([0.68, 0.019, 0.02], strip(1.545 + i * 0.05, 0.056, 0x8e999b))
  const panel = new BanquetDetailBuilder(THREE)
  panel.box([0.73, 0.34, 0.024], strip(1.67, 0.083, 0x63767b))
  panel.box([0.17, 0.029, 0.03], strip(1.55, 0.105, 0xc0ad7b))
  const cover = panel.finish('cabin-vent-cover')
  cover.position.y = 0.35
  return cover
}
export function attachVent(group: Three.Group, cover: Three.Group) {
  vents.set(group, cover)
  group.add(cover)
}
export class CabinVents {
  private deck?: BuiltTierView | null
  private panels: { id: string; cover: Three.Group }[] = []
  private rebuild(deck: BuiltTierView | null) {
    this.deck = deck
    this.panels = []
    for (const room of deck?.rooms ?? []) {
      const cover = room.details && vents.get(room.details)
      if (cover) this.panels.push({ id: room.spaceId, cover })
    }
  }
  step(
    deck: BuiltTierView | null,
    closed: readonly string[],
    time: { delta: number; calm: boolean },
  ) {
    const changed = this.deck !== deck
    if (changed) this.rebuild(deck)
    for (const { id, cover } of this.panels) {
      const y = closed.includes(id) ? 0 : 0.35
      const amt = time.calm || changed ? 1 : 1 - Math.exp(-11 * Math.max(0, time.delta))
      cover.position.y += (y - cover.position.y) * amt
      if (Math.abs(y - cover.position.y) < 0.001) cover.position.y = y
    }
  }
}
