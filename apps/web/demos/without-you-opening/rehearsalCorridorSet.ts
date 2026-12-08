import * as THREE from 'three'
import { floorOf, theShip } from '../../src/lib/tour/blueprint'
import { EMPTY_WORLD } from '../../src/lib/tour/cast/worldPieces'
import { createDeckMaterials } from '../../src/lib/tour/deckMaterials'
import type { DoorGroupWithAnimators } from '../../src/lib/tour/doorView'
import { computeDoorPlacement } from '../../src/lib/tour/doorDetailSurface'
import { KACHO_PREFIX } from '../../src/lib/tour/kachoView'
import { qualityProfile } from '../../src/lib/tour/quality'
import { TierView } from '../../src/lib/tour/TierView'
import { ease } from './cast'
import { doorLatchAt } from './rehearsalCorridorScore.json'

const approach = 'tier-1-royal-residential-approach-1010'
const passage = 'tier-1-princes-front-corridor-starboard'

export function corridorSet() {
  const ship = theShip()
  const plan = ship.plans.get('tier-1')!
  const floor = floorOf(ship.spaces.get(passage)!, plan.tier)
  const view = new TierView(
    THREE,
    createDeckMaterials(THREE, qualityProfile({ tier: 'low', coarse: false })),
  )
  const built = view.build({
    ship,
    world: EMPTY_WORLD,
    tierId: plan.tier.id,
    reveal: false,
    dustScale: 0,
  })
  for (const room of built.rooms) {
    const visible =
      room.spaceId === passage || /-(approach|room)-10(08|10|12|14)$/.test(room.spaceId)
    room.mesh.visible = visible
    room.fittings.visible = visible
    room.patterns.visible = visible
    room.seams.visible = false
    room.edges.visible = false
    if (room.panes) room.panes.visible = visible
    if (room.doors?.children[0]) room.doors.children[0].onBeforeRender = () => {}
  }
  const doorTo = (neighbor: string) => {
    const opening = plan.doorways.find(
      ({ a, b }) => (a === approach && b === neighbor) || (b === approach && a === neighbor),
    )
    if (!opening) return undefined
    const { center } = computeDoorPlacement(plan, opening)
    const owner = built.rooms.find(({ spaceId }) => spaceId === opening.a)
    return (owner?.doors as DoorGroupWithAnimators | null)?.animatedDoors?.find(
      (door) => Math.hypot(door.center[0] - center[0], door.center[1] - center[1]) < 0.08,
    )
  }
  const suiteDoor = doorTo(KACHO_PREFIX)
  const hallDoor = doorTo(passage)
  if (!suiteDoor || !hallDoor) throw Error('Missing the native Room 1010 doors')
  if (built.lampAir) built.lampAir.visible = false
  built.root.position.set(-suiteDoor.center[0], -floor, -suiteDoor.center[1])
  return {
    root: built.root,
    shutDoors(t: number) {
      const angles = [1 - ease(1.28, doorLatchAt, t), 1 - ease(3.97, 4.98, t)]
      for (const [index, door] of [suiteDoor, hallDoor].entries()) {
        for (const leaf of door.leaves)
          leaf.hingeGroup.rotation.y = leaf.baseRotationY + leaf.maxSwing * angles[index]!
      }
    },
  }
}
