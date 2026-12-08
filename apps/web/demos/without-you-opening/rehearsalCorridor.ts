import * as THREE from 'three'
import { ease, face, performer, type Performer } from './cast'
import { arc, progress, walk, type MouthAt } from './passage'
import { corridorSet } from './rehearsalCorridorSet'
import { duration, fps } from './rehearsalCorridorScore.json'
import { touch } from './wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const mix = THREE.MathUtils.lerp
type Role = 'melody' | 'kaiser'
type Cast = Record<Role, Performer>

function mark(t: number, role: Role) {
  const melody = role === 'melody'
  const shift = melody ? 0.11 : -0.1
  const finish = melody ? 17.25 : 16.9
  const out = progress(t + shift, [-0.58, 4.55, 0.55])
  const down = progress(t, [2.55, finish, 1.28])
  const abreast = ease(2.75, 4.5, t)
  return v(
    8.42 * down + mix(melody ? 0.29 : -0.29, melody ? 0.24 : 0.01, abreast),
    0,
    -0.65 + 5.19 * out + (melody ? -0.36 : 0.37) * abreast,
  )
}

function strideTrack(role: Role) {
  const distances = [0.42]
  let previous = mark(0, role)
  for (let frame = 1; frame <= duration * fps; frame++) {
    const current = mark(frame / fps, role)
    distances.push(distances[frame - 1]! + current.distanceTo(previous))
    previous = current
  }
  return distances
}

const strides = { melody: strideTrack('melody'), kaiser: strideTrack('kaiser') }

function carry(t: number, melody: Performer, flute: THREE.Object3D) {
  const relaxed = arc(t, [2.83, 3.9, 7.39, 8.21])
  const sway = Math.sin(8.3 * t) * arc(t, [-0.2, 0.4, 15.52, 17.28])
  const turn = arc(t, [15.52, 16.94, 20, 20.8])
  flute.position.set(-0.14, 0.94 - 0.066 * relaxed + 0.008 * sway, 0.257)
  flute.rotation.set(0.24 + 0.13 * relaxed, 0.04 * sway, 1.22 - 0.32 * relaxed + 0.13 * turn)
  flute.scale.y = 2.35
  const facing = melody.root.getWorldQuaternion(new THREE.Quaternion())
  for (const index of [0, 1]) {
    const side = index ? 1 : -1
    touch(melody, index, {
      point: flute.localToWorld(v(0, index ? -0.077 : 0.075, -0.037 + index * 0.007)),
      amount: index ? 1 - 0.96 * relaxed : 1,
      fingers: v(-0.42, 0.33, 0.6).applyQuaternion(facing),
      palm: v(0.21 * side, 0.39, -0.74).applyQuaternion(facing),
      pole: melody.root.localToWorld(v(side * 0.41, 0.72, 0.1)),
      pose: 'book',
    })
  }
}

function locomotion(t: number, role: Role, actor: Performer) {
  const isMelody = role === 'melody'
  const pos = mark(t, role)
  const forward = mark(Math.min(t + 0.014, 15.8), role).sub(mark(Math.min(t - 0.014, 15.77), role))
  const travel = strides[role][Math.round(Math.min(t, duration) * fps)]!
  const settling = ease(isMelody ? 15.63 : 14.91, isMelody ? 17.28 : 16.93, t)
  actor.update(t + (isMelody ? 1.7 : 2.68))
  actor.root.position.copy(pos)
  actor.root.rotation.y = Math.atan2(forward.x, forward.z) + (isMelody ? -0.81 : 0.7) * settling
  walk(actor, travel + (isMelody ? 0.16 : 0.36), (1 - settling) * 0.98)
}

function acting(t: number, { melody, kaiser }: Cast, mouthAt: MouthAt) {
  const thanks = arc(t, [7.26, 7.52, 7.66, 8.09])
  const concern = arc(t, [8.11, 9.02, 10.85, 11.57])
  const steersBack = ease(15.76, 17.27, t)
  melody.head.rotation.x += 0.12 * thanks + 0.04 * concern - 0.18 * steersBack
  melody.head.rotation.y -= 0.19 * arc(t, [5.11, 5.77, 7.19, 8.31]) + 0.57 * steersBack
  face(melody, {
    t: t + 23.7,
    mouth: mouthAt('melody'),
    look: -0.45 * steersBack,
    details: {
      brow: 0.13 + 0.18 * concern,
      gazeY: 0.009 * steersBack,
      mouthPress: 0.09 + 0.07 * steersBack,
      frown: 0.085 * concern,
    },
  })
  const turns = arc(t, [4.59, 5.62, 6.65, 8.06]) + arc(t, [11.23, 11.71, 13.43, 14.83])
  const nods = arc(t, [11.22, 11.52, 11.61, 11.95])
  const answers = ease(19.34, 20.29, t)
  kaiser.head.rotation.x += 0.12 * nods - 0.064 * answers
  kaiser.head.rotation.y += 0.38 * turns + 0.55 * ease(14.42, 16.78, t)
  face(kaiser, {
    t: t + 21.11,
    mouth: mouthAt('kaiser'),
    look: 0.25 * turns,
    details: { brow: 0.12 + 0.19 * turns + 0.15 * answers, mouthPress: 0.08 - 0.037 * answers },
  })
}

function frame(t: number, camera: THREE.PerspectiveCamera, cast: Cast) {
  const { melody, kaiser } = cast
  const m = melody.root.position
  const k = kaiser.root.position
  camera.up.set(0, 1, 0)
  if (t < 3.25) {
    const drift = progress(t, [0, 3.25, 0.45])
    camera.position.set(0.33 + 1.08 * drift, 1.55, 3.59 + 2.03 * drift)
    camera.lookAt(
      m
        .clone()
        .lerp(k, 0.48)
        .add(v(0, 1.02, -0.19)),
    )
    camera.fov = 54
  } else if (t < 7.25) {
    camera.position.set(k.x + 2.23, 1.6, Math.min(5.78, k.z + 1.03))
    camera.lookAt(
      m
        .clone()
        .lerp(k, 0.46)
        .add(v(0, 1.3, 0)),
    )
    camera.fov = 51
  } else if (t < 11.5) {
    camera.position.set(m.x + 1.23, 1.44, m.z + 0.36)
    camera.lookAt(melody.head.getWorldPosition(v()).add(v(0.0, -0.125, -0.035)))
    camera.fov = 36
  } else if (t < 15) {
    camera.position.set(k.x + 1.45, 1.52, k.z - 0.58)
    camera.lookAt(kaiser.head.getWorldPosition(v()).add(v(0, -0.127, 0.02)))
    camera.fov = 37
  } else {
    const turn = ease(15, 18.1, t)
    camera.position.set(m.x + 1.48 - 0.55 * turn, 1.42, m.z + 0.54 + 0.78 * turn)
    camera.lookAt(melody.head.getWorldPosition(v()).add(v(0, -0.108, 0.07)))
    camera.fov = 38
  }
  camera.updateProjectionMatrix()
}

export function rehearsalCorridorStage() {
  const set = corridorSet()
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x242227)
  const melody = performer({ id: 'melody', position: [0, 0, 0] })
  const kaiser = performer({ id: 'kaiser', position: [0, 0, 0] })
  const flute = melody.root.getObjectByName('signature-flute')!
  const fill = new THREE.HemisphereLight(0xefdec1, 0x646781, 1.09)
  const movingFill = new THREE.PointLight(0xffdfac, 6.3, 6.2, 1.6)
  const practical = new THREE.PointLight(0xffe5b9, 6.8, 9.0, 1.52)
  practical.position.set(-0.86, 2.4, 1.8)
  scene.add(set.root, melody.root, kaiser.root, fill, practical, movingFill)
  return { scene, set, cast: { melody, kaiser }, flute, movingFill }
}

export type RehearsalCorridorStage = ReturnType<typeof rehearsalCorridorStage>

export function poseCorridor(t: number, stage: RehearsalCorridorStage, mouthAt: MouthAt) {
  const { set, cast, flute, movingFill } = stage
  const { melody, kaiser } = cast
  set.shutDoors(t)
  locomotion(t, 'melody', melody)
  locomotion(t, 'kaiser', kaiser)
  acting(t, cast, mouthAt)
  carry(t, melody, flute)
  movingFill.position.set(melody.root.position.x + 0.98, 2.34, melody.root.position.z + 0.87)
}

export function rehearsalCorridor(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const stage = rehearsalCorridorStage()
  return (t: number, mouthAt: MouthAt) => {
    poseCorridor(t, stage, mouthAt)
    frame(t, camera, stage.cast)
    renderer.render(stage.scene, camera)
  }
}
