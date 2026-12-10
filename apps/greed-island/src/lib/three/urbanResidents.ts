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
  const legs = [-0.111, 0.111].map((x) => {
    const pivot = new THREE.Group()
    pivot.position.set(x, 0.62, 0)
    pivot.add(personPart(shoes, [0.128, 0.59, 0.146], -0.3))
    return pivot
  })
  const shoulders = [-0.235, 0.235].map((x) => {
    const pivot = new THREE.Group()
    pivot.position.set(x, 1.18, 0)
    pivot.add(personPart(coat, [0.106, 0.41, 0.11], -0.19))
    return pivot
  })
  root.add(personPart(coat, [0.39, 0.68, 0.235], 0.96), head, ...legs, ...shoulders)
  return { root, legs, shoulders }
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
        return { ...actor, walk, yaw, phase: wardIndex * 1.37 + index * 2.85 }
      }),
  )
  return (time: number, focus: Point) => {
    for (const { root, walk, yaw, phase, legs, shoulders } of residents) {
      root.visible = Math.hypot(walk.from.x - focus.x, (walk.from.y - focus.y) / aspect) < 70
      if (!root.visible) continue
      const lap = (time * 0.86 + phase) / walk.length
      const t = 1 - Math.abs(1 - (lap % 2))
      const here = {
        x: THREE.MathUtils.lerp(walk.from.x, walk.to.x, t),
        y: THREE.MathUtils.lerp(walk.from.y, walk.to.y, t),
      }
      const step = Math.sin(time * 7.4 + phase) * 0.34
      root.position.copy(worldPoint(here))
      root.rotation.y = yaw + (lap % 2 > 1 ? Math.PI : 0)
      legs[0].rotation.x = shoulders[1].rotation.x = step
      legs[1].rotation.x = shoulders[0].rotation.x = -step
    }
  }
}
