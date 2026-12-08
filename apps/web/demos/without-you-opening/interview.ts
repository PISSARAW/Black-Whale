import { groundStride, plantSeatedShoes } from './physicalContact'
import * as THREE from 'three'
import { BanquetDetailBuilder } from '../../src/lib/tour/banquetDetailBuilder'
import { dressSafetyChair } from '../../src/lib/tour/policeStationFurniture'
import { ease, face, type Performer } from './cast'
import { arc, progress, walk, type MouthAt } from './passage'
import { holdStationDoor, stationFugetsu, stationRevealFrame, stationStage } from './station'
import { touch } from './wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const mix = THREE.MathUtils.lerp
const standing = v(-4.36, 0, -12.42)
const seated = v(-5.48, 0, -12.36)

function seatOfficer(t: number, who: Performer) {
  const position = progress(t, [0.03, 1.62, 0.41])
  const settles = ease(1.43, 2.48, t)
  const reachBack = arc(t, [1.32, 1.78, 2.09, 2.59])
  who.root.position.copy(standing).lerp(seated, position)
  who.root.rotation.y = mix(3.51, Math.PI + 0.016, ease(0.34, 1.44, t))
  walk(who, position * standing.distanceTo(seated), arc(t, [0.03, 0.44, 1.27, 1.65]))
  groundStride(who)
  who.rig.figure.position.y -= 0.3 * settles
  who.rig.torso.rotation.x += 0.2 * reachBack
  who.head.rotation.x += 0.13 * reachBack
  who.rig.legs.forEach((leg, i) => {
    leg.rotation.x -= (1.39 + i * 0.06) * settles
    who.rig.knees[i].rotation.x += (1.53 + i * 0.05) * settles
    leg.rotation.z += (i ? 0.066 : -0.063) * settles
  })
}

function tableHands(t: number, who: Performer) {
  const settles = ease(2.39, 3.32, t)
  const explains = arc(t, [12.23, 13.14, 14.06, 15.52])
  const letsGo = arc(t, [4.57, 5.29, 5.82, 6.46])
  for (const i of [0, 1]) {
    const side = i ? -1 : 1
    const at = v(
      -5.49 + side * (0.225 + 0.022 * explains),
      0.885 + 0.085 * explains * i + 0.045 * letsGo * (1 - i),
      -12.98 - 0.055 * settles + 0.062 * explains * i - 0.022 * letsGo * (1 - i),
    )
    touch(who, i, {
      point: at,
      amount: 0.98 * settles,
      fingers: v(-side * 0.24, -0.26, -0.92),
      palm: v(side * 0.1, -0.95, 0.15),
      pole: v(-5.48 + side * 0.53, 0.98, -12.53),
      pose: 'relaxed',
    })
  }
}

function officer(t: number, who: Performer, mouthAt: MouthAt) {
  const asks = arc(t, [3.21, 4.21, 6.64, 7.59])
  const pauses = arc(t, [10.35, 10.63, 10.86, 11.19])
  const offers = arc(t, [12.16, 13.19, 15.36, 16.45])
  const yields = ease(18.51, 19.87, t)
  const reassures = arc(t, [14.15, 14.85, 16.26, 17.42])
  who.update(t + 22.7)
  seatOfficer(t, who)
  const nod = arc(t, [5.21, 5.57, 5.73, 6.22]) + 0.58 * arc(t, [13.32, 13.61, 13.89, 14.34])
  who.rig.figure.rotation.x += 0.079 * asks + 0.062 * offers - 0.036 * yields
  who.rig.figure.rotation.y += 0.035 * offers - 0.022 * pauses
  who.rig.figure.position.y += 0.004 * Math.sin(t * 2.45 + 0.6)
  who.head.rotation.x += 0.085 * nod
  who.head.rotation.x += 0.04 + 0.069 * asks - 0.067 * offers + 0.062 * yields
  who.head.rotation.y -= 0.058 * pauses
  who.head.rotation.y += 0.11 * reassures
  const measures = arc(t, [11.7, 12.52, 13.27, 14.38])
  const waits = ease(14.98, 16.32, t)
  who.rig.figure.rotation.z += 0.041 * measures - 0.051 * reassures
  who.head.rotation.y += 0.14 * measures - 0.095 * waits
  who.rig.figure.rotation.x += 0.048 * measures - 0.034 * waits
  face(who, {
    t: t + 20.8,
    mouth: mouthAt('mizaistom'),
    look: 0.23 * reassures,
    details: {
      brow: 0.09 + 0.11 * asks - 0.09 * offers,
      gazeY: -0.007 * yields,
      mouthPress: 0.1 + 0.065 * pauses,
    },
  })
  plantSeatedShoes(who, ease(1.48, 2.05, t))
  tableHands(t, who)
}

function listener(t: number, who: Performer, mouthAt: MouthAt) {
  stationFugetsu(t + 20, who, mouthAt)
  const follows = arc(t, [0.62, 2.26, 3.0, 4.31])
  const speaks = arc(t, [7.81, 8.44, 9.91, 10.53])
  const still = ease(16.4, 19.0, t)
  const breath = arc(t, [7.7, 8.02, 8.18, 8.48]) + 0.65 * arc(t, [16.87, 17.65, 18.14, 18.99])
  const decides = arc(t, [7.1, 7.72, 9.9, 10.54])
  who.head.rotation.x += 0.084 * follows - 0.041 * speaks + 0.025 * still
  who.head.rotation.y -= 0.062 * speaks + 0.057 * still
  who.head.rotation.x += 0.105 * follows - 0.115 * decides
  who.head.rotation.y += 0.147 * follows
  who.rig.torso.position.y += 0.012 * breath
  face(who, {
    t: t + 20,
    look: 0.38 * follows - 0.29 * decides,
    mouth: mouthAt('fugetsu'),
    details: {
      brow: 0.35 + 0.22 * decides,
      gazeY: -0.012 * follows,
      mouthPress: 0.13 + 0.16 * still,
    },
  })
}

function frame(t: number, camera: THREE.PerspectiveCamera, cast: ReturnType<typeof stationStage>) {
  const girl = cast.fugetsu.head.getWorldPosition(v())
  const man = cast.mizai.head.getWorldPosition(v())
  camera.up.set(0, 1, 0)
  if (t < 3.25) {
    stationRevealFrame(t + 20, camera, cast.fugetsu)
    return
  } else if (t < 7.75) {
    const move = ease(3.25, 7.75, t)
    camera.position.set(-4.42 - 0.065 * move, 1.42, -14.38 + 0.06 * move)
    camera.lookAt(man.add(v(-0.04, -0.32, 0)))
    camera.fov = 46
  } else if (t < 10.5) {
    const move = ease(7.75, 10.5, t)
    camera.position.set(-4.89 - 0.12 * move, 1.18, -13.49 - 0.08 * move)
    camera.lookAt(girl.add(v(0, -0.08, 0)))
    camera.fov = 30
  } else if (t < 16.25) {
    const move = ease(10.5, 16.25, t)
    camera.position.set(-5.96 + 0.067 * move, 1.53, -15.23 + 0.022 * move)
    camera.lookAt(man.add(v(-0.22, -0.15, 0.012)))
    camera.fov = 38
  } else {
    camera.position.set(-5.1, 1.25, -13.63)
    camera.lookAt(girl.add(v(0.005, -0.07, 0)))
    camera.fov = 35
  }
  camera.updateProjectionMatrix()
}

export function interview(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const cast = stationStage(true)
  const furniture = new BanquetDetailBuilder(THREE)
  dressSafetyChair({ into: furniture, floor: 0, at: [0, 0] })
  const chair = furniture.finish('interview-swivel-chair')
  cast.scene.add(chair)
  holdStationDoor(cast)
  return (t: number, mouthAt: MouthAt) => {
    cast.aide.root.visible = t < 2.59
    const door = 1 - ease(1.13, 2.59, t)
    for (const leaf of cast.door.leaves)
      leaf.hingeGroup.rotation.y = leaf.baseRotationY + leaf.maxSwing * door
    const rolls = ease(0.72, 2.13, t)
    chair.position.set(-5.48, 0, mix(-12.15, -12.33, rolls))
    chair.rotation.y = mix(Math.PI, 0, ease(0.56, 1.83, t))
    officer(t, cast.mizai, mouthAt)
    listener(t, cast.fugetsu, mouthAt)
    cast.shades.forEach((place) => place())
    frame(t, camera, cast)
    renderer.render(cast.scene, camera)
  }
}
