import * as THREE from 'three'
import { humanJointSlots } from '../../../src/lib/tour/humanAnimation'
import { reachHumanLimb } from '../../../src/lib/tour/humanLimbReach'
import { ease, face } from '../cast'
import { frame, v } from '../escapeCamera'
import { kachoStage, playKacho } from '../kachoArrival'
import { arc } from '../passage'
import { skinExposure } from '../twoHorizonsLight'
import { wormEntrance, wormTunnel } from '../wormSet'
import { touch } from '../wormMotion'
import { fugetsuNight } from './secondWaveWormSet'

export const duration = 11
const portal = v(-8.80, .551, 8.49)
const heading = new THREE.Quaternion().setFromAxisAngle(v(0, 1, 0), Math.PI)

function cutRoom(scene: THREE.Scene) {
  const plane = new THREE.Plane(v(0, 0, -1), portal.z + .016)
  const clipped = new Map<THREE.Material, THREE.Material>()
  const trim = (material: THREE.Material) => {
    if (!clipped.has(material)) {
      const copy = material.clone()
      copy.clippingPlanes = [plane]
      clipped.set(material, copy)
    }
    return clipped.get(material)!
  }
  scene.traverse((part) => {
    if (!(part instanceof THREE.Mesh || part instanceof THREE.LineSegments)) return
    part.material = Array.isArray(part.material) ? part.material.map(trim) : trim(part.material)
  })
}

function backdrop(scene: THREE.Scene) {
  const casing = wormEntrance(1)
  casing.position.copy(portal)
  casing.rotation.y = Math.PI
  casing.getObjectByName('magical-worm-destination')!.visible = false
  const leaf = casing.getObjectByName('magical-worm-door-leaf')!
  const channel = wormTunnel(false, false)
  channel.position.copy(portal).z -= .029
  channel.scale.set(1.86, 1.015, 1.04)
  channel.rotation.y = Math.PI
  channel.children[2]!.position.y = -.496
  const edge = new THREE.PointLight(0xa69ed0, 4.3, 5, 1.54)
  edge.position.copy(portal).add(v(.19, .28, 1.08))
  const lining = new THREE.Mesh(new THREE.PlaneGeometry(.76, 1.06),
    new THREE.MeshBasicMaterial({ color: 0x42313d, side: THREE.DoubleSide }))
  lining.position.copy(portal).z -= .068
  const sill = new THREE.Mesh(new THREE.BoxGeometry(.72, .035, .31),
    new THREE.MeshLambertMaterial({ color: 0x82715d }))
  sill.position.set(portal.x, .028, portal.z - .01)
  scene.add(casing, channel, edge, lining, sill)
  return { leaf, edge, lining }
}

function shapeToes(who: ReturnType<typeof fugetsuNight>) {
  const skin = new THREE.MeshBasicMaterial({ color: 0xe8d3bc })
  const shape = new THREE.SphereGeometry(1, 14, 9)
  return humanJointSlots(who.rig).feet.map((foot, side) => {
    foot.children.at(-1)!.visible = false
    const heel = new THREE.Mesh(shape, skin)
    heel.scale.set(.051, .033, .076)
    heel.position.z = .011
    const ball = new THREE.Mesh(shape, skin)
    ball.scale.set(.060, .030, .053)
    ball.position.set(0, -.009, .067)
    foot.add(heel, ball)
    return Array.from({ length: 5 }, (_, i) => {
      const toe = new THREE.Mesh(shape, skin)
      toe.scale.set(.014 - .0008 * i, .020 - .0019 * i, .034 - .003 * i)
      toe.position.set((side ? 1 : -1) * (.044 - i * .021), -.012, .089 + .0045 * (5 - i))
      foot.add(toe)
      return toe
    })
  })
}

function testsFloor(t: number, who: ReturnType<typeof fugetsuNight>) {
  const advances = ease(2.67, 6.67, t)
  const hesitates = arc(t, [1.56, 2.25, 2.45, 2.79])
  const tests = ease(1.72, 2.79, t)
  const rises = ease(5.32, 8.25, t)
  who.update(31.02 + t)
  who.root.position.set(portal.x - .24 + .17 * advances, .069, portal.z + .71 - 1.45 * advances)
  who.root.rotation.y = Math.PI + .47 * rises
  who.rig.figure.position.y -= .13 * advances - .11 * rises
  who.rig.figure.rotation.x += .83 - .72 * rises
  who.head.rotation.x -= .68 * (1 - rises)
  who.head.rotation.y += .37 * rises
  const ankle = v(portal.x + .087 - .024 * advances, .103 + .059 * hesitates,
    portal.z + .41 - .40 * tests - .77 * ease(3.8, 6.14, t))
  setAnkle(who, ankle, 1 - ease(6.03, 7.69, t))
  touch(who, 0, { point: who.root.position.clone().add(v(-.28, .07, -.26)),
    amount: (1 - rises) * .91, fingers: v(.15, -.10, -.98), palm: v(.02, -.97, -.12),
    pole: who.root.position.clone().add(v(-.42, .21, .08)), pose: 'book' })
  face(who, { t: 12.7 + t, look: -.38 * rises, details: {
    brow: .28 + .21 * hesitates, gazeY: -.019 * (1 - rises), mouthPress: .15,
  } })
  return ankle
}

function setAnkle(who: ReturnType<typeof fugetsuNight>, ankle: THREE.Vector3, weight: number) {
  const { feet, knees } = humanJointSlots(who.rig)
  const foot = feet[0]!
  const knee = knees[0]!
  reachHumanLimb({ root: who.rig.legs[0]!, hinge: knee, end: foot }, ankle, {
    weight, pole: who.root.position.clone().add(v(.23, .17, -.39)),
  })
  const takesWeight = knee.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(heading)
  foot.quaternion.slerp(takesWeight, weight)
}

function cross(t: number, camera: THREE.PerspectiveCamera, marks: { ankle: THREE.Vector3; eyes: THREE.Vector3 }) {
  const slip = ease(2.91, 3.93, t)
  const enters = ease(3.77, 6.29, t)
  const finds = ease(4.72, 9.23, t)
  const approaches = ease(.64, 2.63, t)
  const x = portal.x + .54 - .43 * slip + .24 * enters + .18 * finds
  const z = portal.z + .72 - .27 * approaches - .49 * slip - .76 * enters - .31 * finds
  const y = .225 + .10 * slip + .58 * enters + .23 * finds
  const foot = marks.ankle.add(v(.008, -.019, -.118))
  const look = foot.lerp(v(portal.x - .15, .62, portal.z - .85), enters).lerp(marks.eyes, finds)
  frame(camera, { at: v(x, y, z), look, fov: 39 + 13 * slip - 4 * finds })
}

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const { scene, kacho, fugetsu, cover, book } = kachoStage(renderer)
  fugetsu.root.visible = false
  cutRoom(scene)
  renderer.localClippingEnabled = true
  const doorway = backdrop(scene)
  const step = fugetsuNight()
  const toes = shapeToes(step)
  const tone = skinExposure(step.root, false)
  scene.add(step.root)
  return (t: number) => {
    playKacho(12.5 + t * .48, kacho, book)
    cover.smooth(10.7 + t * .58)
    doorway.leaf.rotation.y = 1.07 + .48 * ease(2.88, 4.42, t)
    doorway.edge.intensity = 4.25 - 1.71 * ease(3.6, 5.05, t)
    doorway.lining.visible = t < 3.91
    const ankle = testsFloor(t, step)
    const feeling = arc(t, [1.93, 2.51, 2.72, 2.94])
    toes[0]!.forEach((toe, i) => { toe.rotation.x = feeling * (.72 - .09 * i) })
    tone(doorway.edge.position, .83)
    const eyes = kacho.head.getWorldPosition(v()).add(v(0, -.064, .013))
    cross(t, camera, { ankle, eyes })
    renderer.render(scene, camera)
  }
}
