import * as T from 'three'
import {
  ball,
  bar,
  box,
  cream,
  params,
  renderer,
  tangerine,
  group,
  world,
  sun,
  rim,
} from './tram-rig.mjs'

const rescueInsert = new T.Scene()

rescueInsert.background = new T.Color(0xe4af82)

rescueInsert.add(world.children[0].clone(), sun.clone(), rim.clone())

const insertCamera = new T.PerspectiveCamera(42, 16 / 9, 0.03, 30)

const insertLeft = group(rescueInsert)

const insertRight = group(rescueInsert)

function insertHand(parent, skin, { sleeve, glove }) {
  const forearm = bar(parent, sleeve, { a: [-1.25, -0.37, 0], b: [-0.27, 0.0, 0], radius: 0.155 })
  forearm.scale.x *= 1.16
  const cuff = bar(parent, glove ? tangerine : 0xe7be68, {
    a: [-0.42, -0.04, 0],
    b: [-0.24, 0.016, 0],
    radius: 0.164,
  })
  cuff.scale.z *= 0.9
  ball(parent, skin, { x: -0.1, y: 0.046, z: 0.013, sx: 0.195, sy: 0.139, sz: 0.075 })
  const fingers = []
  for (let i = 0; i < 4; i++) {
    const y = -0.042 + i * 0.061
    const finger = ball(parent, skin, {
      x: 0.08 + 0.023 * (i % 3),
      y,
      z: 0.019,
      sx: 0.194 - 0.026 * i,
      sy: 0.035,
      sz: 0.04,
    })
    fingers.push({ finger, y })
  }
  ball(parent, skin, { x: 0.01, y: 0.168, z: 0.071, sx: 0.135, sy: 0.049, sz: 0.049 }).rotation.z =
    0.56
  return fingers
}

const gloveFingers = insertHand(insertLeft, cream, { sleeve: tangerine, glove: true })

const childFingers = insertHand(insertRight, 0xc07d61, { sleeve: 0xd9a94f, glove: false })

for (const [x, y, angle] of [
  [-1.6, -1.02, -0.22],
  [1.73, 1.0, -0.38],
]) {
  const edge = box(rescueInsert, 0x38435b, { x, y, z: -0.62, w: 3.2, h: 0.63, d: 0.29 })
  edge.rotation.z = angle
  for (let i = -2; i <= 2; i++) {
    ball(edge, 0x768287, { x: i * 0.164, y: 0.29, z: 0.56, sx: 0.015, sy: 0.07, sz: 0.06 })
  }
}

export function drawRescueInsert(t) {
  const reach = smooth(t, hands - 0.6, hands + 0.68)
  const clasp = smooth(t, hands + 0.53, hands + 0.9)
  const lift = smooth(t, hands + 1.11, hands + 2.26)
  insertLeft.position.set(lerp(-0.88, -0.12, reach) - lift * 0.19, -0.035 + 0.26 * lift, 0.03)
  insertLeft.rotation.z = lerp(0.23, -0.12, reach)
  insertRight.position.set(lerp(0.71, 0.117, reach) - lift * 0.19, 0.06 + 0.26 * lift, -0.025)
  insertRight.rotation.y = Math.PI
  insertRight.rotation.z = lerp(-0.29, 0.17, reach)
  insertRight.scale.setScalar(0.79)
  for (const { finger, y } of [...gloveFingers, ...childFingers]) {
    finger.position.y = y + clasp * (0.023 - y * 0.21)
    finger.rotation.y = clasp * 0.68
    finger.rotation.z = clasp * -0.32
  }
  insertCamera.position.set(0.05, 0.14 - lift * 0.21, 2.73 - reach * 0.38)
  insertCamera.lookAt(-lift * 0.12, 0.02 + lift * 0.19, 0)
  renderer.render(rescueInsert, insertCamera)
}

export const clamp = (x) => Math.min(1, Math.max(0, x))

export const smooth = (t, a, b) => {
  const p = clamp((t - a) / (b - a))
  return p * p * (3 - 2 * p)
}

export const lerp = T.MathUtils.lerp

const marks = (params.get('marks') || '5.1,10.6,15,18,22.46,24.42,30,40.5').split(',').map(Number)

export const [reveal, inside, cableShot, fall, pow1, pow2, hands, finale] = marks

export const duration = Number(params.get('duration')) || 52

export const lead = 0
