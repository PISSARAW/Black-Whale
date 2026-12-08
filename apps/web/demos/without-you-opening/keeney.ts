import * as THREE from 'three'
import { banquetPlanClosingFrame, banquetPlanStage, holdBanquetRoom } from './banquetPlan'
import { ease, face, performer, type Performer } from './cast'
import { arc, progress, walk, type MouthAt } from './passage'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const mixes = THREE.MathUtils.lerp
const entry = v(-2.27, 0, 3.73)
const nearMelody = v(-3.65, 0, 2.46)
const exit = v(-2.08, 0, 3.59)
const entersFacing = Math.atan2(nearMelody.x - entry.x, nearMelody.z - entry.z)
const leavesFacing = Math.atan2(exit.x - nearMelody.x, exit.z - nearMelody.z)

function keeneyActs(t: number, who: Performer, mouthAt: MouthAt) {
  const arrives = progress(t, [0.49, 2.65, 0.32])
  const leaves = progress(t, [16.52, 18.49, 0.35])
  const pivots = ease(16.28, 17.2, t)
  const confides = arc(t, [2.63, 3.4, 7.18, 7.84])
  const caution = arc(t, [12.92, 13.75, 14.62, 15.3])
  const replies = arc(t, [8.89, 9.33, 10.91, 11.45])
  who.update(t + 4.48)
  who.root.position.copy(entry).lerp(nearMelody, arrives).lerp(exit, leaves)
  const ready = mixes(entersFacing, -2.18, ease(1.98, 2.78, t))
  who.root.rotation.y = mixes(ready, leavesFacing, pivots)
  const stride = arrives * entry.distanceTo(nearMelody) + leaves * exit.distanceTo(nearMelody)
  const moving = arc(t, [0.43, 0.92, 2.23, 2.77]) + arc(t, [16.48, 17.11, 18.16, 18.64])
  walk(who, stride, moving)
  who.rig.figure.rotation.z += 0.028 * confides
  who.rig.figure.rotation.x += 0.036 * confides + 0.019 * replies
  who.head.rotation.x += 0.095 * confides + 0.076 * replies - 0.032 * caution
  who.head.rotation.y += 0.49 * caution - 0.092 * replies + 0.05 * confides
  face(who, {
    t: t + 0.84,
    mouth: mouthAt('keeney'),
    look: 0.48 * caution - 0.16 * replies,
    details: { brow: 0.12 + 0.16 * caution, gazeY: -0.008 * confides, mouthPress: 0.085 },
  })
}

function melodyActs(t: number, who: Performer, mouthAt: MouthAt) {
  const listens = ease(1.98, 3.03, t)
  const question = arc(t, [7.39, 8.22, 9.12, 10.0])
  const thinks = ease(16.65, 18.61, t)
  const bated = arc(t, [14.08, 14.56, 15.19, 16.11])
  const lifts = ease(20.72, 22.17, t)
  who.head.rotation.y += (0.33 * listens + 0.3 * question) * (1 - thinks)
  who.head.rotation.x += 0.04 * listens - 0.09 * question - 0.149 * thinks - 0.076 * lifts
  who.head.rotation.z += 0.045 * question - 0.034 * thinks
  who.rig.figure.rotation.x += 0.014 * bated
  who.rig.torso.position.y += 0.008 * bated
  face(who, {
    t: t + 20.66,
    look: 0.24 * listens + 0.43 * question - 0.45 * thinks,
    mouth: mouthAt('melody'),
    details: {
      brow: 0.08 + 0.2 * question + 0.17 * thinks,
      gazeY: 0.01 * question - 0.007 * thinks + 0.013 * lifts,
      mouthPress: 0.115 + 0.1 * bated + 0.18 * thinks,
      frown: 0.13 * thinks,
    },
  })
}

type Room = ReturnType<typeof banquetPlanStage> & { keeney: Performer }

function frame(t: number, camera: THREE.PerspectiveCamera, room: Room) {
  if (t < 3) {
    banquetPlanClosingFrame(t + 20, camera, room)
    const slide = ease(1.26, 2.89, t)
    const forward = camera.getWorldDirection(v())
    const target = camera.position.clone().addScaledVector(forward, 2.78)
    camera.position.x += 0.044 * slide
    camera.lookAt(target.add(v(0.44 * slide, 0.1 * slide, 0.019 * slide)))
    return
  }

  const listener = room.melody.head.getWorldPosition(v())
  const guard = room.keeney.head.getWorldPosition(v())
  camera.up.set(0, 1, 0)
  if (t < 7.75) {
    const creep = ease(3, 7.75, t)
    camera.position.set(-4.29 + 0.033 * creep, 1.52, 1.37 + 0.053 * creep)
    camera.lookAt(listener.lerp(guard, 0.46).add(v(0, -0.2, 0)))
    camera.fov = 57
  } else if (t < 11.5) {
    const slide = ease(7.75, 11.5, t)
    camera.position.set(-3.74 - 0.05 * slide, 1.36, 1.52 + 0.045 * slide)
    camera.lookAt(listener.add(v(-0.012, -0.096, 0.009)))
    camera.fov = 37
  } else if (t < 16.75) {
    const slide = ease(11.5, 16.75, t)
    camera.position.set(-4.4 + 0.12 * slide, 1.46, 1.31 + 0.1 * slide)
    camera.lookAt(guard.add(v(-0.024, -0.109, 0)))
    camera.fov = 33
  } else {
    const creep = ease(16.75, 20, t)
    camera.position.set(-4.11 - 0.05 * creep, 1.33, 1.25 + 0.19 * creep)
    camera.lookAt(listener.add(v(0.014, -0.034, -0.027)))
    camera.fov = 34
  }
  camera.updateProjectionMatrix()
}

type ConversationView = (t: number, camera: THREE.PerspectiveCamera, room: Room) => void

export function keeneyConversation(
  renderer: THREE.WebGLRenderer,
  camera: THREE.PerspectiveCamera,
  view?: ConversationView,
) {
  const stage = banquetPlanStage()
  const keeney = performer({ id: 'keeney', position: entry.toArray(), heading: entersFacing })
  const { scene } = stage
  scene.add(keeney.root)
  const cast = { ...stage, keeney }
  return (t: number, mouthAt: MouthAt) => {
    holdBanquetRoom(t, cast)
    keeneyActs(t, keeney, mouthAt)
    if (t >= 1.98) melodyActs(t, cast.melody, mouthAt)
    if (view) view(t, camera, cast)
    else frame(t, camera, cast)
    renderer.render(scene, camera)
  }
}
