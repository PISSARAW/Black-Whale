import * as THREE from 'three'
import { BanquetDetailBuilder } from '../../src/lib/tour/banquetDetailBuilder'
import { ceilingOf, theShip } from '../../src/lib/tour/blueprint'
import {
  dressDomeCeiling,
  dressRadialDeck,
  dressRibbedShell,
} from '../../src/lib/tour/podCabinArchitecture'
import {
  HATCH_COAMING_STEEL,
  SHELL_TITANIUM,
  STEEL_GRAPHITE,
} from '../../src/lib/tour/podCabinDetailSurface'
import {
  dressCentralPostAndBase,
  dressHatchCabinet,
  dressHatchConsole,
  dressRoundHatch,
} from '../../src/lib/tour/podCabinEquipment'
import { POD_CABIN_SPACE } from '../../src/lib/tour/podCabinView'
import { ease } from './cast'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
export const hatchY = 1.45
export const hatchZ = -2.505
const radius = 0.493

export function movingHatch({ centre, inside }: { centre: THREE.Vector3; inside: boolean }) {
  const root = new THREE.Group()
  root.position.copy(centre)
  if (inside) root.rotation.y = Math.PI
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.563, 0.071, 12, 48),
    new THREE.MeshStandardMaterial({
      color: HATCH_COAMING_STEEL,
      roughness: 0.52,
      metalness: 0.23,
    }),
  )
  root.add(rim)
  const leaf = new BanquetDetailBuilder(THREE)
  dressRoundHatch({ into: leaf, floor: -1.45, at: [0, 0] })
  const pivot = new THREE.Group()
  pivot.position.set(0.53, 0, 0.018)
  const steel = leaf.finish('moving-pressure-hatch')
  steel.position.x = -0.53
  pivot.add(steel)
  root.add(pivot)
  if (inside) {
    const interior = new BanquetDetailBuilder(THREE)
    interior.cylinder(
      { radius: 0.492, height: 0.047, sides: 32 },
      {
        at: [-0.53, 0, -0.128],
        colour: 0x676970,
        rotation: [Math.PI / 2, 0, 0],
      },
    )
    interior.cylinder(
      { radius: 0.118, height: 0.053, sides: 16 },
      {
        at: [-0.53, 0, -0.165],
        colour: 0xac8648,
        rotation: [Math.PI / 2, 0, 0],
      },
    )
    interior.box([0.32, 0.056, 0.065], { at: [-0.53, 0, -0.19], colour: 0xa99775 })
    pivot.add(interior.finish('cabin-side-hatch-wheel'))
  } else {
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.54, 48),
      new THREE.MeshBasicMaterial({ color: 0x1c1d24, side: THREE.DoubleSide }),
    )
    shadow.position.z = 0.015
    root.add(shadow)
    const back = new BanquetDetailBuilder(THREE)
    back.cylinder(
      { radius: 0.5, height: 0.031, sides: 36 },
      {
        at: [-0.53, 0, -0.109],
        colour: 0x565961,
        rotation: [Math.PI / 2, 0, 0],
      },
    )
    back.cylinder(
      { radius: 0.117, height: 0.044, sides: 24 },
      {
        at: [-0.53, 0, -0.146],
        colour: 0xac8648,
        rotation: [Math.PI / 2, 0, 0],
      },
    )
    back.box([0.31, 0.056, 0.041], { at: [-0.53, 0, -0.165], colour: 0xa99775 })
    pivot.add(back.finish('dock-side-hatch-backing'))
  }
  return {
    root,
    pose(open: number) {
      pivot.rotation.y = (inside ? -1 : 1) * 1.82 * open
    },
  }
}

function wallAroundHatch(height: number) {
  const outline = new THREE.Shape()
  outline.moveTo(-0.542, 0)
  outline.lineTo(0.542, 0)
  outline.lineTo(0.542, height)
  outline.lineTo(-0.542, height)
  outline.closePath()
  const opening = new THREE.Path()
  opening.absarc(0, hatchY, radius, 0, Math.PI * 2, true)
  outline.holes.push(opening)
  const wall = new THREE.Mesh(
    new THREE.ShapeGeometry(outline, 36),
    new THREE.MeshStandardMaterial({
      color: SHELL_TITANIUM,
      side: THREE.DoubleSide,
      roughness: 0.58,
    }),
  )
  wall.position.z = hatchZ - 0.006
  return wall
}

export function podCabinStage(atSea = false) {
  const plan = theShip().plans.get('interior-lifeboat')!
  const space = plan.spaces.find(({ id }) => id === POD_CABIN_SPACE)!
  const ceilingHeight = ceilingOf(space, plan.tier)
  const into = new BanquetDetailBuilder(THREE)
  dressRibbedShell({ into, floor: 0, ceilingHeight, hatchOpening: true })
  dressRadialDeck({ into, floor: 0 })
  dressDomeCeiling({ into, floor: 0, ceilingHeight })
  dressCentralPostAndBase({ into, floor: 0, ceilingHeight })
  dressHatchConsole({ into, floor: 0, at: [-1.23, -1.1] })
  dressHatchCabinet({ into, floor: 0, at: [1.45, -1.45] })
  into.box([0.66, 0.13, 0.21], { at: [0, 0.853, -2.43], colour: STEEL_GRAPHITE })
  into.box([0.66, 0.105, 0.29], { at: [0, 0.481, -2.2], colour: STEEL_GRAPHITE })
  into.box([0.78, 0.22, 0.18], { at: [0, 0.111, -2.29], colour: STEEL_GRAPHITE })
  const cabin = into.finish('open-lifeboat-cabin')
  const hatch = movingHatch({ centre: v(0, hatchY, hatchZ + 0.017), inside: true })
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x222025)
  const fill = new THREE.HemisphereLight(0xdbd8d1, 0x615965, 0.87)
  const pendant = new THREE.PointLight(0xffe0bd, 9.4, 5.8, 1.57)
  pendant.position.set(0.67, 2.42, -0.73)
  const dock = new THREE.PointLight(0xece3cb, 13, 8.3, 1.58)
  dock.position.set(-0.83, 2.08, -3.96)
  const dockWall = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 4.35),
    new THREE.MeshStandardMaterial({ color: 0x6b6c63, roughness: 0.83 }),
  )
  dockWall.position.set(0, 1.8, -4.21)
  dockWall.visible = !atSea
  scene.add(cabin, hatch.root, wallAroundHatch(ceilingHeight), dockWall, fill, pendant, dock)
  return {
    scene,
    hatch,
    lights: { fill, pendant, dock },
    pose(t: number) {
      const open = atSea ? 0.31 : 1 - ease(16.92, 18.61, t)
      hatch.pose(open)
      dock.intensity = 1.2 + 11.8 * open
      pendant.intensity = 8.6 + 0.8 * open
    },
  }
}
