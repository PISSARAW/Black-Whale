import * as THREE from 'three'
import type { Structure } from '@black-whale/scene-kit/tour/types'
import { ease } from './cast'
import score from './rollingStairsScore.json'

const graphite = new THREE.MeshStandardMaterial({
  color: 0x34353b,
  metalness: 0.36,
  roughness: 0.55,
})
const side = new THREE.MeshStandardMaterial({ color: 0x525152, metalness: 0.42, roughness: 0.53 })
const bronze = new THREE.MeshStandardMaterial({ color: 0xa18461, metalness: 0.43, roughness: 0.46 })
const rib = new THREE.MeshStandardMaterial({ color: 0x23282e, metalness: 0.46, roughness: 0.52 })

function plate(
  size: [number, number, number],
  at: [number, number, number],
  material: THREE.Material,
) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material)
  mesh.position.set(...at)
  mesh.receiveShadow = true
  return mesh
}

function treadMesh(tread: Structure, lip: THREE.Vector3, reveal: THREE.MeshStandardMaterial) {
  const [width, going] = tread.size
  const treadAt = new THREE.Vector3(tread.at[0] - 109, tread.height, tread.at[1])
  const group = new THREE.Group()
  group.position.copy(treadAt).sub(lip)
  group.add(
    plate([width, 0.095, going - 0.007], [0, -0.048, 0], graphite),
    plate([width, 0.159, 0.023], [0, -0.08, going / 2 - 0.015], side),
    plate([width, 0.014, 0.036], [0, 0.004, going / 2 - 0.025], bronze),
    plate([width - 0.085, 0.013, 0.021], [0, -0.151, going / 2 - 0.018], reveal),
  )
  return group
}

function railSegment(group: THREE.Group, steps: Structure[], lip: THREE.Vector3) {
  const mounts = []
  for (const side of [-1, 1]) {
    const [first, , last] = steps
    const x = side * (first.size[0] / 2 + 0.04)
    const run = first.at[1] - last.at[1]
    const rise = last.height - first.height
    const mount = new THREE.Group()
    mount.position.set(x, first.height - lip.y, first.at[1] - lip.z)
    const cap = plate(
      [0.054, 0.044, Math.hypot(run, rise) + 0.3],
      [0, 0.86 + rise / 2, -run / 2],
      bronze,
    )
    cap.rotation.x = Math.atan2(rise, run)
    mount.add(cap, plate([0.043, 0.87, 0.042], [0, 0.427, 0], side < 0 ? graphite : rib))
    mount.add(plate([0.041, 0.87, 0.041], [0, 0.427 + rise, -run], rib))
    group.add(mount)
    mounts.push(mount)
  }
  return mounts
}

function hingedFlight(steps: Structure[]) {
  const last = steps.at(-1)!
  const lip = new THREE.Vector3(last.at[0] - 109, last.height, last.at[1] - last.size[1] / 2)
  const flight = new THREE.Group()
  flight.position.copy(lip)
  const reveal = new THREE.MeshStandardMaterial({
    color: 0x8b5a35,
    emissive: 0xff8a43,
    emissiveIntensity: 0.05,
  })
  const treads = steps.map((step) => treadMesh(step, lip, reveal))
  flight.add(...treads)
  const mounts = railSegment(flight, steps, lip)
  const pivot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.052, 0.052, last.size[0] + 0.19, 20),
    bronze,
  )
  pivot.rotation.z = Math.PI / 2
  pivot.position.set(0, -0.071, 0)
  const slope = Math.atan2(last.height - steps[0].height, steps[0].at[1] - last.at[1])
  for (const x of [-0.93, 0.93]) {
    const runner = plate([0.1, 0.135, 1.07], [x, -0.37, 0.45], rib)
    runner.rotation.x = slope
    flight.add(runner)
  }
  return { flight, mounts, treads, reveal, pivot, lip, slope }
}

export function rollingStairGeometry(scene: THREE.Scene, steps: Structure[]) {
  const flights = score.hinges.map((cue, i) => {
    const built = hingedFlight(steps.slice(i * 3, i * 3 + 3))
    built.pivot.position.add(built.lip)
    scene.add(built.flight, built.pivot)
    return { ...built, cue, at: score.contacts[cue.contact].at }
  })
  return (t: number) => {
    for (const { at, cue, flight, slope, treads, mounts, reveal } of flights) {
      const swing = ease(at + 0.021, at + cue.travel, t)
      const ring = Math.sin(Math.PI * ease(at, at + cue.lock, t))
      flight.rotation.x = -slope * swing
      treads.forEach((tread) => (tread.rotation.x = slope * swing))
      mounts.forEach((mount, side) => (mount.rotation.z = (side ? -1 : 1) * 1.27 * swing))
      reveal.emissiveIntensity = 0.08 + 2.4 * ring + 0.16 * swing
    }
  }
}
