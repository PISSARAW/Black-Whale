import * as THREE from 'three'
import { ease, face, performer, type Performer } from './cast'
import { arc } from './passage'
import { roomPhone } from './roomPhone'
import { livingRoom } from './study'
import { touch } from './wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const heading = -1.66
type Phone = ReturnType<typeof roomPhone>

function listener(t: number, who: Performer) {
  const reach = arc(t, [1.74, 2.24, 2.57, 3.04])
  const news = arc(t, [3.96, 4.79, 5.32, 6.01])
  const checksTime = arc(t, [5.91, 6.4, 6.91, 7.66])
  const holds = arc(t, [8.16, 9.38, 17.14, 18.44])
  const breath = arc(t, [17.61, 18.07, 18.28, 18.8])
  who.update(t + 6.72)
  who.rig.figure.rotation.x += 0.17 * reach
  who.rig.figure.rotation.z += 0.035 * reach + 0.011 * news
  who.rig.torso.position.y += 0.012 * breath - 0.004 * holds
  who.head.rotation.x += 0.26 * reach - 0.07 * news + 0.018 * checksTime + 0.05 * breath
  who.head.rotation.y -= 0.097 * checksTime + 0.035 * holds
  who.head.rotation.z += 0.048 * holds
  face(who, {
    t: t + 0.79,
    look: -0.1 - 0.46 * checksTime + 0.29 * news,
    details: {
      brow: 0.07 + 0.15 * news + 0.1 * holds,
      gazeY: -0.009 * reach + 0.006 * news,
      mouthPress: 0.15 + 0.16 * holds,
      frown: 0.085 + 0.1 * news,
    },
  })
}

function holdReceiver(t: number, who: Performer, phone: Phone) {
  const pickUp = ease(2.22, 2.97, t)
  const putDown = ease(18.27, 19.92, t)
  const cradle = ease(20.36, 21.57, t)
  const toEar = who.head.localToWorld(v(0.198, -0.026, 0.025))
  const raised = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.27, heading, -0.1, 'YXZ'))
  raised.multiply(new THREE.Quaternion().setFromAxisAngle(v(0, 1, 0), -Math.PI / 2))
  const down = new THREE.Quaternion().setFromEuler(
    new THREE.Euler(-0.42, heading - 0.21, -0.36, 'YXZ'),
  )
  const middle = toEar.sub(v(0, 0.103, 0.04).applyQuaternion(raised))
  const restingAtEnd = who.root.localToWorld(v(0.284, 0.96, 0.21))
  phone.receiver.position
    .copy(phone.rest)
    .lerp(middle, pickUp)
    .lerp(restingAtEnd, putDown)
    .lerp(phone.rest, cradle)
  phone.receiver.position.y += 0.045 * Math.sin(pickUp * Math.PI)
  phone.receiver.quaternion
    .copy(phone.restRotation)
    .slerp(raised, pickUp)
    .slerp(down, putDown)
    .slerp(phone.restRotation, cradle)
  const at = phone.receiver.localToWorld(v(0.006, -0.019, -0.035))
  const q = phone.receiver.quaternion
  const engaged = ease(1.76, 2.23, t) * (1 - ease(21.56, 22.06, t))
  touch(who, 1, {
    point: at,
    amount: 0.98 * engaged,
    fingers: v(-0.85, 0.3, 0.24).applyQuaternion(q),
    palm: v(0.02, 0.04, 0.98).applyQuaternion(q),
    pole: who.root.localToWorld(v(0.32 + 0.035 * Math.sin(t * 1.7), 0.77 + 0.052 * pickUp, 0.11)),
    pose: t < 2.35 ? 'book' : 'fist',
  })
  phone.hang()
}

export function briefingFrame(
  t: number,
  camera: THREE.PerspectiveCamera,
  cast: { who: Performer; phone: Phone },
) {
  const { who, phone } = cast
  const head = who.head.getWorldPosition(v())
  const receiver = phone.receiver.position.clone()
  camera.up.set(0, 1, 0)
  if (t < 5.5) {
    const finds = ease(1.75, 3.0, t)
    camera.position.set(-6.03 + 0.05 * finds, 1.48, 2.4 - 0.09 * finds)
    camera.lookAt(head.lerp(receiver, 0.39 - 0.12 * finds).add(v(-0.041, -0.105, 0)))
    camera.fov = 41
  } else if (t < 8) {
    const drift = ease(5.5, 8, t)
    camera.position.set(-5.48 - 0.06 * drift, 1.34, 2.21 - 0.12 * drift)
    camera.lookAt(head.add(v(-0.045, -0.091, 0.012)))
    camera.fov = 32
  } else if (t < 17.5) {
    const creep = ease(8, 17.5, t)
    camera.position.set(-5.69 + 0.11 * creep, 1.29 + 0.031 * creep, 2.26 - 0.29 * creep)
    camera.lookAt(head.add(v(-0.02, -0.076 + 0.017 * creep, 0.014)))
    camera.fov = 35 - 3.1 * creep
  } else {
    camera.position.set(-5.58, 1.321, 1.97)
    camera.lookAt(head.add(v(-0.02, -0.059, 0.014)))
    camera.fov = 31.9
  }
  camera.updateProjectionMatrix()
}

export function phoneBriefingStage() {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x211c20)
  const who = performer({ id: 'melody', position: [-4.83, 0, 1.06], heading })
  const phone = roomPhone()
  const fill = new THREE.HemisphereLight(0xefdfd2, 0x615c79, 1.28)
  const key = new THREE.PointLight(0xffdfb7, 15, 9, 1.67)
  key.position.set(-5.4, 2.4, 0.84)
  const corridor = new THREE.PointLight(0xbed1eb, 8.7, 9, 1.85)
  corridor.position.set(-2.9, 2.38, -1.5)
  scene.add(
    livingRoom(true),
    who.root,
    phone.housing,
    phone.receiver,
    phone.cord,
    fill,
    key,
    corridor,
  )
  return { scene, who, phone }
}

export function briefingPose(t: number, { who, phone }: ReturnType<typeof phoneBriefingStage>) {
  listener(t, who)
  holdReceiver(t, who, phone)
}

export function phoneBriefing(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const stage = phoneBriefingStage()
  return (t: number) => {
    briefingPose(t, stage)
    briefingFrame(t, camera, stage)
    renderer.render(stage.scene, camera)
  }
}
