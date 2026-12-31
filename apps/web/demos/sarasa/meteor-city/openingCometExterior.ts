import * as THREE from 'three'
import {
  buildSupporting,
  type CastModel,
} from '../../../src/lib/scenery/meteor-city/cast/castModel'
import { ensembleSupporting } from '../../../src/lib/scenery/meteor-city/cast/ensembleSupporting'
import { settleOn } from '../../succession-opening/onirique/contact'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { makeDumpSet } from './openingSet'
import { establishDump, establishingCamera, stageEstablishing } from './openingEstablishing'
import { prepareCometVan } from './openingCometVan'
import { cometOccupants, coverCometOccupant, poseCometOccupant } from './openingCometSeating'
import { accent } from './openingInvitationMotion'
import { trackCentre } from '../../../src/lib/scenery/meteor-city/dump'

const { smoothstep, lerp } = THREE.MathUtils
export const cometCut = 6.62
const vanReveal = 9.1
const exchangeStart = 11.1
const exchangeClose = 12.22
const interiorCut = 13.75
const departure = 17.08
const parked = new THREE.Vector3(-0.72, 0.005, -10.64)
const manMark = new THREE.Vector3(1.19, 0, -9.0)
const companionMarks = [new THREE.Vector3(1.77, 0, -9.99), new THREE.Vector3(1.38, 0, -10.82)]

function windblownPaper(scene: THREE.Scene) {
  const paper = new THREE.Mesh(
    new THREE.PlaneGeometry(0.29, 0.21, 2, 1),
    new THREE.MeshStandardMaterial({ color: 0xbfb39b, side: THREE.DoubleSide, roughness: 0.98 }),
  )
  scene.add(paper)
  return paper
}

function shadeCabin(cast: CastModel, exposure: number) {
  const materials = new Map<THREE.Material, THREE.Material>()
  const materialFor = (material: THREE.Material) => {
    const saved = materials.get(material)
    if (saved) return saved
    const copy = material.clone()
    if (copy instanceof THREE.MeshBasicMaterial || copy instanceof THREE.MeshStandardMaterial) {
      copy.color.multiplyScalar(exposure)
    }
    materials.set(material, copy)
    return copy
  }
  cast.model.lod.near.traverse((part) => {
    if (!(part instanceof THREE.Mesh)) return
    part.material = Array.isArray(part.material)
      ? part.material.map(materialFor)
      : materialFor(part.material)
  })
}

export function makeTattooedMan() {
  const man = buildSupporting({
    id: 'van-tattooed-man',
    label: 'L’homme au bras tatoué',
    profile: {
      frame: 'adult',
      build: 'broad',
      height: 1.01,
      face: 'square',
      hairStyle: 'short',
      hair: 0x34302b,
      skin: 0xc49b7e,
      jacket: 0x706f64,
      trousers: 0x605a50,
      clothing: 'civilian',
      expression: 'severe',
      signatures: ['tattooed-arms'],
    },
  })
  const ink = new THREE.MeshBasicMaterial({ color: 0x302d28 })
  const forearm = man.model.joints.elbows[1]
  for (const [index, angle] of [0.2, 1.9, 3.6, 5.3].entries()) {
    const points = [0, 1, 2, 3, 4].map((step) => {
      const turn = angle + (step % 2 ? 0.62 : -0.21)
      const radius = 0.065 - step * 0.004
      return new THREE.Vector3(
        Math.cos(turn) * radius,
        -0.039 - step * 0.041,
        Math.sin(turn) * radius,
      )
    })
    const line = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 12, 0.007, 5, false),
      ink,
    )
    line.name = `motif-tatoue-${index}`
    forearm.add(line)
  }
  return man
}

export function makeCompanions() {
  return [
    buildSupporting({
      id: 'van-companion-fair',
      label: 'Homme blond près du fourgon',
      profile: {
        frame: 'adult',
        build: 'average',
        height: 1.03,
        face: 'narrow',
        hairStyle: 'bob',
        hair: 0xa69777,
        skin: 0xb89176,
        jacket: 0x7d7662,
        trousers: 0x5b594e,
        clothing: 'civilian',
        expression: 'neutral',
      },
    }),
    buildSupporting({
      id: 'van-companion-dark',
      label: 'Homme brun près du fourgon',
      profile: {
        frame: 'adult',
        build: 'broad',
        height: 1.07,
        face: 'square',
        hairStyle: 'short',
        hair: 0x3f3c35,
        skin: 0xb08b74,
        jacket: 0x56605b,
        trousers: 0x474945,
        clothing: 'civilian',
        expression: 'severe',
      },
    }),
  ]
}

export function prepareCometExterior() {
  const { scene, foil } = makeDumpSet(true)
  const horizon = establishDump(scene)
  const van = prepareCometVan()
  const tattooedMan = makeTattooedMan()
  const companions = makeCompanions()
  scene.add(van.root, tattooedMan.model.root, ...companions.map(({ model }) => model.root))
  scene.background = new THREE.Color(0x858f92)
  scene.fog = new THREE.FogExp2(0x858f92, 0.018)
  for (const light of scene.children) {
    if (light instanceof THREE.HemisphereLight) light.intensity *= 0.49
    if (light instanceof THREE.DirectionalLight) light.intensity *= 0.64
  }
  const people = cometOccupants.map(({ id, hood }, index) => {
    const cast = buildSupporting(ensembleSupporting.find((item) => item.id === id)!)
    van.body.add(cast.model.root)
    shadeCabin(cast, [0.73, 0.78, 0.7][index])
    coverCometOccupant(cast, hood)
    return cast
  })
  const spill = new THREE.PointLight(0xcdd4cb, 0.72, 2.85, 1.7)
  spill.position.set(1.34, 1.55, -0.12)
  van.body.add(spill)
  const paper = windblownPaper(scene)
  return { scene, van, people, paper, foil, spill, horizon, tattooedMan, companions }
}
type Exterior = ReturnType<typeof prepareCometExterior>

function playTattooedMan(cast: CastModel, t: number) {
  const { model } = cast
  model.root.visible = t >= exchangeStart && t < interiorCut
  if (!model.root.visible) return
  const pause = accent(t, [11.94, 12.44, 13.02, 13.49])
  const reply = accent(t, [12.26, 12.52, 12.98, 13.38])
  model.root.position.copy(manMark)
  model.root.rotation.y = 2.3 + 0.18 * reply
  model.animate(t + 220, 'idle', {
    motion(rig) {
      rig.torso.rotation.z -= 0.045 * pause
      rig.head.rotation.y += 0.34 - 0.23 * pause
      rig.head.rotation.x += 0.19 * reply - 0.07 * pause
      rig.arms[1].rotation.set(-0.49 - 0.34 * pause, -0.14, 0.43)
      model.joints.elbows[1].rotation.x = -1.02 - 0.94 * pause
      humanHandRig(model.joints.hands[1])?.pose('relaxed', 0.85)
    },
  })
  settleOn(model.root, model.joints.feet)
}

function playCompanion(cast: CastModel, t: number, index: number) {
  const { model } = cast
  model.root.visible = t >= exchangeStart && t < interiorCut
  if (!model.root.visible) return
  const mark = companionMarks[index]
  const notice = smoothstep(t, 11.45, 12.1)
  const gesture =
    index === 1 ? accent(t, [11.15, 11.43, 11.72, 12.1]) : accent(t, [12.67, 12.9, 13.13, 13.54])
  model.root.position.copy(mark)
  model.root.rotation.y = Math.atan2(manMark.x - mark.x, manMark.z - mark.z)
  model.animate(t + 220, 'idle', {
    motion(rig) {
      rig.torso.rotation.y += (index === 0 ? 0.18 : -0.12) * gesture
      rig.head.rotation.y += (index === 0 ? -0.39 : 0.18) * (1 - notice)
      rig.head.rotation.x += 0.21 * gesture
      if (index === 1) {
        rig.arms[0].rotation.set(-0.27 - 0.65 * gesture, 0.12, -0.19 - 0.24 * gesture)
        model.joints.elbows[0].rotation.x = -0.4 - 0.65 * gesture
        humanHandRig(model.joints.hands[0])?.pose('relaxed', 0.85)
      }
    },
  })
  settleOn(model.root, model.joints.feet)
}

export function playCometExterior(stage: Exterior, t: number) {
  const { van, people, foil, paper, spill, horizon, tattooedMan, companions } = stage
  stageEstablishing(horizon, 1.8 + (t - cometCut) * 0.55)
  van.root.visible = t >= vanReveal
  const rolling = Math.max(0, t - departure)
  const acceleration = 0.78
  const ramp = Math.min(rolling, acceleration)
  const distance = 10.0 * ((0.5 * ramp * ramp) / acceleration + Math.max(0, rolling - acceleration))
  van.root.position.copy(parked)
  van.root.position.z -= distance
  const z = van.root.position.z
  const joinRoad = smoothstep(distance, 0, 3.2)
  van.root.position.x = lerp(parked.x - distance * 0.077, trackCentre(z), joinRoad)
  const heading = Math.atan2(trackCentre(z + 0.25) - trackCentre(z - 0.25), 0.5)
  van.root.rotation.y = lerp(0.077, heading, joinRoad)
  const shudder = smoothstep(t, 16.65, 17.05)
  van.body.position.y = 0.005 + shudder * (0.008 * Math.sin(t * 63) + 0.003 * Math.sin(t * 27))
  van.body.rotation.z = shudder * 0.008 * Math.sin(t * 25)
  const opening = smoothstep(t, 11.35, 12.77) * (1 - smoothstep(t, 16.15, 17.03))
  van.sideDoor.position.set(0.98 + 0.13 * smoothstep(opening, 0, 0.18), 0, 1.76 * opening)
  spill.intensity = 0.91 * opening
  van.wheels.forEach((wheel) => {
    wheel.rotation.x = -distance / 0.347
  })
  people.forEach((actor, index) => poseCometOccupant(actor, t, index))
  playTattooedMan(tattooedMan, t)
  companions.forEach((cast, index) => playCompanion(cast, t, index))
  foil.rotation.x = -0.14 + 0.08 * Math.sin(t * 8) + 0.044 * Math.sin(t * 13.1)
  const wind = smoothstep(t, cometCut, 14.2)
  paper.position.set(
    -2.17 + 3.68 * wind,
    0.17 + 0.33 * Math.sin(wind * Math.PI) + 0.07 * Math.cos(t * 11),
    -5.88 - 5.42 * wind,
  )
  paper.rotation.set(-1.25 + 0.69 * Math.sin(t * 11), 0.79 * Math.sin(t * 6), t * 1.94)
}

export function cometExteriorCamera(camera: THREE.PerspectiveCamera, t: number) {
  camera.up.set(0, 1, 0)
  if (t < vanReveal) {
    return establishingCamera(camera, 1.8 + (t - cometCut) * 0.55)
  }
  if (t < exchangeStart) {
    const side = smoothstep(t, vanReveal, exchangeStart)
    camera.position.set(5.2 - 0.66 * side, 1.42 - 0.22 * side, -10.65 + 0.42 * side)
    camera.lookAt(-0.71, 0.97, -10.65)
    return lerp(35, 38, side)
  }
  if (t < exchangeClose) {
    const come = smoothstep(t, exchangeStart, exchangeClose)
    camera.position.set(3.88 - 0.13 * come, 1.79 - 0.03 * come, -9.85)
    camera.lookAt(0.72, 1.15, -9.96)
    return lerp(29, 31, come)
  }
  if (t < interiorCut) {
    const come = smoothstep(t, exchangeClose, interiorCut)
    camera.position.set(3.79 - 0.21 * come, 1.56, -10.25 - 0.12 * come)
    camera.lookAt(1.22, 1.48, -9.44)
    return lerp(43, 46, come)
  }
  if (t < 16.15) {
    const approach = smoothstep(t, interiorCut, 16.15)
    camera.position.set(3.79 - 0.27 * approach, 1.32 + 0.04 * approach, -10.86 - 0.16 * approach)
    camera.lookAt(-0.01, 1.08, -10.86)
    return lerp(39, 40, approach)
  }
  if (t < departure) {
    camera.position.set(4.3, 1.65, -7.18)
    camera.lookAt(parked.x + 0.21, 1.05, parked.z - 0.16)
    return 36
  }
  camera.position.set(-0.15, 4.65, -2.3)
  camera.lookAt(-0.1, 0.92, -25)
  return 30
}
