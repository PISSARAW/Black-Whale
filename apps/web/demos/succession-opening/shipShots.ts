import * as T from 'three'
import { casinoStage, seated } from '../fighting-tserriednich-hisoka/casino'
import { podCabinStage } from '../without-you-opening/podFarewellSet'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { actor, cameraTrack, interior, pointLight, receiveLight, stage } from './stage'
import type { Point } from '../../src/lib/scenery/princes/shots'
import { handMatch, handView, reachingHand } from './suiteOpening'
import { refectory } from './shipLowerDeck'

export { lowerDeck, refectoryReveal, refectoryWide } from './shipLowerDeck'

const bronze = new T.MeshStandardMaterial({ color: 0x997345, metalness: 0.7, roughness: 0.38 })

export const ease = T.MathUtils.smoothstep

export const diningOrigin: Point = [29.5, 0, 25]

export function chrolloAboard() {
  const set = refectory()
  return stage(
    set.scene,
    {
      camera: [-1.83, 1.54, -1.93],
      target: [-0.58, 1.38, 0.52],
      lens: 31,
      track: cameraTrack(
        [
          [-1.83, 1.54, -1.93],
          [-1.3, 1.51, -2.24],
          [-0.93, 1.47, -2.17],
        ],
        [
          [-0.58, 1.38, 0.52],
          [-0.52, 1.44, 0.62],
          [-0.49, 1.49, 0.61],
        ],
      ),
    },
    set.update,
  )
}

function reachTwin(model: ReturnType<typeof actor>, side: 'left' | 'right', amount: number) {
  const end = model.root.getObjectByName(`hand-${side}`)!
  const root = model.root.getObjectByName(`shoulder-${side}`)!
  const hinge = model.root.getObjectByName(`elbow-${side}`)!
  const sign = side === 'right' ? -1 : 1
  reachHumanLimb({ root, hinge, end }, new T.Vector3(sign * 0.036, 0.96, -1.12), {
    pole: new T.Vector3(sign * 0.43, 0.69, -1.49),
    weight: amount,
  })
  humanHandRig(end)?.pose('book', 0.6 * amount)
}

export function lifeboat() {
  const set = podCabinStage(true)
  set.lights.fill.intensity = 0.42
  set.lights.pendant.color.setHex(0x9caed4)
  set.lights.pendant.intensity = 4.6
  set.lights.dock.intensity = 0.72
  const kacho = actor(set.scene, {
    id: 'prince-kacho',
    position: [-0.44, 0, -1.42],
    heading: 0.54,
    royalCostume: 'twins-banquet',
  })
  const fugetsu = actor(set.scene, {
    id: 'prince-fugetsu',
    position: [0.44, 0, -1.42],
    heading: -0.54,
    royalCostume: 'twins-banquet',
  })
  receiveLight(kacho.root)
  receiveLight(fugetsu.root)
  return stage(
    set.scene,
    {
      camera: [0.12, 1.47, 0.17],
      target: [0, 1.37, -1.78],
      lens: 39,
      track: cameraTrack(
        [
          [0.12, 1.47, 0.17],
          [-0.07, 1.49, -0.03],
          [-0.18, 1.26, -0.33],
        ],
        [
          [0, 1.37, -1.78],
          [0, 1.3, -1.68],
          [-0.06, 1.07, -1.37],
        ],
      ),
    },
    (time) => {
      kacho.update(time)
      fugetsu.update(time)
      const reach = 0.22 + 0.78 * ease(time, 0.56, 2.51)
      reachTwin(kacho, 'right', reach)
      reachTwin(fugetsu, 'left', reach)
      kacho.head.rotation.y += 0.38 * reach
      fugetsu.head.rotation.y -= 0.34 * reach
      const seal = ease(time, 1.12, 3.35)
      set.hatch.pose(0.27 * (1 - seal))
      set.lights.dock.intensity = 0.72 + 1.2 * (1 - seal)
    },
  )
}

export function podHands() {
  const set = podCabinStage(true)
  set.hatch.pose(0.048)
  set.lights.fill.intensity = 0.28
  set.lights.pendant.color.setHex(0x719cb8)
  set.lights.pendant.intensity = 3.8
  const left = actor(set.scene, {
    id: 'prince-kacho',
    position: [-0.57, 0, -1.47],
    heading: 0.32,
    royalCostume: 'twins-banquet',
  })
  const right = actor(set.scene, {
    id: 'prince-fugetsu',
    position: [0.57, 0, -1.47],
    heading: -0.32,
    royalCostume: 'twins-banquet',
  })
  receiveLight(left.root)
  receiveLight(right.root)
  const hands = [reachingHand(), reachingHand(), reachingHand()]
  set.scene.add(...hands.map(({ root }) => root))
  const end = new T.Vector3(...handMatch.at)
  const start = new T.Vector3(-0.44, 0.55, -0.25)
  return stage(set.scene, handView, (t) => {
    const take = ease(t, 0.02, 0.64)
    left.update(t)
    right.update(t)
    reachTwin(left, 'right', 1)
    reachTwin(right, 'left', 1)
    left.head.rotation.x -= take * 0.26
    right.head.rotation.x -= take * 0.26
    hands.forEach((hand, index) => {
      const advance = ease(t, 0.055 * index, 0.68)
      hand.root.position.copy(start).lerp(end, advance)
      hand.root.position.x += [0, 0.54, -0.55][index]
      hand.root.position.z -= index * 0.55
      hand.root.rotation.set(0, 0, handMatch.angle - index * 1.02)
      hand.curl(handMatch.curl + (1 - advance) * 0.22)
    })
  })
}

export function casino() {
  const set = casinoStage()
  for (const hidden of [set.prince, set.image, set.hisoka, ...set.patrol])
    hidden.root.visible = false
  set.ball.visible = false
  seated(set.player, 0)
  const eye = set.player.rig.head.getWorldPosition(new T.Vector3())
  const prop = new T.Mesh(new T.CylinderGeometry(0.061, 0.061, 0.013, 32), bronze)
  prop.position.copy(eye).add(new T.Vector3(0.13, -0.39, 0.38))
  set.scene.add(prop)
  pointLight(set.scene, {
    color: 0xb471d7,
    power: 12,
    at: [eye.x - 0.5, eye.y + 0.3, eye.z + 0.58],
  })
  return stage(
    set.scene,
    {
      camera: [eye.x - 0.58, eye.y + 0.29, eye.z + 0.75],
      target: [eye.x + 0.01, eye.y - 0.075, eye.z + 0.03],
      lens: 39,
      move: [0.09, 0.015, -0.07],
    },
    (t) => {
      seated(set.player, t * 0.69)
      prop.rotation.z = 0.08 * Math.sin(t * 7)
    },
  )
}

export function burials() {
  const scene = interior({
    space: 'tier-1-princes-burial-chamber-rotunda',
    origin: [52, 0, 25.48],
    color: 0xde8c66,
  })
  scene.fog = null
  const ceiling = new T.Plane(new T.Vector3(0, -1, 0), 4.3)
  scene.traverse((part) => {
    if (!(part instanceof T.Mesh)) return
    for (const material of Array.isArray(part.material) ? part.material : [part.material]) {
      material.clippingPlanes = [ceiling]
    }
  })
  const amber = new T.PointLight(0xea9973, 82, 32, 1.3)
  amber.position.set(0, 4.2, 0)
  scene.add(amber)
  return stage(
    scene,
    {
      camera: [0, 30.4, 0],
      target: [0, 0, 0],
      lens: 40,
      up: [0, 0, -1],
      move: [0, -0.48, 0],
    },
    (time) => {
      amber.intensity = 72 - 21 * ease(time, 0.25, 1.09) - 13 * ease(time, 2.71, 3.2)
    },
  )
}
