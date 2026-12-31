import * as THREE from 'three'
import { buildFounder } from '../../../src/lib/scenery/meteor-city/cast/castModel'
import { foundersUvo } from '../../../src/lib/scenery/meteor-city/cast/foundersUvo'
import { foundersMachi } from '../../../src/lib/scenery/meteor-city/cast/foundersMachi'
import { box, monitor } from './openingSet'
import { settleOn } from '../../succession-opening/onirique/contact'
import {
  createExpressionFace,
  drawExpressionFace,
} from '@black-whale/scene-kit/tour/expressions/faceRig'
import { EXPRESSION_REST } from '@black-whale/scene-kit/tour/expressions/types'

const { smoothstep, lerp } = THREE.MathUtils
const down = new THREE.Vector3(0, -1, 0)
const ridgeX = -9.53
const ridgeZ = -2.54
const footfall = 36.46
const approachX = 3.62
const approachZ = -0.18
const machiOnRidge = new THREE.Vector2(-10.2, -4.02)
const ridgeSamples = 24
const rockPath = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-1.57, 0.33, 0.45),
  new THREE.Vector3(-1.12, 0.133, 0.47),
  new THREE.Vector3(-0.74, 0.057, 0.5),
  new THREE.Vector3(-0.35, 0.047, 0.47),
  new THREE.Vector3(-0.14, 0.047, 0.42),
])

function moundSurface(scene: THREE.Scene, at: THREE.Vector2) {
  const dump = scene.getObjectByName('meteor-city-dump')!
  const ray = new THREE.Raycaster(new THREE.Vector3(at.x, 12, at.y), down)
  const surface = ray.intersectObject(dump, true)[0]
  if (!surface) throw new Error('Surface du talus introuvable')
  return surface.point.y
}

function setEntryPose(
  actor: ReturnType<typeof buildFounder>,
  stage: { rear: THREE.Vector3; ridgeHeights: number[] },
  seconds: number,
) {
  const { model } = actor
  const trail = THREE.MathUtils.clamp((seconds - 34.97) / 1.12, 0, 1)
  const advance = trail + 0.13 * Math.sin(trail * Math.PI)
  const walk = 1 - smoothstep(seconds, 35.64, 36.08)
  const raised = smoothstep(seconds, 35.71, 36.08) * (1 - smoothstep(seconds, 36.15, footfall))
  const weight = smoothstep(seconds, footfall - 0.03, footfall + 0.32)
  const recoil = Math.sin(Math.PI * smoothstep(seconds, footfall, footfall + 0.3))
  const lean = smoothstep(seconds, 38.7, 39.9)
  const warning = smoothstep(seconds, 37.1, 37.75) * (1 - 0.35 * smoothstep(seconds, 39.05, 39.9))
  const stride = (seconds - 34.97) * 1.89 + 0.18
  model.root.position.set(ridgeX - approachX * (1 - advance), 0, ridgeZ - approachZ * (1 - advance))
  model.root.rotation.y = lerp(1.62, 0.94, 1 - walk)
  model.animate(seconds, 'walk', {
    strideClock: stride,
    motion(rig) {
      const pin = 1 - walk
      rig.legs[1].rotation.x = lerp(rig.legs[1].rotation.x, -0.8 - 0.34 * raised, pin)
      rig.knees[1].rotation.x = lerp(
        rig.knees[1].rotation.x,
        0.81 + 0.24 * raised + 0.12 * recoil,
        pin,
      )
      rig.legs[0].rotation.x = lerp(rig.legs[0].rotation.x, 0.12 + 0.2 * weight, pin)
      rig.knees[0].rotation.x = lerp(rig.knees[0].rotation.x, 0.25 * recoil, pin)
      if (rig.joints) {
        const [backFoot, frontFoot] = rig.joints.feet
        backFoot.rotation.x = lerp(backFoot.rotation.x, 0, pin)
        frontFoot.rotation.x = lerp(frontFoot.rotation.x, 0.13 - 0.19 * raised, pin)
      }
      rig.head.rotation.x += 0.18 + 0.1 * recoil + 0.14 * lean
      rig.head.rotation.y -= 0.12
      rig.torso.rotation.x += 0.06 * walk + 0.1 * weight + 0.13 * recoil + 0.17 * lean
      rig.arms[0].rotation.x = lerp(rig.arms[0].rotation.x, -0.5 * warning + 0.36 * raised, pin)
      rig.arms[0].rotation.z -= 0.31 * warning
      model.joints.elbows[0].rotation.x = lerp(
        model.joints.elbows[0].rotation.x,
        lerp(-0.19, -0.7, warning),
        pin,
      )
      rig.arms[1].rotation.z += 0.16 + 0.25 * recoil + 0.11 * lean
      model.joints.elbows[1].rotation.x -= 0.26 + 0.24 * raised
    },
  })
  const rear = model.joints.feet[0]
  const at = rear.getWorldPosition(new THREE.Vector3())
  const pin = 1 - walk
  model.root.position.x += (stage.rear.x - at.x) * pin
  model.root.position.z += (stage.rear.z - at.z) * pin
  const sample = advance * ridgeSamples
  const ground = lerp(
    stage.ridgeHeights[Math.floor(sample)],
    stage.ridgeHeights[Math.ceil(sample)],
    sample % 1,
  )
  settleOn(model.root, walk > 0.01 ? model.joints.feet : [rear], ground)
}

export function prepareReveal(scene: THREE.Scene) {
  const design = foundersUvo.find((item) => item.id === 'uvogin')!
  const actor = buildFounder(design, 'child')
  const machi = buildFounder(
    foundersMachi.find((item) => item.id === 'machi-komacine')!,
    'child',
  )
  const { model, rig } = actor
  scene.updateMatrixWorld(true)
  const ridgeHeights = Array.from({ length: ridgeSamples + 1 }, (_, index) => {
    const remaining = 1 - index / ridgeSamples
    return moundSurface(
      scene,
      new THREE.Vector2(ridgeX - approachX * remaining, ridgeZ - approachZ * remaining),
    )
  })
  const height = ridgeHeights[ridgeSamples]
  const machiGround = moundSurface(scene, machiOnRidge)
  model.lod.near.traverse((part) => {
    if (part instanceof THREE.Mesh) part.castShadow = true
  })
  scene.add(model.root, machi.model.root)
  model.root.position.set(ridgeX, 0, ridgeZ)
  model.root.rotation.y = 0.94
  model.animate(35, 'idle')
  const rear = model.joints.feet[0].getWorldPosition(new THREE.Vector3())
  setEntryPose(actor, { rear, ridgeHeights }, footfall)
  const front = model.joints.feet[1]
  const point = (front.getObjectByName('shoe-sole-and-toecap') ?? front).getWorldPosition(
    new THREE.Vector3(),
  )
  point.y -= 0.038
  const brokenMonitor = monitor([point.x, point.y - 0.22, point.z], 0.36, 0x6a614f)
  brokenMonitor.rotation.set(0, 0.36, 0)
  const shards = Array.from({ length: 11 }, (_, i) =>
    box([0.025 + 0.007 * (i % 3), 0.014, 0.024], [0, 0, 0], i % 2 ? 0x756b55 : 0x534c40),
  )
  const rock = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.052, 0).scale(1.25, 0.79, 0.92),
    new THREE.MeshStandardMaterial({ color: 0x766c59, roughness: 0.97 }),
  )
  rock.castShadow = true
  rock.receiveShadow = true
  scene.add(rock, brokenMonitor, ...shards)
  const face = createExpressionFace({
    THREE,
    head: rig.head,
    skin: actor.profile.skin,
    mouth: rig.head.getObjectByName('face-mouth') as THREE.Mesh | undefined,
  })
  return {
    actor,
    machi,
    machiGround,
    rock,
    brokenMonitor,
    height,
    ridgeHeights,
    face,
    rear,
    point,
    shards,
  }
}

type Reveal = ReturnType<typeof prepareReveal>

function rollRock(reveal: Reveal, seconds: number) {
  const u = smoothstep(seconds, 30.03, 31.72)
  rockPath.getPoint(u, reveal.rock.position)
  const bounce = (1 - u) * 0.12 * Math.abs(Math.sin(u * 15))
  reveal.rock.position.y += bounce
  reveal.rock.rotation.set(-1.9 * u, 1.7 * u, -12.6 * u)
}

function uvogin(reveal: Reveal, seconds: number, jaw: number) {
  const { actor, face } = reveal
  setEntryPose(actor, reveal, seconds)
  const blink = Math.max(0, 1 - Math.abs(seconds - 36.82) / 0.12)
  drawExpressionFace(
    face,
    {
      ...EXPRESSION_REST,
      eye: 0.83 - 0.78 * blink,
      brow: 0.38,
      gazeY: -0.51,
      jaw,
    },
    seconds,
  )
}

function strike(reveal: Reveal, seconds: number) {
  const elapsed = seconds - footfall
  const recoil = elapsed >= 0 ? Math.sin(elapsed * 32) * Math.exp(-elapsed * 10) : 0
  reveal.brokenMonitor.rotation.z = 0.081 * recoil
  reveal.shards.forEach((shard, i) => {
    shard.visible = elapsed >= 0 && elapsed < 0.75
    if (!shard.visible) return
    const direction = i * 2.4
    const velocity = 0.31 + (i % 4) * 0.17
    const distance = Math.min(0.52, elapsed) * velocity
    const bounce = Math.max(0, elapsed * (0.71 + (i % 3) * 0.22) - elapsed ** 2 * 1.91)
    shard.position.set(
      reveal.point.x + Math.cos(direction) * distance,
      reveal.point.y + bounce + 0.01,
      reveal.point.z + Math.sin(direction) * distance,
    )
    shard.rotation.set(i + 8 * elapsed, elapsed * 10, i)
  })
}

function watchFromRidge(reveal: Reveal, t: number) {
  const { model } = reveal.machi
  model.root.visible = t >= 36.88
  if (!model.root.visible) return
  const track = smoothstep(t, 37.5, 39.5)
  model.root.position.set(machiOnRidge.x, 0, machiOnRidge.y)
  model.root.rotation.y = 0.88
  model.animate(t, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += 0.19
      rig.torso.rotation.x += 0.25
      rig.legs[0].rotation.x -= 0.82
      rig.legs[1].rotation.x -= 0.49
      rig.knees[0].rotation.x += 1.22
      rig.knees[1].rotation.x += 0.85
      rig.arms[0].rotation.x -= 0.62
      model.joints.elbows[0].rotation.x -= 0.64
      rig.head.rotation.x += 0.17 + 0.14 * track
      rig.head.rotation.y -= 0.13 + 0.21 * track
    },
  })
  settleOn(model.root, model.joints.feet, reveal.machiGround)
}

export function playReveal(reveal: Reveal, seconds: number, jaw: number) {
  reveal.rock.visible = seconds >= 29.83 && seconds < 35
  reveal.brokenMonitor.visible = seconds >= 35
  reveal.actor.model.root.visible = seconds >= 35
  if (reveal.rock.visible) rollRock(reveal, seconds)
  if (reveal.actor.model.root.visible) uvogin(reveal, seconds, jaw)
  watchFromRidge(reveal, seconds)
  strike(reveal, seconds)
}

function rockCamera(camera: THREE.PerspectiveCamera, seconds: number) {
  const follow = smoothstep(seconds, 30.21, 31.61)
  camera.position.set(-0.2, 0.245, 2.26)
  camera.lookAt(lerp(-0.85, -0.22, follow), 0.105, 0.32)
  return 71
}

function ridgeCamera(camera: THREE.PerspectiveCamera, seconds: number, ground: number) {
  if (seconds < 37.17) {
    const follow = smoothstep(seconds, 35.45, 36.66)
    const impact = Math.max(0, seconds - footfall)
    const shake = 0.034 * Math.sin(impact * 35) * Math.exp(-impact * 13)
    camera.position.set(ridgeX - 0.57 - 0.1 * follow, ground + 1.95 + shake, ridgeZ + 4.58)
    camera.lookAt(ridgeX - 0.72 + 0.04 * follow, ground + 0.65 + 0.23 * follow, ridgeZ)
    return 34
  }
  const press = smoothstep(seconds, 37.17, 39.99)
  camera.position.set(-6.48 - press * 0.32, ground + 1.11 + press * 0.08, -0.56 - press * 0.19)
  camera.lookAt(ridgeX - 0.29, ground + 1.25, ridgeZ - 0.47)
  return 36
}

export function revealCamera(camera: THREE.PerspectiveCamera, seconds: number, reveal: Reveal) {
  if (seconds < 31.91) return rockCamera(camera, seconds)
  if (seconds < 35) {
    const creep = smoothstep(seconds, 31.91, 34.96)
    camera.position.set(0.35 - 0.16 * creep, 1.1 + 0.11 * creep, 2.71 - 0.12 * creep)
    camera.lookAt(0.21, 1.26 + 0.095 * creep, -0.3)
    return 52
  }
  if (seconds < 38.89 || seconds >= 40) return ridgeCamera(camera, seconds, reveal.height)
  camera.position.set(-1.26, 1.28, 1.58)
  camera.lookAt(-0.49, 1.23, -0.74)
  return 52
}
