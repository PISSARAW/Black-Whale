import { Group, Mesh, BoxGeometry, MeshStandardMaterial } from 'three'
import {
  buildReceptionHall,
  buildDwunRoom,
} from '../../../../../../greed-island/src/lib/three/atlasPlaces/chateau-limeiro'
import type { ViewStop } from '../originals'
import { surface } from './surface'

// The atlas displays cutaway rooms beside the exterior. Separate them for
// first-person visits so the gym never appears offshore in the lighthouse view.
function gym(tower: Group) {
  const room = new Group()
  for (const name of ['Plancher, portes et panneau du gymnase', 'Ring de balle au prisonnier']) {
    const group = tower.getObjectByName(name)!
    group.position.x = 21.2
    room.add(group)
  }
  return room
}
type Room = { root: Group; label: [string, string]; floor: number; z: number; look: number }
function roomsFor(name: string, model: Group): Room[] {
  if (name === 'lighthouse')
    return [{ root: gym(model), label: ['Gym', 'Gymnase'], floor: 1.15, z: 3.26, look: 0.025 }]
  if (name === 'castle')
    return [
      { root: buildReceptionHall(), label: ['Hall', 'Hall'], floor: 1.18, z: 3.93, look: -0.15 },
      {
        root: buildDwunRoom(),
        label: ['Dwun’s room', 'Chambre de Dwun'],
        floor: 1.19,
        z: 3.18,
        look: -0.055,
      },
    ]
  return []
}
export function interiors(name: string, model: Group, scale: number) {
  const rooms = roomsFor(name, model).map(({ root, label, floor, z, look }, i) => {
    const x = 200 * (i + 1)
    const top = surface(root)
    const study = i === 1
    const stop: ViewStop = {
      label,
      x: x + (study ? 1.86 * scale : 0),
      z: z * scale,
      look,
      yaw: study ? Math.PI + 0.48 : Math.PI,
    }
    root.position.x = x
    root.scale.setScalar(scale)
    root.visible = false
    enclose(root)
    return {
      root,
      stop,
      x,
      at: (u: number, v: number) =>
        Math.abs(top((u - x) / scale, v / scale) - floor) < 0.13 ? floor * scale : NaN,
    }
  })
  return { rooms, active: (x: number) => rooms.find((r) => Math.abs(x - r.x) < 50) }
}

// Close the open edges of the display models outside the walkable area.
function enclose(root: Group) {
  const wall = new MeshStandardMaterial({ color: 0x9b7758, roughness: 0.88 })
  const trim = new MeshStandardMaterial({ color: 0x664633 })
  for (const s of [-1, 1]) {
    const end = new Mesh(new BoxGeometry(12, 7, 0.2), wall)
    end.position.set(0, 3.3, s * 6)
    const side = new Mesh(new BoxGeometry(0.2, 7, 12), wall)
    side.position.set(s * 6, 3.3, 0)
    const beam = new Mesh(new BoxGeometry(12, 0.21, 0.23), trim)
    beam.position.set(0, 4.35, s * 5.92)
    root.add(end, side, beam)
  }
  const ceiling = new Mesh(new BoxGeometry(12, 0.2, 12), trim)
  ceiling.position.y = 6.7
  root.add(ceiling)
}
