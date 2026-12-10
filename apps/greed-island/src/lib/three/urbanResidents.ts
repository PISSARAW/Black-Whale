import * as THREE from 'three'
import { aspect, type Point } from '../geography'
import { offset } from '../placeLayout'
import { walkable } from '../terrain'
import { urbanWards, type UrbanWard } from '../urbanPlans'
import { worldPoint } from './terrainSurface'

type Walk = { from: Point; to: Point; length: number }
const personBox = new THREE.BoxGeometry(1, 1, 1)
const headGeometry = new THREE.IcosahedronGeometry(1, 1)
const shoes = new THREE.MeshStandardMaterial({ color: '#403833', roughness: 0.9 })
const skinTones = ['#d3a681', '#b57f57', '#e3b492', '#875b44']

function personPart(color: THREE.Material, size: [number, number, number], y: number) {
  const part = new THREE.Mesh(personBox, color)
  part.scale.set(...size)
  part.position.y = y
  return part
}

function limb(material: THREE.Material, x: number, arm: boolean) {
  const pivot = new THREE.Group()
  const joint = new THREE.Group()
  const length = arm ? 0.225 : 0.293
  const width = arm ? 0.106 : 0.128
  const depth = arm ? 0.11 : 0.146
  pivot.position.set(x, arm ? 1.18 : 0.62, 0)
  joint.position.y = -length
  joint.add(personPart(material, [width, length, depth], -length / 2))
  pivot.add(personPart(material, [width, length, depth], -length / 2), joint)
  return { pivot, joint }
}

function person(color: string, index: number) {
  const root = new THREE.Group()
  const coat = new THREE.MeshStandardMaterial({ color, roughness: 0.92 })
  const head = new THREE.Mesh(
    headGeometry,
    new THREE.MeshStandardMaterial({
      color: skinTones[index % skinTones.length],
      roughness: 0.86,
    }),
  )
  head.position.y = 1.43
  head.scale.set(0.135, 0.165, 0.137)
  const legs = [-0.111, 0.111].map((x) => limb(shoes, x, false))
  const arms = [-0.235, 0.235].map((x) => limb(coat, x, true))
  const body = new THREE.Group()
  body.add(personPart(coat, [0.39, 0.68, 0.235], 0.96), head)
  for (const { pivot } of [...legs, ...arms]) body.add(pivot)
  root.add(body)
  return { root, body, legs, arms }
}

function residentStride(actor: ReturnType<typeof person>, phase: number, jog: number) {
  actor.body.rotation.x = jog * 0.16
  actor.body.position.y = Math.abs(Math.sin(phase)) * (0.03 + jog * 0.09)
  for (const side of [0, 1]) {
    const stride = Math.sin(phase + side * Math.PI)
    actor.legs[side].pivot.rotation.x = stride * (0.37 + jog * 0.31)
    actor.legs[side].joint.rotation.x = Math.max(0, -stride) * (0.34 + jog * 0.7)
    actor.arms[side].pivot.rotation.x = -stride * (0.43 + jog * 0.34)
    actor.arms[side].joint.rotation.x = -0.21 - jog * (0.68 + stride * 0.21)
  }
}

function walks(ward: UrbanWard): Walk[] {
  return [-0.93, 0.93].flatMap((side) =>
    [0, 1].flatMap((axis) =>
      [-1, 1].flatMap((direction) => {
        const length = axis === 0 ? ward.width - 1.9 : ward.depth - 1.9
        const at = (t: number) =>
          axis === 0
            ? offset(ward.point, direction * t, side)
            : offset(ward.point, side, direction * t)
        const steps = Math.ceil(length * 3)
        if (
          !Array.from({ length: steps + 1 }, (_, step) =>
            walkable(at(0.8 + ((length - 0.8) * step) / steps), false),
          ).every(Boolean)
        )
          return []
        return [{ from: at(0.8), to: at(length), length: length - 0.8 }]
      }),
    ),
  )
}

export function makeUrbanResidents(scene: THREE.Scene) {
  const residents = urbanWards.flatMap((ward, wardIndex) =>
    walks(ward)
      .filter((_, index) => index % 2 === wardIndex % 2)
      .slice(0, 2)
      .map((walk, index) => {
        const actor = person(
          ward.plan.roofs[(index + wardIndex) % ward.plan.roofs.length],
          wardIndex + index,
        )
        scene.add(actor.root)
        const yaw = Math.atan2(walk.to.x - walk.from.x, (walk.to.y - walk.from.y) / aspect)
        return { actor, walk, yaw, phase: wardIndex * 1.37 + index * 2.85, jogger: index === 1 }
      }),
  )
  return (time: number, focus: Point) => {
    for (const { actor, walk, yaw, phase, jogger } of residents) {
      const { root } = actor
      root.visible = Math.hypot(walk.from.x - focus.x, (walk.from.y - focus.y) / aspect) < 70
      if (!root.visible) continue
      const clock = time + phase
      const jog = jogger ? (1 + Math.cos(clock * 0.52)) * 0.5 : 0
      const progress = jogger ? 1.45 * clock + 1.11 * Math.sin(clock * 0.52) : 0.86 * clock
      const lap = progress / walk.length
      const t = 1 - Math.abs(1 - (lap % 2))
      const here = {
        x: THREE.MathUtils.lerp(walk.from.x, walk.to.x, t),
        y: THREE.MathUtils.lerp(walk.from.y, walk.to.y, t),
      }
      root.position.copy(worldPoint(here))
      root.rotation.y = yaw + (lap % 2 > 1 ? Math.PI : 0)
      residentStride(actor, 7.4 * progress / 0.86, jog)
    }
  }
}
