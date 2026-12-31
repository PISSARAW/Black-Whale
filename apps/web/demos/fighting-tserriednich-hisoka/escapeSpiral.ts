import * as THREE from 'three'
import { theShip } from '$lib/tour/blueprint'
import { SPIRAL_CENTRE, SPIRAL_RADIUS, SPIRAL_SWEEP } from '$lib/tour/casinoSpiralLayout'
import { buildCasinoSpiralView } from '$lib/tour/casinoSpiralView'
import {
  casinoSpiralPath,
  spiralAngle,
  spiralPoint,
  spiralTreadFloor,
} from '$lib/tour/casinoSpiralWalk'
import { WALK_STRIDE_METRES, WALK_STRIDE_SECONDS } from '@black-whale/scene-kit/tour/humanWalk'
import { ease, mix, type Actor } from './actors'
import cue from './escapeCues.json'
import { casinoOrigin, point } from './stage'
import { lockStride } from './cinemaContact'

const path = casinoSpiralPath(theShip())!
const base = path.upper.floor
const run = SPIRAL_RADIUS * SPIRAL_SWEEP

function onSpiral(progress: number, radius: number) {
  const [x, z] = spiralPoint(spiralAngle(progress), radius)
  return point(
    x - casinoOrigin[0],
    spiralTreadFloor(path, progress * path.steps) - base,
    z - casinoOrigin[2],
  )
}

function treadAt(progress: number) {
  const step = Math.min(path.steps, Math.max(0, Math.ceil(progress * path.steps)))
  return spiralTreadFloor(path, step) - base
}

function footing(progress: number) {
  const reference = spiralAngle(progress)
  return {
    sample(distance: number) {
      const at = onSpiral(distance / run, SPIRAL_RADIUS)
      at.y = treadAt(distance / run)
      return at
    },
    floor(at: THREE.Vector3) {
      const angle = Math.atan2(
        at.z + casinoOrigin[2] - SPIRAL_CENTRE[1],
        at.x + casinoOrigin[0] - SPIRAL_CENTRE[0],
      )
      const offset = Math.atan2(Math.sin(angle - reference), Math.cos(angle - reference))
      return treadAt(progress - offset / SPIRAL_SWEEP)
    },
  }
}

export function addSpiral(scene: THREE.Scene) {
  const spiral = buildCasinoSpiralView(THREE, path)!
  spiral.root.position.set(-casinoOrigin[0], -base, -casinoOrigin[2])
  scene.add(spiral.root)
  for (const [loc, colour, strength] of [
    [point(3.46, 1.32, 23.72), 0xe7b479, 13],
    [point(1.06, -1.06, 22.84), 0x87a8c1, 13],
    [point(3.47, -2.84, 22.06), 0xd69167, 11],
    [point(2.41, -5.47, 23.59), 0x8baac6, 10],
  ] as const) {
    const fixture = new THREE.PointLight(colour, strength, 5.2, 1.7)
    fixture.position.copy(loc)
    scene.add(fixture)
  }
}

function takeSteps(actor: Actor, progress: number, t: number) {
  const distance = progress * run
  const at = onSpiral(progress, SPIRAL_RADIUS)
  at.y = (treadAt(progress - 0.26 / run) + treadAt(progress + 0.24 / run)) / 2
  actor.root.position.copy(at)
  actor.root.rotation.y = Math.PI - spiralAngle(progress)
  const stride = (distance * WALK_STRIDE_SECONDS) / WALK_STRIDE_METRES
  actor.play(t, 'walk', {
    strideClock: stride,
    motion: (rig) => {
      rig.figure.rotation.x += 0.14
      rig.figure.rotation.z += 0.066
      rig.figure.position.y -= 0.055
      rig.head.rotation.x += 0.18
      rig.arms[0].rotation.z -= 0.14
      rig.arms[1].rotation.z += 0.27
    },
  })
  lockStride(actor, distance, { track: footing(progress), step: 0.58 })
}

export function spiralShot(actor: Actor, t: number) {
  const cut = cue.spiral + 2.65
  const progress =
    t < cut ? Math.max(0, t - cue.spiral) * 0.049 : Math.min(1, 0.852 + (t - cut) * 0.056)
  const passes = ease(t, cue.lastLook - 0.82, cue.black + 0.2)
  takeSteps(actor, progress, t)
  const leading = progress + mix(0.031, 0.048, ease(t, cue.spiral, cue.spiral + 2.4))
  const plunge = ease(t, cue.spiral, cue.spiral + 1.78)
  const at = onSpiral(leading, t < cut ? mix(0.41, 0.48, plunge) : 0.61)
  at.y += mix(3.46, 1.67, plunge) - 1.33 * passes
  const eyes = actor.root.position.clone().add(point(0, mix(0.64, 1.29, plunge), 0))
  return { at, to: eyes, fov: mix(76, 63, plunge) + 5 * passes, roll: -0.09 - 0.14 * passes }
}
