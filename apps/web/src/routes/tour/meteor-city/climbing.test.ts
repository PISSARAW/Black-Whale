import { expect, it } from 'vitest'
import { BoxGeometry, Group, Mesh } from 'three'
import { createTerrain } from './terrain'
import { createPedestrian } from './pedestrian'
import { findGrip } from './climbing'

function obstacle(height: number, roof = false) {
  const scene = new Group()
  const floor = new Mesh(new BoxGeometry(10, 0.1, 10))
  floor.position.y = -0.05
  const wall = new Mesh(new BoxGeometry(1, height, 3))
  wall.position.set(0.8, height / 2, 0)
  scene.add(floor, wall)
  if (roof) {
    const ceiling = new Mesh(new BoxGeometry(5, 0.04, 5))
    ceiling.position.y = 2.1
    scene.add(ceiling)
  }
  return createTerrain(scene)
}

it('only grabs a reachable ledge with space above it', () => {
  const start = { x: 0, z: 0, height: 0 }
  const forward = { x: 1, z: 0 }
  expect(findGrip(obstacle(1.6), start, forward)?.end.height).toBeCloseTo(1.6)
  expect(findGrip(obstacle(4), start, forward)).toBeNull()
  expect(findGrip(obstacle(1.6, true), start, forward)).toBeNull()
})

it('stops rising at a low ceiling even at 10 fps', () => {
  const body = createPedestrian(obstacle(1.6, true))
  const p = { x: 0, y: 1.62, z: 0 }
  body.place(p)
  body.jump(true)
  for (let i = 0; i < 20; i++) {
    body.settle(p, 0.1)
    expect(p.y).toBeLessThan(1.94)
  }
  expect(p.y).toBeCloseTo(1.62)
})
