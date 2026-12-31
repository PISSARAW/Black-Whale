import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import { buildSupporting } from '../../../src/lib/scenery/meteor-city/cast/castModel'
import { namedSupporting } from './cast/namedSupporting'
import { churchStepFrame, setChurchFeet } from './openingChurchSteps'
import { addInvitationActor } from './openingInvitationStreet'
import { express } from './openingScreeningDay'
import { box, makeDumpSet, tape } from './openingSet'
import { makeTroupe } from './openingTroupeBeginnings'
import { portrait, type Troupe } from './openingTroupeBeginningsCamera'
import {
  playWorkshop,
  prepareTroupeWorkshop,
  roomMarks,
  salassaWorkshopChair,
} from './openingTroupeWorkshop'
import { buildSearchForest } from '../../../src/lib/scenery/meteor-city/searchForest'

type Voice = readonly (number | undefined)[]
const { smoothstep } = THREE.MathUtils
const outdoor = 43.58
const roadOffset = -1.35

const cues = [
  { who: 'phinks', voice: 4, begin: 0.28, end: 2.55, toward: 'kuroro' },
  { who: 'nobunaga', voice: 15, begin: 2.72, end: 5.79, toward: 'kuroro' },
  { who: 'sheera', voice: 8, begin: 5.94, end: 8.29, toward: 'kuroro' },
  { who: 'kuroro', voice: 2, begin: 8.4, end: 14.85, toward: 'sheera' },
  { who: 'uvo', voice: 3, begin: 15.04, end: 18.45, toward: 'salassa' },
  { who: 'salassa', voice: 9, begin: 18.69, end: 20.83, toward: 'uvo' },
  { who: 'uvo', voice: 3, begin: 21.12, end: 24.86, toward: 'kuroro' },
  { who: 'kuroro', voice: 2, begin: 25.07, end: 26.42, toward: 'uvo' },
  { who: 'uvo', voice: 3, begin: 26.64, end: 32.15, toward: 'kuroro' },
  { who: 'kuroro', voice: 2, begin: 33.61, end: 35.48, toward: 'salassa' },
  { who: 'phinks', voice: 4, begin: 35.65, end: 37.42, toward: 'kuroro' },
  { who: 'kuroro', voice: 2, begin: 37.6, end: 38.67, toward: 'phinks' },
  { who: 'sharl', voice: 1, begin: 38.85, end: 43.37, toward: 'kuroro' },
] as const

function workshopCamera(camera: THREE.PerspectiveCamera, room: Troupe, t: number) {
  if (t < 1.02) {
    // Match the preceding chapter's last angle before cutting to Phinks.
    camera.position.set(0.69, 2.31, 3.62)
    camera.lookAt(0.02, 1.15, -0.26)
    return 29
  }
  if (t < 2.65) return portrait(camera, room.phinks, { x: -1.25, z: -0.95, height: 0.23 })
  if (t < 5.88) return portrait(camera, room.nobunaga, { x: -1.41, z: 1.27 })
  if (t < 8.34) return portrait(camera, room.sheera, { x: 0.52, z: 1.34, height: 0.12 })
  if (t < 12.02) {
    const drift = smoothstep(t, 8.34, 12.02)
    camera.position.set(-1.59 + 0.25 * drift, 1.92, 1.12)
    camera.lookAt(-0.4, 0.8, -0.29)
    return 44
  }
  if (t < 24.94) {
    const glide = smoothstep(t, 12.02, 24.94)
    camera.position.set(-1.34 + 1.83 * glide, 1.72 - 0.21 * glide, 2.72 + 0.26 * glide)
    camera.lookAt(0.1 + 0.54 * glide, 1.06, -0.74)
    return 35
  }
  if (t < 33) {
    const drift = smoothstep(t, 24.94, 33)
    camera.position.set(-1.29 + 0.14 * drift, 1.58 - 0.12 * drift, 0.82 - 0.14 * drift)
    camera.lookAt(0.38 + 0.18 * drift, 1.22, -0.57 + 0.13 * drift)
    return 34
  }
  if (t < 38.77) {
    camera.position.set(-2.87, 1.65, 2.67)
    camera.lookAt(-0.29, 0.96, -1.02)
    return 32
  }
  return portrait(camera, room.sharl, { x: -0.32, z: -1.37, height: 0.23, lens: 53 })
}

export function prepareTapeSearch() {
  const { scene } = makeDumpSet()
  const forest = buildSearchForest()
  forest.position.set(1.45, -0.21, -19.5)
  scene.add(forest)
  scene.add(box([0.76, 0.23, 0.62], [0.72, 0.12, -1.22], 0x64594e))
  const cassettes = [
    [0.45, -1.22, 0.39],
    [0.72, -1.13, -0.34],
    [0.91, -1.34, 0.6],
  ].map(([x, z, angle]) => {
    const cassette = tape()
    cassette.position.set(x, 0.251, z)
    cassette.rotateY(angle)
    cassette.rotateX(-Math.PI / 2)
    scene.add(cassette)
    return cassette
  })
  const salassa = addInvitationActor(
    scene,
    buildSupporting(namedSupporting.find(({ id }) => id === 'sarasa')!),
  )
  return { scene, salassa, cassettes }
}

function walkTime(t: number) {
  return 87.18 + (t - outdoor) * 0.876
}

function playSearch({ salassa }: ReturnType<typeof prepareTapeSearch>, t: number) {
  const { cast } = salassa
  const { model } = cast
  const step = walkTime(t)
  const { at, moving, bounce, sway } = churchStepFrame(step)
  const notice = smoothstep(t, 47.92, 49.85)
  model.root.position.set(at.x, 0, at.z + roadOffset)
  model.root.rotation.y = Math.PI
  model.animate(t, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += 0.048 * moving + 0.08 * notice
      rig.figure.rotation.z += 0.035 * sway
      rig.head.rotation.y -= 0.49 * notice + 0.09 * sway
      rig.head.rotation.x += 0.31 * notice
      rig.arms[0].rotation.x += 0.29 * sway
      rig.arms[1].rotation.x -= 0.29 * sway
      model.joints.elbows[0].rotation.x -= 0.19 * moving
      model.joints.elbows[1].rotation.x -= 0.19 * moving
    },
  })
  settleOn(model.root, model.joints.feet)
  model.root.position.y += bounce - 0.037 * moving
  setChurchFeet(cast, step, roadOffset)
  express(salassa, t, {
    smile: 0.52 + 0.18 * notice,
    eye: 0.93 + 0.14 * notice,
    brow: 0.25 * notice,
  })
}

function searchCamera(camera: THREE.PerspectiveCamera, t: number) {
  const { at } = churchStepFrame(walkTime(t))
  const z = at.z + roadOffset
  if (t < 48.95) {
    const lift = smoothstep(t, outdoor, 48.95)
    camera.position.set(-1.96 - 0.9 * lift, 1.84 + 2.33 * lift, z + 3.31 + 3.29 * lift)
    camera.lookAt(at.x + 0.21, 0.94, z - 0.63 - 1.05 * lift)
    return 32
  }
  camera.position.set(0.66, 0.7, -0.21)
  camera.lookAt(0.64, 0.25, -1.19)
  return 42
}

export function prepareTroupeDream() {
  const workshop = prepareTroupeWorkshop()
  const room = makeTroupe(workshop.scene)
  const search = prepareTapeSearch()
  const daylight = new THREE.PointLight(0xc9d9f1, 0, 9.5, 1.58)
  daylight.position.set(-2.1, 2.81, 2.28)
  workshop.scene.add(daylight)
  const [x, z] = roomMarks.salassa
  const vacantScript = box([0.23, 0.012, 0.32], [x, 0.741, z + 1.09], 0xd8c6a5)
  const vacantChair = salassaWorkshopChair()
  workshop.scene.add(vacantScript, vacantChair)
  return {
    camera(camera: THREE.PerspectiveCamera, time: number) {
      const t = time - 520
      return t < outdoor ? workshopCamera(camera, room, t) : searchCamera(camera, t)
    },
    scene: (time: number) => (time - 520 < outdoor ? workshop.scene : search.scene),
    play(time: number, voice: Voice) {
      const t = time - 520
      if (t < outdoor) {
        daylight.intensity = t < 33 ? 0 : 14
        vacantScript.visible = vacantChair.visible = t >= 33
        playWorkshop(workshop, room, { t, voice, cues, continuation: true })
      } else {
        playSearch(search, t)
      }
    },
  }
}
