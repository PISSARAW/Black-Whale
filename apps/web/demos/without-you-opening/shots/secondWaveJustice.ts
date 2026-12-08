import * as THREE from 'three'
import { floorOf, theShip } from '../../../src/lib/tour/blueprint'
import { EMPTY_WORLD } from '../../../src/lib/tour/cast/worldPieces'
import { createDeckMaterials } from '../../../src/lib/tour/deckMaterials'
import type { DoorGroupWithAnimators } from '../../../src/lib/tour/doorView'
import { qualityProfile } from '../../../src/lib/tour/quality'
import { TierView } from '../../../src/lib/tour/TierView'
import { performer } from '../cast'
import { v } from '../escapeCamera'
import { arc, type MouthAt } from '../passage'

export const justice = 'tier-2-ministry-of-justice'
export const officeRoom = `${justice}-deputy-office`
export const hearingRoom = `${justice}-interrogation`
export const justiceHall = `${justice}-hall`
export const protectedRoom = `${justice}-witness-protection`

export type Speech = [string, number, number]
export type SpeechAt = (t: number) => MouthAt

export function spoken(t: number, lines: Speech[]): MouthAt {
  return (speaker) => {
    const line = lines.find(([name, start, end]) => speaker === name && start <= t && t < end)
    if (!line) return undefined
    const [, start, end] = line
    const flow = Math.sin((t - start) * 36) ** 2 * (0.65 + 0.35 * Math.sin(t * 12.9) ** 2)
    return [flow * 0.64 * arc(t, [start, start + 0.086, end - 0.12, end]), 0.94 + 0.19 * flow]
  }
}

export function justiceDeck(selected: string[], anchor: THREE.Vector3) {
  const ship = theShip()
  const tierId = 'interior-justice-bureau'
  const plan = ship.plans.get(tierId)!
  const view = new TierView(
    THREE,
    createDeckMaterials(THREE, qualityProfile({ tier: 'low', coarse: false })),
  )
  const built = view.build({ ship, world: EMPTY_WORLD, tierId, reveal: false, dustScale: 0 })
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x282a37)
  const roomSet = new Set(selected)
  for (const room of built.rooms) {
    for (const object of [
      room.mesh,
      room.patterns,
      room.details,
      room.fittings,
      room.panes,
      room.doors,
    ]) {
      if (object) object.visible = roomSet.has(room.spaceId)
    }
    room.edges.visible = false
    room.seams.visible = false
    const doors = room.doors as DoorGroupWithAnimators | undefined
    if (doors?.children[0]) doors.children[0].onBeforeRender = () => {}
    doors?.animatedDoors?.forEach((door) => door.setOpen(true))
  }
  if (built.lampAir) built.lampAir.visible = false
  const floor = floorOf(ship.spaces.get(selected[0]!)!, plan.tier)
  built.root.position.set(-anchor.x, -floor, -anchor.z)
  scene.add(built.root, new THREE.HemisphereLight(0xdfe4ee, 0x595566, 1.15))
  const clear = (roomId: string) => {
    const mounted = built.rooms.find((room) => room.spaceId === roomId)?.doors as
      DoorGroupWithAnimators | undefined
    mounted?.animatedDoors?.forEach(({ leaves }) =>
      leaves.forEach(({ hingeGroup }) => {
        hingeGroup.visible = false
      }),
    )
  }
  return { scene, clear }
}

export function practical(
  scene: THREE.Scene,
  mark: { at: THREE.Vector3; color: number; intensity: number; distance?: number },
) {
  const lamp = new THREE.PointLight(mark.color, mark.intensity, mark.distance ?? 8, 1.69)
  lamp.position.copy(mark.at)
  scene.add(lamp)
  return lamp
}

export function cube(size: [number, number, number], color: number, at = v()) {
  const shell = new THREE.Mesh(
    new THREE.BoxGeometry(...size),
    new THREE.MeshStandardMaterial({ color, roughness: 0.55 }),
  )
  shell.position.copy(at)
  return shell
}

export function sister(id: 'kacho' | 'fugetsu', position: [number, number, number]) {
  return performer({ id: `prince-${id}`, position, royalCostume: 'twins-banquet' })
}
