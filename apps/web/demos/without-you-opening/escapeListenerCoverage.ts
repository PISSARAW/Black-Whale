import * as THREE from 'three'
import { floorOf, theShip } from '../../src/lib/tour/blueprint'
import { EMPTY_WORLD } from '../../src/lib/tour/cast/worldPieces'
import { createDeckMaterials } from '../../src/lib/tour/deckMaterials'
import { tserriednichTrainingStaging } from '../../src/lib/tour/mangaTserriednichViews'
import { qualityProfile } from '../../src/lib/tour/quality'
import { TierView } from '../../src/lib/tour/TierView'
import { ease, face, performer } from './cast'
import { frame, v, type Coverage } from './escapeCamera'

export function royalRoom(id: string) {
  const ship = theShip()
  const space = ship.spaces.get(id)!
  const plan = ship.plans.get(space.tierId)!
  const view = new TierView(
    THREE,
    createDeckMaterials(THREE, qualityProfile({ tier: 'low', coarse: false })),
  )
  const set = view.build({
    ship,
    world: EMPTY_WORLD,
    tierId: space.tierId,
    reveal: false,
    dustScale: 0,
  })
  for (const part of set.rooms) {
    const active = part.spaceId === id
    for (const layer of [part.mesh, part.patterns, part.fittings, part.panes]) {
      if (layer) layer.visible = active
    }
    part.edges.visible = false
    part.seams.visible = false
    if (part.doors?.children[0]) part.doors.children[0].onBeforeRender = () => {}
  }
  if (set.lampAir) set.lampAir.visible = false
  set.root.position.y = -floorOf(space, plan.tier)
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x20232b)
  scene.add(set.root, new THREE.HemisphereLight(0xece3db, 0x788094, 1.22))
  return scene
}

export function room1004Coverage(): Coverage {
  const scene = royalRoom('tier-1-royal-residential-sector-room-1004-living')
  const [prince, theta] = tserriednichTrainingStaging.map(({ characterId, at, heading }) =>
    performer({ id: characterId, position: [at[0], 0, at[1]], heading }),
  )
  const key = new THREE.PointLight(0xffe4c4, 24, 11, 1.66)
  key.position.set(2.1, 3.1, 2.35)
  scene.add(prince!.root, theta!.root, key)
  return (t, camera) => {
    prince!.update(t * 0.3)
    theta!.update(t * 0.48 + 6.2)
    const reaction = ease(35, 37.2, t)
    theta!.head.rotation.y += 0.45 * reaction
    theta!.head.rotation.x -= 0.12 * reaction
    face(theta!, { t, look: 0.54 * reaction, details: { brow: 0.35 + 0.35 * reaction } })
    face(prince!, { t, details: { eye: 0.07 + 0.52 * reaction, brow: 0.25 } })
    const target = prince!.head.getWorldPosition(v()).lerp(theta!.head.getWorldPosition(v()), 0.5)
    const drift = Math.sin(t * 0.24)
    frame(camera, {
      at: [2.03 + 0.14 * drift, 1.47 + 0.05 * drift, 1.51 + 0.18 * reaction],
      look: target.add(v(0, -0.18, 0)),
      fov: 69,
    })
    return scene
  }
}

const restricted = {
  benjamin: { block: '01', x: -86.85, z: -26.7, colour: 0xe6dcc8, heading: 0.03 },
  camilla: { block: '02', x: -86.62, z: -8.35, colour: 0xc3d2ec, heading: -0.21 },
}

export function restrictedActing(listener: ReturnType<typeof performer>, t: number) {
  const drift = Math.sin(t * 0.36)
  listener.update(5.7 + t * 0.49)
  listener.head.rotation.x -= 0.06 + 0.08 * drift
  listener.head.rotation.y += 0.19 + 0.055 * drift
  face(listener, { t, details: { eye: 0.62, brow: 0.41, mouthPress: 0.22 } })
  return drift
}

export function restrictedCoverage(id: keyof typeof restricted): Coverage {
  // Ch. 383 establishes the VVIP area. The two sets and camera marks are staging.
  const { block, x, z, colour, heading } = restricted[id]
  const scene = royalRoom('tier-1-vvip-restricted-royal-' + block)
  const listener = performer({ id: 'prince-' + id, position: [x, 0, z], heading })
  const key = new THREE.PointLight(colour, 19, 8, 1.74)
  key.position.set(x + 1.0, 2.85, z + 1.4)
  scene.add(listener.root, key)
  return (t, camera) => {
    const drift = restrictedActing(listener, t)
    const eyes = listener.head.getWorldPosition(v()).add(v(0, -0.059, 0))
    frame(camera, {
      at: eyes.clone().add(v(-0.48 + 0.13 * drift, 0.035, 1.34)),
      look: eyes,
      fov: 35,
    })
    return scene
  }
}
