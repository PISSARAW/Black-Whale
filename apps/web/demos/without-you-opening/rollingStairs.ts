import * as THREE from 'three'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { ease, face, performer, type Performer } from './cast'
import { earpieces } from './concertIntro'
import { concertRunSet } from './concertRunSet'
import { arc, walk } from './passage'
import { rollingStairGeometry } from './rollingStairGeometry'
import score from './rollingStairsScore.json'
import { touch } from './wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const mix = THREE.MathUtils.lerp
const axis = v(0, 1, 0)
const from = new THREE.CatmullRomCurve3([
  v(4.59, 1.48, -8.98),
  v(5.13, 1.81, -10.18),
  v(5.79, 2.57, -11.06),
  v(6.55, 3.42, -11.6),
  v(6.68, 4.04, -11.76),
  v(6.13, 3.49, -11.52),
  v(5.23, 3.33, -11.36),
])
const aim = new THREE.CatmullRomCurve3([
  v(3.58, 1.06, -6.65),
  v(3.54, 1.02, -7.94),
  v(3.51, 1.04, -9.16),
  v(3.65, 1.5, -9.83),
  v(3.83, 2.01, -10.57),
  v(3.93, 2.91, -11.36),
  v(3.96, 3.45, -11.61),
])

type Landing = { at: number; y: number; z: number }
type Climber = { who: Performer; marks: Landing[]; hips: THREE.CatmullRomCurve3 }

function shapeLightOnActor(root: THREE.Object3D) {
  const shaded = new Map<THREE.Material, THREE.Material>()
  root.traverse((mesh) => {
    if (!(mesh instanceof THREE.Mesh) || !(mesh.material instanceof THREE.MeshBasicMaterial)) return
    const source = mesh.material
    if (
      source.side !== THREE.FrontSide ||
      !source.vertexColors ||
      !mesh.geometry.hasAttribute('normal')
    )
      return
    const lit =
      shaded.get(source) ??
      new THREE.MeshStandardMaterial({
        color: source.color,
        vertexColors: true,
        roughness: 0.92,
        emissive: source.color,
        emissiveIntensity: 0.13,
      })
    shaded.set(source, lit)
    mesh.material = lit
    mesh.castShadow = true
  })
}

function climber(route: ReturnType<typeof concertRunSet>): Climber {
  const who = performer({
    id: 'prince-fugetsu',
    position: [3.72, 0, -6.44],
    royalCostume: 'twins-banquet',
  })
  const marks = score.contacts.map(({ at, step, z }) => ({
    at,
    y: step ? route.treads[step - 1].height : 0,
    z,
  }))
  const hips = new THREE.CatmullRomCurve3(
    marks.map(({ z, y }, i) => {
      const next = marks[i + 1] ?? marks[i]
      const x = 3.65 + 0.32 * ease(5.76, 8.5, marks[i].at)
      return v(x, mix(y, next.y, 0.16) - 0.047, mix(z, next.z, 0.17))
    }),
  )
  shapeLightOnActor(who.root)
  earpieces(who).forEach((piece) => (piece.visible = true))
  route.scene.add(who.root)
  return { who, marks, hips }
}

function nextMark(t: number, marks: Landing[]) {
  const next = marks.findIndex(({ at }) => at > t)
  return next < 0 ? marks.length - 1 : Math.max(1, next)
}

function shoeTarget(t: number, side: number, marks: Landing[]) {
  const next = marks.findIndex(({ at }, i) => i % 2 === side && at > t)
  const alternate = marks.filter((_, i) => i % 2 === side)
  const end = next < 0 ? alternate.at(-1)! : marks[next]
  const start = next < 0 ? end : marks[Math.max(0, next - 2)]
  const push = marks[Math.max(0, next - 1)].at - 0.07
  const lift = next < 0 ? 1 : ease(push, end.at, t)
  const swing = 0.175 * Math.sin(Math.PI * lift)
  const x = 3.65 + (side ? -0.123 : 0.123) + 0.32 * ease(5.76, 8.5, mix(start.at, end.at, lift))
  return v(x, mix(start.y, end.y, lift) + 0.065 + swing, mix(start.z, end.z, lift))
}

function plantFeet(t: number, { who, marks }: Climber) {
  const { feet, knees } = humanJointSlots(who.rig)
  feet.forEach((foot, i) => {
    const target = shoeTarget(t, i, marks)
    const knee = knees[i]
    const leg = who.rig.legs[i]
    const pole = leg.getWorldPosition(v()).add(v(i ? -0.042 : 0.042, -0.2, -0.65))
    reachHumanLimb({ root: leg, hinge: knee, end: foot }, target, { weight: 1, pole })
    const flat = new THREE.Quaternion().setFromAxisAngle(axis, Math.PI + (i ? 0.045 : -0.045))
    foot.quaternion.copy(knee.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(flat))
  })
}

function holdRail(t: number, who: Performer) {
  touch(who, 0, {
    point: v(4.52, 2.66, -11.65),
    amount: 0.95 * ease(8.1, score.hand, t),
    fingers: v(0.23, -0.41, -0.88),
    palm: v(0.51, -0.83, 0),
    pole: v(4.1, 2.43, -11.28),
    pose: 'book',
  })
}

function climb(t: number, actor: Climber) {
  const { who, marks, hips } = actor
  const next = nextMark(t, marks)
  const fraction = THREE.MathUtils.clamp(
    (t - marks[next - 1].at) / (marks[next].at - marks[next - 1].at),
    0,
    1,
  )
  who.update(t + 4.35)
  who.root.position.copy(hips.getPoint((next - 1 + fraction) / (marks.length - 1)))
  who.root.rotation.set(0, Math.PI, 0)
  const stopped = ease(7.68, 8.66, t)
  walk(who, (next + fraction) * 0.48, 0.78 * (1 - stopped))
  const shock = arc(t, [4.45, 4.72, 4.99, 5.54])
  const listening = ease(9.0, 10.4, t)
  who.rig.figure.rotation.x += 0.12 * (1 - stopped) + 0.035 * shock
  who.rig.torso.rotation.y -= 0.21 * listening + 0.11 * shock
  who.head.rotation.y -= 1.03 * listening + 0.25 * shock
  who.head.rotation.x += 0.17 * listening + 0.095 * shock
  face(who, {
    t: t + 42.14,
    look: 0.57 * listening,
    mouth: [0.055 + 0.043 * Math.sin(3.6 * t), 0.83],
    details: { brow: 0.23 + 0.33 * shock, mouthPress: 0.27 * stopped },
  })
  plantFeet(t, actor)
  holdRail(t, who)
}

function cameraAt(t: number, camera: THREE.PerspectiveCamera) {
  const passage = THREE.MathUtils.clamp(t / score.duration, 0, 1)
  const framing = arc(t, [2.0, 4.5, 8.3, 10.4])
  camera.position.copy(from.getPoint(passage))
  camera.up.set(0.076 * framing, 1, 0)
  camera.lookAt(aim.getPoint(passage))
  camera.fov = mix(46, 57, framing) - 9 * ease(9.14, 12.5, t)
  camera.updateProjectionMatrix()
}

export function rollingStairs(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const route = concertRunSet(true)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  const unfold = rollingStairGeometry(route.scene, route.treads)
  const actor = climber(route)
  const rim = new THREE.PointLight(0x9bbcff, 16, 7, 1.78)
  rim.position.set(2.82, 3.35, -8.39)
  const bounce = new THREE.PointLight(0xf2a265, 0, 3.6, 1.85)
  const key = new THREE.SpotLight(0xf9dbc4, 38, 12.3, 0.75, 0.69, 1.49)
  key.position.set(5.7, 4.19, -10.87)
  key.target.position.set(3.57, 0.44, -8.76)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.bias = -0.0005
  key.shadow.normalBias = 0.025
  route.scene.add(rim, bounce, key, key.target)
  return (t: number) => {
    route.openPassage(20)
    unfold(t)
    climb(t, actor)
    cameraAt(t, camera)
    bounce.position.set(
      4.52,
      Math.max(0.37, actor.who.root.position.y + 0.11),
      actor.who.root.position.z + 0.86,
    )
    bounce.intensity =
      3.2 *
      score.hinges.reduce((energy, hinge) => {
        const at = score.contacts[hinge.contact].at
        return energy + arc(t, [at, at + 0.17, at + 0.42, at + hinge.lock])
      }, 0)
    renderer.render(route.scene, camera)
  }
}
