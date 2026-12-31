import * as THREE from 'three'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { ease, face, performer, type Performer } from './cast'
import { arc, progress, walk, type PassageCast, type MouthAt } from './passage'
import { touch } from './wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

function complaint(t: number, cast: PassageCast, mouthAt: MouthAt) {
  const {
    kacho,
    guards: [, guard],
  } = cast
  const stop = progress(t, [0, 2.87, 0.82])
  const leave = progress(t, [7.18, 11.52, 0.66])
  const across = progress(t, [7.18, 10.18, 0.56])
  const turns = ease(0.69, 2.81, t)
  const strideIn = 1 - ease(1.57, 2.86, t)
  const strideOut = arc(t, [7.17, 7.66, 11.11, 11.6])
  const shift = ease(0, 0.24, t)
  kacho.root.position.x = THREE.MathUtils.lerp(
    kacho.root.position.x,
    12.39 + 0.18 * stop - 0.94 * across,
    shift,
  )
  kacho.root.position.z = THREE.MathUtils.lerp(
    kacho.root.position.z,
    -16.13 - 0.49 * stop + 1.66 * leave,
    shift,
  )
  kacho.root.rotation.y -= 1.24 * turns + 1.15 * ease(7.22, 8.16, t) - 0.54 * ease(9.37, 10.58, t)
  const walkIn = 0.73 + stop * 0.43
  const walkOut = 1.89 * leave
  walk(kacho, walkIn + walkOut, Math.max(shift * strideIn, strideOut))
  const emphasis = arc(t, [3.27, 3.74, 4.23, 4.83])
  const distaste = arc(t, [5.08, 5.81, 6.58, 7.21])
  kacho.head.rotation.y += 0.23 * emphasis - 0.31 * distaste
  kacho.head.rotation.x -= 0.095 * emphasis - 0.11 * distaste
  kacho.rig.figure.rotation.z += 0.039 * emphasis
  kacho.rig.arms[1].rotation.x -= 0.11 * emphasis
  humanJointSlots(kacho.rig).elbows[1].rotation.x -= 0.37 * emphasis
  face(kacho, {
    t: t + 40,
    smile: 0.57 * (1 - ease(0.07, 1.95, t)),
    look: 0.32 + 0.23 * emphasis - 0.33 * distaste,
    mouth: mouthAt('kacho'),
    details: { brow: 0.17 + 0.33 * emphasis + 0.24 * distaste, mouthPress: 0.2 * distaste },
  })
  const letsGo = arc(t, [8.44, 8.87, 9.79, 10.36])
  if (letsGo > 0) {
    touch(kacho, 0, {
      point: kacho.root.localToWorld(v(-0.178, 0.78, 0.063)),
      amount: 0.92 * letsGo,
      fingers: v(0.18, -0.95, 0.03).applyQuaternion(kacho.root.quaternion),
      palm: v(0.7, -0.13, 0.46).applyQuaternion(kacho.root.quaternion),
      pole: kacho.root.localToWorld(v(-0.39, 0.87, 0.12)),
      pose: 'book',
    })
  }
  const reply = arc(t, [7.51, 7.91, 8.22, 8.59])
  const advance = ease(0.98, 2.76, t)
  guard.root.position.z = -14.76 - 0.45 * advance
  guard.root.rotation.y = -1.48 - 1.4 * advance
  walk(guard, 0.45 * advance, arc(t, [0.98, 1.35, 2.42, 2.8]))
  guard.head.rotation.x += 0.24 * reply
  guard.rig.figure.rotation.x += 0.077 * reply
  face(guard, { t: t + 0.57, look: -0.37, mouth: mouthAt('guard') })
}

function listen(t: number, melody: Performer) {
  const voice = ease(2.74, 3.36, t)
  const follow = ease(7.93, 10.9, t)
  const back = ease(14.57, 15.88, t)
  const thought = arc(t, [11.77, 12.39, 13.38, 14.52])
  melody.head.rotation.y += 0.23 * voice + 0.17 * follow - 0.65 * back
  melody.head.rotation.x -= 0.065 * voice + 0.062 * thought - 0.044 * back
  melody.head.rotation.z += 0.045 * thought
  melody.rig.figure.rotation.z += 0.018 * thought
  melody.rig.torso.position.y -= 0.012 * thought
  face(melody, {
    t: t + 20.71,
    look: -0.75 + 0.6 * voice + 0.12 * follow - 0.51 * back,
    details: { brow: 0.2 + 0.31 * thought, eye: 0.98 - 0.21 * thought, gazeY: -0.006 * thought },
  })
}

function threshold(t: number, fugetsu: Performer, guest: Performer) {
  const returns = progress(t, [0, 5.26, 0.75])
  const enters = ease(15.47, 15.96, t)
  const leaves = progress(t, [15.83, 18.85, 0.39])
  fugetsu.root.position.x = THREE.MathUtils.lerp(
    fugetsu.root.position.x,
    10.83 - 2.87 * returns,
    ease(0, 0.37, t),
  )
  fugetsu.root.rotation.y += -2.87 * ease(3.92, 5.31, t)
  fugetsu.root.position.z -= 0.16 * returns
  const walking = arc(t, [0, 0.62, 4.63, 5.44])
  walk(fugetsu, 0.47 + returns * 2.89, walking)
  guest.root.visible = t >= 15.57
  guest.update(t + 3.43)
  guest.root.position.set(6.43, 0, -16.78 + leaves * 3.63)
  walk(guest, leaves * 3.63, enters * (1 - ease(18.64, 19.05, t)))
  const smile = arc(t, [15.39, 16.14, 17.25, 18.68])
  const look = arc(t, [15.57, 16.28, 17.01, 18.18])
  const settle = ease(17.4, 19.15, t)
  fugetsu.head.rotation.y -= 0.48 * look
  fugetsu.head.rotation.x += 0.09 * look - 0.042 * settle
  fugetsu.rig.figure.rotation.z += 0.022 * settle
  face(fugetsu, {
    t: 40.34 + t,
    smile: 0.07 + 0.43 * smile,
    look: 0.2 - 0.74 * look + 0.28 * settle,
  })
}

function aim(camera: THREE.PerspectiveCamera, position: THREE.Vector3, target: THREE.Vector3) {
  camera.position.copy(position)
  camera.lookAt(target)
  camera.updateProjectionMatrix()
}

function frame(t: number, camera: THREE.PerspectiveCamera, cast: PassageCast) {
  if (t < 3) return
  const k = cast.kacho.head.getWorldPosition(v())
  if (t < 7.5) {
    camera.fov = 46
    aim(camera, v(11.48 + 0.075 * ease(3, 7.5, t), 1.72, -15.68), k.add(v(0.025, -0.15, 0)))
  } else if (t < 11.5) {
    camera.fov = 56
    aim(camera, v(12.39, 1.82, -14.68), v(12.29, 1.48, -15.99))
  } else if (t < 16) {
    camera.fov = 38
    const melody = cast.melody.head.getWorldPosition(v())
    aim(camera, v(11.7, 1.49, -14.88), melody.add(v(-0.016, -0.026, 0)))
  } else {
    camera.fov = 39
    const near = ease(16.14, 20, t)
    const fugetsu = cast.fugetsu.head.getWorldPosition(v())
    aim(camera, v(9.47 - 0.08 * near, 1.7, -15.88), fugetsu.add(v(-0.05, -0.16, 0)))
  }
}

export function aftermath(scene: THREE.Scene, cast: PassageCast, camera: THREE.PerspectiveCamera) {
  const guest = performer({
    id: 'court-guest-at-departure',
    position: [7.09, 0, -16.78],
    heading: 0,
  })
  guest.root.visible = false
  scene.add(guest.root)
  return (t: number, mouthAt: MouthAt) => {
    cast.kacho.root.visible = t < 11.5
    if (t > 0) {
      complaint(t, cast, mouthAt)
      threshold(t, cast.fugetsu, guest)
    }
    if (t > 0.24) listen(t, cast.melody)
    frame(t, camera, cast)
  }
}
