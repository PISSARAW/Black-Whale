import * as T from 'three'
import { arenaHair, seatChrolloDetails } from './closeupHair'
import { filmActor } from '../fighting-tserriednich-hisoka/actors'
import type { Point } from '../../src/lib/scenery/princes/shots'
import { humanHandRig, type HumanHandPose } from '@black-whale/scene-kit/tour/humanHandRig'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { box, emperorEyes, flat, receiveLight, stage, vec, type Stage } from './stage'

type Cast = ReturnType<typeof filmActor>
type View = Pick<Stage, 'camera' | 'target' | 'lens'>
const aspect = 8 / 3
export const threadHeight = 0.8
const ease = T.MathUtils.smoothstep

function inset(colors: { background: number; key: number; rim: number }) {
  const scene = new T.Scene()
  scene.background = new T.Color(colors.background)
  const key = new T.DirectionalLight(colors.key, 2.45)
  const rim = new T.DirectionalLight(colors.rim, 1.25)
  key.position.set(-2.2, 1.2, 1.65)
  rim.position.set(1.7, 0.6, -0.5)
  scene.add(key, rim, new T.HemisphereLight(0xd5d5e0, 0x323346, 0.31))
  return { scene, key, rim }
}

function closeView(
  model: Cast,
  options: { side: number; center: number; height: number; lens: number; distance: number },
): View {
  const head = model.rig.head.getWorldPosition(new T.Vector3())
  return {
    camera: [head.x + options.side, head.y + 0.035, options.distance],
    target: [head.x + options.center, head.y + options.height, 0.07],
    lens: options.lens,
  }
}

function screenPlane(view: View) {
  const camera = new T.PerspectiveCamera(view.lens, aspect, 0.025, 20)
  camera.position.copy(vec(view.camera))
  camera.lookAt(vec(view.target))
  camera.updateMatrixWorld(true)
  const forward = camera.getWorldDirection(new T.Vector3())
  return ([x, y, depth]: Point) => {
    const ray = new T.Vector3(x * 2 - 1, 1 - y * 2, 0)
      .unproject(camera)
      .sub(camera.position)
      .normalize()
    return ray.multiplyScalar(depth / ray.dot(forward)).add(camera.position)
  }
}

function reachHand(
  model: Cast,
  options: { side: 'left' | 'right'; at: T.Vector3; pose: HumanHandPose },
) {
  const { side, at, pose } = options
  const hand = model.root.getObjectByName(`hand-${side}`)!
  const elbow = model.root.getObjectByName(`elbow-${side}`)!
  const shoulder = model.rig.arms[side === 'left' ? 0 : 1]
  const pole = new T.Vector3(side === 'left' ? -0.8 : 0.8, at.y - 0.45, at.z - 0.14)
  reachHumanLimb({ root: shoulder, hinge: elbow, end: hand }, at, { pole })
  humanHandRig(hand)?.pose(pose)
  model.root.updateMatrixWorld(true)
  return hand
}

function placeHand(
  model: Cast,
  options: { side: 'left' | 'right'; at: T.Vector3; pose: HumanHandPose },
) {
  const hand = reachHand(model, options)
  const grip = new T.Object3D()
  const fingertips = humanHandRig(hand)?.fingers
  if (fingertips) {
    const finger = fingertips[0].distal
    finger.add(grip)
    grip.position.set(0, 0, 0)
  } else {
    hand.add(grip)
    grip.position.set(0, -0.032, 0.025)
  }
  return grip
}

function darkPanel(scene: T.Scene, palette: { wall: number; seam: number }) {
  const backing = box([6, 3.2, 0.06], [0, 1.4, -0.9], palette.wall)
  backing.material = flat(palette.wall) as unknown as typeof backing.material
  scene.add(backing)
  for (const x of [-1.4, -0.7, 0.82]) {
    const seam = box([0.009, 2.9, 0.011], [x, 1.45, -0.865], palette.seam)
    seam.material = flat(palette.seam) as unknown as typeof seam.material
    scene.add(seam)
  }
}

export function closeKurapika(reprise = false) {
  const { scene, key } = inset({ background: 0x080e14, key: 0xffc18c, rim: 0x6888a9 })
  key.position.set(-2.5, 1.0, 1.3)
  darkPanel(scene, { wall: 0x0b121a, seam: 0x111c25 })
  const model = filmActor('kurapika', scene, { room: 'opening-1014-detail' })
  model.root.rotation.y = 0.41
  model.play(0)
  model.face(0, { eye: 0.68, brow: -0.21, gaze: 0.004, mouthPress: 0.24 })
  const view = closeView(model, {
    side: -0.32,
    center: 0.18,
    height: -0.024,
    lens: 25,
    distance: 0.89,
  })
  const hand = placeHand(model, {
    side: 'left',
    at: screenPlane(view)([0.255, 0.87, 0.58]),
    pose: 'fist',
  })
  const ring = new T.Mesh(
    new T.TorusGeometry(0.011, 0.003, 5, 20),
    new T.MeshStandardMaterial({ color: 0x7d8f9e, roughness: 0.3, metalness: 0.64 }),
  )
  ring.rotation.x = Math.PI / 2
  hand.add(ring)
  receiveLight(model.root)
  const restYaw = model.rig.head.rotation.y
  const changeEyes = reprise ? emperorEyes(model.root) : undefined
  return stage(scene, { ...view, hand }, (time) => {
    const focus = ease(time, reprise ? 0.24 : 0.37, reprise ? 0.99 : 1.77)
    changeEyes?.(time >= 0.43)
    model.rig.head.rotation.y = restYaw + 0.11 * focus
    model.face(time, {
      eye: 0.67 - (reprise ? 0.2 : 0.09) * focus,
      brow: -0.21 - 0.1 * focus,
      gaze: 0.004 + 0.004 * focus,
      mouthPress: 0.22 + 0.18 * focus,
    })
  })
}

function cheekMark(kind: 'star' | 'tear') {
  const shape = new T.Shape()
  if (kind === 'star') {
    for (let index = 0; index < 10; index++) {
      const angle = Math.PI / 2 + (index * Math.PI) / 5
      const radius = index % 2 ? 0.011 : 0.028
      const x = Math.cos(angle) * radius
      const y = Math.sin(angle) * radius
      if (index === 0) shape.moveTo(x, y)
      else shape.lineTo(x, y)
    }
  } else {
    shape.moveTo(0, 0.03)
    shape.bezierCurveTo(0.013, 0.006, 0.023, -0.027, 0, -0.027)
    shape.bezierCurveTo(-0.02, -0.027, -0.014, 0.006, 0, 0.03)
  }
  return new T.Mesh(new T.ShapeGeometry(shape, 16), flat(kind === 'star' ? 0x663141 : 0x234953))
}

export function hisokaMakeup(head: T.Object3D) {
  const star = cheekMark('star')
  star.position.set(-0.101, -0.059, 0.175)
  star.rotation.y = -0.25
  const tear = cheekMark('tear')
  tear.position.set(0.097, -0.063, 0.174)
  tear.rotation.y = 0.26
  star.name = tear.name = 'film-cheek-mark'
  head.add(star, tear)
}

export function closeHisoka(watchGum = false) {
  const { scene, key, rim } = inset({ background: 0x0c0914, key: 0xb9a0d4, rim: 0xa64084 })
  key.position.set(-0.85, 1.5, 1.6)
  key.intensity = 1.42
  rim.position.set(1.2, 0.55, -0.1)
  const model = filmActor('hisoka', scene, { room: 'opening-hisoka-detail' })
  model.play(0)
  const head = model.rig.head
  if (watchGum) {
    for (const side of ['left', 'right']) {
      const eye = head.getObjectByName('face-eye-' + side)
      const iris = eye?.getObjectByName('eye-pupil')
      if (iris) iris.scale.multiplyScalar(0.79)
    }
  } else {
    arenaHair(head)
  }
  hisokaMakeup(head)
  const view = closeView(model, { side: 0, center: 0, height: 0.028, lens: 27, distance: 1.03 })
  receiveLight(model.root)
  const restTilt = head.rotation.z
  const restPitch = head.rotation.x
  return stage(scene, view, (time) => {
    const glance = ease(time, 0.43, 1.43)
    const smile = ease(time, 0.79, 1.94)
    const down = watchGum ? 0.035 + 0.19 * ease(time, 0.12, 0.62) : 0
    head.rotation.x = restPitch + down * 0.45
    head.rotation.z = restTilt - 0.048 * smile
    model.face(time, {
      eye: watchGum ? 0.76 - 0.09 * glance : 0.57 - 0.08 * smile,
      brow: -0.13,
      smile: 0.12 + 0.25 * smile,
      mouthWidth: 0.14,
      gaze: -0.004 + 0.008 * glance,
      gazeY: -down * 0.008,
    })
  })
}

function silk(scene: T.Scene, points: T.Vector3[], ink: { color: number; radius: number }) {
  const path = new T.CatmullRomCurve3(points, false, 'centripetal')
  const line = new T.Mesh(new T.TubeGeometry(path, 40, ink.radius, 5, false), flat(ink.color))
  scene.add(line)
  return line
}

function cornerWeb(scene: T.Scene, plane: ReturnType<typeof screenPlane>, hub: T.Vector3) {
  const corners: Point[] = [
    [-0.07, 0.35, 1.32],
    [0.05, 0.41, 1.32],
    [0.15, 0.37, 1.32],
    [0.25, 0.32, 1.32],
    [0.31, 0.18, 1.32],
    [0.35, -0.03, 1.32],
  ]
  const silver = { color: 0x756474, radius: 0.0007 }
  const ends = corners.map(plane)
  for (const end of ends) silk(scene, [hub, end], silver)
  for (const radius of [0.24, 0.42, 0.62, 0.86]) {
    silk(
      scene,
      ends.map((end) => hub.clone().lerp(end, radius)),
      silver,
    )
  }
}

function pinkSilk(scene: T.Scene, path: T.Vector3[]) {
  const segments = 72
  const sides = 6
  const geometry = new T.TubeGeometry(new T.CatmullRomCurve3(path), segments, 0.00185, sides, false)
  const colors = new T.BufferAttribute(new Float32Array((segments + 1) * (sides + 1) * 3), 3)
  geometry.setAttribute('color', colors)
  const strand = new T.Mesh(
    geometry,
    new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
  )
  scene.add(strand)
  const silver = new T.Color(0x958393)
  const pink = new T.Color(0xe182bc)
  const sparkle = new T.Color(0xffc7ea)
  const tint = new T.Color()
  return (time: number, anchor?: T.Vector3) => {
    if (anchor) {
      path[path.length - 1].copy(anchor)
      const moving = new T.TubeGeometry(
        new T.CatmullRomCurve3(path),
        segments,
        0.00185,
        sides,
        false,
      )
      moving.setAttribute('color', colors)
      strand.geometry.dispose()
      strand.geometry = moving
    }
    const head = 0.07 + 0.93 * ease(time, 0.03, 1.13)
    for (let section = 0; section <= segments; section++) {
      const along = section / segments
      const shine = 1 - ease(Math.abs(head - along), 0.007, 0.062)
      const saturation = 1 - ease(along, head - 0.07, head + 0.008)
      tint
        .copy(silver)
        .lerp(pink, saturation)
        .lerp(sparkle, shine * 0.6)
      for (let vertex = 0; vertex <= sides; vertex++) {
        colors.setXYZ(section * (sides + 1) + vertex, tint.r, tint.g, tint.b)
      }
    }
    colors.needsUpdate = true
  }
}

export function closeChrollo(reprise = false) {
  const { scene, key, rim } = inset({ background: 0x100c16, key: 0xd9a6a0, rim: 0xbc6c5a })
  if (reprise) {
    key.intensity = 1.61
    rim.intensity = 0.77
  }
  key.position.set(-2.4, 1, 1.4)
  rim.position.set(1.0, 1.47, -0.3)
  darkPanel(scene, { wall: 0x140e18, seam: 0x1e121b })
  const model = filmActor('chrollo-lucilfer', scene, { room: 'opening-area-37564-detail' })
  model.root.rotation.y = -0.34
  model.play(0)
  seatChrolloDetails(model.rig.head)
  const band = model.root.getObjectByName('chrollo-white-headband')
  if (band) band.visible = false
  model.face(0, { eye: 0.53, brow: -0.22, gaze: -0.006, mouthPress: 0.19 })
  for (const id of ['face-eye-left', 'face-eye-right']) {
    const eye = model.root.getObjectByName(id)
    if (eye) eye.scale.y *= 0.74
  }
  const view = closeView(model, {
    side: 0.21,
    center: 0.09,
    height: 0.024,
    lens: 32,
    distance: 0.96,
  })
  const plane = screenPlane(view)
  const finger = placeHand(model, { side: 'right', at: plane([0.71, 0.66, 0.6]), pose: 'book' })
  const pinch = finger.getWorldPosition(new T.Vector3())
  const cover = box([0.49, 0.027, 0.23], [0, 0, 0], 0x4b2b30)
  cover.position.copy(plane([0.59, 1.045, 0.76]))
  cover.rotation.set(0.61, -0.18, 0.21)
  scene.add(cover)
  const hub = plane([0.095, 0.013, 1.32])
  cornerWeb(scene, plane, hub)
  // Keep the crossing in world space behind the head. Both colors share this route and depth.
  const path = [
    plane([0, threadHeight, 1.32]),
    plane([0.03, 0.73, 1.32]),
    plane([0.063, 0.31, 1.32]),
    hub,
    plane([0.275, 0.38, 1.29]),
    plane([0.49, 0.6, 1.22]),
    plane([0.62, 0.58, 1.08]),
    pinch,
  ]
  const pulse = pinkSilk(scene, path)
  receiveLight(model.root)
  const startHand = plane([0.71, 0.66, 0.6])
  const extendHand = plane([0.705, 0.77, 0.26])
  const grip = new T.Vector3()
  const destination = new T.Vector3()
  return stage(scene, { ...view, hand: reprise ? finger : undefined }, (time) => {
    if (!reprise) {
      const resolve = ease(time, 0.53, 1.62)
      model.face(time, {
        eye: 0.49 - 0.13 * resolve,
        brow: -0.25 - 0.1 * resolve,
        gaze: -0.005 - 0.003 * resolve,
        mouthPress: 0.21 + 0.17 * resolve,
      })
      pulse(time)
      return
    }

    const eyeContact = ease(time, 0.12, 0.55)
    const advance = ease(time, 0.62, 1.32)
    const grab = ease(time, 0.8, 1.55)
    const recoil = ease(time, 1.55, 1.83)
    model.root.position.set(0.06 * advance, 0, 0.175 * advance)
    model.root.rotation.y = -0.34 + 0.5 * eyeContact
    model.play(time, 'idle', (rig) => {
      rig.torso.rotation.x += 0.18 * advance
      rig.head.rotation.set(0.067 + 0.09 * advance, -0.045 * advance, -0.041 * advance)
    })
    model.face(time, {
      eye: 0.52 + 0.16 * eyeContact - 0.22 * grab,
      brow: -0.1 + 0.39 * eyeContact,
      gaze: 0.004 * (1 - eyeContact),
      smile: 0.05 + 0.15 * grab,
      mouthPress: 0.22 + 0.26 * grab,
    })
    const reachingHand = reachHand(model, {
      side: 'right',
      at: destination.copy(startHand).lerp(extendHand, grab - 0.08 * recoil),
      pose: 'book',
    })
    if (grab > 0.39) humanHandRig(reachingHand)?.pose('fist', 0.42 + 0.46 * grab)
    finger.getWorldPosition(grip)
    cover.rotation.x = 0.61 - 0.31 * advance
    pulse(time, grip)
    key.intensity = 1.61 + 0.62 * eyeContact
  })
}
