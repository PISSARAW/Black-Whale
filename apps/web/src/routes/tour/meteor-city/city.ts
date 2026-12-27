import { addCrossings } from './crossings'
import * as THREE from 'three'
import { LOCATIONS } from '../../../../demos/sarasa/meteor-city/locations'
import { disposeBanquetDetails } from '$lib/tour/banquetDetailBuilder'
import { placements, type Rect, type Area, type Point, exits, eyeHeight } from './walking'

function clip(model: THREE.Group, [left, right, north, south]: Rect) {
  const planes = [
    new THREE.Plane(new THREE.Vector3(1, 0, 0), -left),
    new THREE.Plane(new THREE.Vector3(-1, 0, 0), right),
    new THREE.Plane(new THREE.Vector3(0, 0, 1), -north),
    new THREE.Plane(new THREE.Vector3(0, 0, -1), south),
  ]
  model.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return
    for (const material of Array.isArray(o.material) ? o.material : [o.material]) {
      material.clippingPlanes = planes
      material.clipShadows = true
    }
  })
}

function addDoors(group: THREE.Group, area: Area) {
  const id = area === 'city' ? 'eglise' : area
  for (const exit of exits[id]) {
    if (!exit.arrival) continue
    const frame = new THREE.Group()
    frame.name = 'passage'
    const hinge = new THREE.Group()
    hinge.name = 'hinge'
    hinge.position.x = -0.66
    frame.add(hinge)
    frame.position.set(exit.x, eyeHeight(area, exit.z) - 1.62, exit.z)
    if (area === 'city') frame.rotation.y = (Math.sign(exit.x) * Math.PI) / 2
    const plank = ([x, y]: number[], [width, height]: number[], color: number) => {
      const part = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, 0.12),
        new THREE.MeshStandardMaterial({ color }),
      )
      part.position.set(x, y, 0)
      frame.add(part)
      return part
    }
    plank([0, 1.12], [1.32, 2.24], 0x100e0b).position.z = 0.13
    hinge.add(plank([0.66, 1.12], [1.32, 2.24], 0x4a3220))
    for (const y of [0.24, 1.91]) {
      const rail = plank([0.66, y], [1.25, 0.1], 0x6f4a2d)
      rail.position.z = -0.065
      hinge.add(rail)
    }
    for (const side of [-1, 1]) plank([side * 0.7, 1.15], [0.12, 2.3], 0x886141)
    plank([0, 2.34], [1.54, 0.16], 0x886141)
    const knob = new THREE.Mesh(
      new THREE.SphereGeometry(0.06),
      new THREE.MeshStandardMaterial({ color: 0xe6b653 }),
    )
    knob.position.set(1.12, 1, -0.1)
    hinge.add(knob)
    group.add(frame)
  }
}

async function build(area: Area) {
  const group = new THREE.Group()
  const ids = area === 'city' ? Object.keys(placements) : [area]
  const results = await Promise.allSettled(
    ids.map(async (id) => {
      const model =
        id === 'cimetiere'
          ? (await import('../../../../demos/sarasa/meteor-city/visitCemetery')).visitCemetery()
          : await LOCATIONS.find((p) => p.id === id)!.load()
      group.add(model)
      model.name = id
      const at = placements[id]
      if (!at) return
      model.position.set(at.x, 0, at.z)
      model.rotation.y = (at.turn * Math.PI) / 2
      clip(model, at.bounds)
    }),
  )
  const failure = results.find((result) => result.status === 'rejected')
  if (failure) {
    disposeBanquetDetails(group)
    throw failure.reason
  }
  if (area === 'city') addCrossings(group)
  addDoors(group, area)
  return group
}

export function createCity() {
  const groups = new Map<Area, Promise<THREE.Group>>()
  function load(area: Area) {
    const cached = groups.get(area)
    if (cached) return cached
    const pending = build(area)
    groups.set(area, pending)
    return pending
  }
  function dispose() {
    for (const pending of groups.values()) void pending.then(disposeBanquetDetails, () => {})
    groups.clear()
  }
  return { load, dispose }
}

// Hide distant sectors behind the haze, especially the densely modelled forest.
export function visibility(group: THREE.Group, p: Point) {
  for (const model of group.children) {
    const at = placements[model.name]
    if (!at) continue
    const [left, right, north, south] = at.bounds
    const distance = Math.hypot(
      Math.max(left - p.x, p.x - right, 0),
      Math.max(north - p.z, p.z - south, 0),
    )
    model.visible = distance < 55
  }
}
