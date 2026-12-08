import * as THREE from 'three'
import { ease, face, performer, type Performer } from './cast'
import { arc } from './passage'
import { bedroom } from './quarters'
import { bareFeet } from './worm'
import { touch } from './wormMotion'
import { DOOR_X, DOOR_Z, wormEntrance } from './wormSet'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const exitMark = v(DOOR_X + 0.696, 0.71, DOOR_Z + 0.012)
const mark = v(DOOR_X + 0.46, 0.094, DOOR_Z + 0.63)

function gesture(t: number, who: Performer) {
  const lift = ease(9.46, 11.72, t)
  const release = ease(15.74, 17.12, t)
  const press = arc(t, [11.89, 12.37, 14.55, 15.66])
  const settle = ease(11.44, 11.75, t)
  const path = exitMark
    .clone()
    .add(
      v(
        -0.028 + 0.016 * press,
        -0.23 + 0.152 * lift + 0.022 * press,
        0.23 - 0.173 * lift - 0.007 * press,
      ),
    )
  const side = who.root.localToWorld(v(-0.16, 0.18, 0.26))
  touch(who, 0, {
    point: path.lerp(side, release),
    amount: (0.55 + 0.45 * settle) * ease(9.38, 10.22, t) * (1 - ease(16.74, 17.24, t)),
    fingers: v(0.05 + 0.16 * press, 0.41 + 0.42 * lift, -0.94 + 0.59 * lift),
    palm: v(0.02, -0.78 + 0.76 * lift, -0.66 - 0.2 * lift),
    pole: v(DOOR_X + 0.88, 0.43, DOOR_Z + 0.58),
    pose: 'relaxed',
  })
  touch(who, 1, {
    point: who.root.localToWorld(v(0.13, 0.17, 0.242)),
    amount: 0.93,
    fingers: v(-0.2, -0.84, -0.44),
    palm: v(0.08, -0.47, -0.82),
    pole: who.root.localToWorld(v(0.34, 0.46, 0.09)),
    pose: 'relaxed',
  })
}

function acting(t: number, who: Performer) {
  const eyesMove = ease(5.26, 6.82, t)
  const lean = arc(t, [9.56, 11.89, 15.16, 17.14])
  const resolve = ease(16.26, 17.96, t)
  const breath = arc(t, [12.74, 13.63, 14.25, 15.37])
  who.root.position.copy(mark).add(v(0.018 * lean, 0, -0.026 * lean))
  who.root.rotation.y = Math.PI + 0.08 - 0.095 * eyesMove + 0.07 * resolve
  who.update(t + 5.3)
  who.rig.figure.rotation.x += 0.06 + 0.16 * lean - 0.04 * resolve
  who.rig.figure.rotation.z -= 0.045 * lean
  who.rig.torso.position.y += 0.014 * breath
  who.head.rotation.y += 0.32 - 0.59 * eyesMove + 0.67 * resolve
  who.head.rotation.x += 0.04 + 0.078 * lean - 0.094 * resolve
  face(who, {
    t: t + 0.2,
    look: 0.33 - 0.76 * eyesMove + 0.85 * resolve,
    details: {
      gazeY: -0.004 - 0.011 * lean + 0.011 * resolve,
      mouthPress: 0.1 + 0.11 * lean + 0.095 * resolve,
      brow: 0.125 + 0.13 * lean + 0.18 * resolve,
      frown: 0.11 + 0.07 * lean,
    },
  })
  gesture(t, who)
}

function frame(t: number, camera: THREE.PerspectiveCamera, who: Performer) {
  const head = who.head.getWorldPosition(v())
  camera.up.set(0, 1, 0)
  if (t < 3.5) {
    camera.position.set(-8.64, 1.3, 7.35)
    camera.lookAt(DOOR_X + 0.21, 0.67, DOOR_Z + 0.2)
    camera.fov = 41
  } else if (t < 7) {
    const drift = ease(3.5, 7, t)
    camera.position.set(-5.47 - 0.055 * drift, 1.08, 6.04 + 0.082 * drift)
    camera.lookAt(head.add(v(0.02, -0.083, -0.035)))
    camera.fov = 37
  } else if (t < 11.5) {
    camera.position.set(-5.98, 1.34, 7.08)
    camera.lookAt(DOOR_X + 0.31, 0.74, DOOR_Z + 0.09)
    camera.fov = 50
  } else if (t < 16) {
    const drift = ease(11.5, 15.92, t)
    camera.position.set(-5.38 - 0.046 * drift, 0.88, 6.09 + 0.033 * drift)
    camera.lookAt(exitMark.clone().add(v(-0.114, -0.021, 0.025)))
    camera.fov = 31
  } else {
    const creep = ease(16, 20, t)
    camera.position.set(-7.34 + 0.19 * creep, 1.08 - 0.012 * creep, 5.96 + 0.04 * creep)
    camera.lookAt(head.add(v(0.002, -0.078, 0)))
    camera.fov = 36
  }
  camera.updateProjectionMatrix()
}

export function exitTest(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x1b1e25)
  const who = performer({
    id: 'prince-fugetsu',
    position: mark.toArray(),
    heading: Math.PI,
    pose: 'kneeling',
    royalCostume: 'fugetsu-night',
  })
  bareFeet(who)
  const ambient = new THREE.HemisphereLight(0xe2ded2, 0x637597, 1.02)
  const soft = new THREE.PointLight(0xf3dabc, 12.5, 9, 1.65)
  soft.position.set(-5.17, 2.58, 6.7)
  const rear = new THREE.PointLight(0xa6bed9, 8.2, 8, 1.61)
  rear.position.set(-8.08, 2.04, 8.73)
  const door = wormEntrance(1)
  // Pull the closed leaf in front of the room model's raised wall trim.
  door.position.z += 0.084
  scene.add(bedroom(), door, who.root, ambient, soft, rear)
  return (t: number) => {
    acting(t, who)
    frame(t, camera, who)
    renderer.render(scene, camera)
  }
}

export function exitTestTitle(image: CanvasRenderingContext2D, t: number, border: number) {
  if (t >= 3.3) return
  const { width, height } = image.canvas
  image.save()
  image.globalAlpha = ease(0.3, 0.82, t) * (1 - ease(2.76, 3.26, t))
  image.font = `${Math.round(height * 0.026)}px Georgia, serif`
  image.fillStyle = '#eee4d3'
  image.textAlign = 'center'
  image.textBaseline = 'middle'
  image.fillText('Day 4 · Late night', width / 2, border * 0.56)
  image.restore()
}
