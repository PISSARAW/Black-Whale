import type * as Three from 'three'
import type { Passenger } from './crowdFlow'

const COATS = [0x9a5444, 0x557886, 0xc19664, 0x4c6056, 0x735871, 0x707785, 0x956c49, 0x394263]
const SKINS = [0xbd7953, 0xe3b48e, 0x965e43, 0xf2c9a1, 0x704132]
const HAIR = [0x201c1a, 0x543629, 0x2d2428, 0x9c8060, 0x434044]
const INK = 0x201f25
type Part = {
  at: [number, number, number]
  size: [number, number, number]
  colour: number
  tilt?: number
}
type Batch = Three.InstancedMesh<Three.BufferGeometry, Three.MeshLambertMaterial>

/** Shared geometry, per-instance transforms and colours. All dimensions in metres. */
export class CrowdFigures {
  private readonly body: Batch
  private readonly round: Batch
  private readonly root: Three.Object3D
  private readonly local: Three.Object3D
  private readonly paint: Three.Color
  private readonly material: Three.MeshLambertMaterial

  constructor(THREE: typeof Three, scene: Three.Scene, limit: number) {
    this.root = new THREE.Object3D()
    this.local = new THREE.Object3D()
    this.paint = new THREE.Color()
    this.material = new THREE.MeshLambertMaterial({ emissive: 0x100e0d })
    this.body = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.54, 0.46, 1, 7),
      this.material,
      limit * 12,
    )
    this.round = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.5, 7, 5),
      this.material,
      limit * 14,
    )
    for (const mesh of [this.body, this.round]) {
      mesh.name = 'free-life-passengers'
      mesh.frustumCulled = false
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
      scene.add(mesh)
    }
    this.clear()
  }

  clear() {
    this.body.count = this.round.count = 0
    this.body.visible = this.round.visible = false
  }

  private part(mesh: Batch, part: Part) {
    this.local.position.set(...part.at)
    this.local.scale.set(...part.size)
    this.local.rotation.x = part.tilt ?? 0
    this.local.updateMatrix()
    this.local.matrix.premultiply(this.root.matrix)
    mesh.setMatrixAt(mesh.count, this.local.matrix)
    mesh.setColorAt(mesh.count++, this.paint.setHex(part.colour))
  }

  private head(seed: number, skin: number, rise: number) {
    const hair = HAIR[(seed >>> 8) % HAIR.length]
    this.part(this.body, { at: [0, 1.48 + rise, 0], size: [0.115, 0.14, 0.115], colour: skin })
    this.part(this.round, { at: [0, 1.62 + rise, 0.02], size: [0.215, 0.276, 0.23], colour: skin })
    this.part(this.round, {
      at: [0, 1.708 + rise, -0.008],
      size: [0.248, 0.16, 0.27],
      colour: hair,
    })
    this.part(this.round, {
      at: [0, 1.607 + rise, -0.065],
      size: [0.23, seed % 3 === 0 ? 0.36 : 0.23, 0.15],
      colour: hair,
    })
    for (const x of [-0.043, 0.043])
      this.part(this.round, {
        at: [x, 1.635 + rise, 0.123],
        size: [0.033, 0.016, 0.015],
        colour: INK,
      })
    this.part(this.round, {
      at: [0, 1.569 + rise, 0.125],
      size: [0.046, 0.009, 0.01],
      colour: 0x754639,
    })
  }

  private limbs(
    side: number,
    pose: { swing: number; rise: number; cloth: number; skin: number; pants: number },
  ) {
    const phase = pose.swing + (side === 1 ? Math.PI : 0)
    const hip = -0.38 * Math.sin(phase)
    const knee = hip + 0.58 * Math.max(0, Math.cos(phase))
    const y = 0.89 + pose.rise
    const jointY = y - 0.412 * Math.cos(hip),
      jointZ = -0.412 * Math.sin(hip)
    const x = side * 0.097
    this.part(this.body, {
      at: [x, y - 0.206 * Math.cos(hip), -0.206 * Math.sin(hip)],
      size: [0.17, 0.44, 0.18],
      colour: pose.pants,
      tilt: hip,
    })
    this.part(this.body, {
      at: [x, jointY - 0.2 * Math.cos(knee), jointZ - 0.2 * Math.sin(knee)],
      size: [0.139, 0.425, 0.15],
      colour: pose.pants,
      tilt: knee,
    })
    this.part(this.round, {
      at: [
        x,
        Math.max(0.055, jointY - 0.412 * Math.cos(knee)),
        jointZ - 0.412 * Math.sin(knee) + 0.05,
      ],
      size: [0.157, 0.12, 0.27],
      colour: INK,
    })
    const arm = -hip * 0.82
    const shoulder = 1.374 + pose.rise
    this.part(this.body, {
      at: [side * 0.236, shoulder - 0.271 * Math.cos(arm), -0.271 * Math.sin(arm)],
      size: [0.125, 0.584, 0.15],
      colour: pose.cloth,
      tilt: arm,
    })
    this.part(this.round, {
      at: [side * 0.236, shoulder - 0.6 * Math.cos(arm), -0.6 * Math.sin(arm)],
      size: [0.097, 0.17, 0.11],
      colour: pose.skin,
    })
  }

  draw(person: Passenger, calm: boolean, brace = false) {
    const { at, heading, seed, floor } = person
    const height = 0.89 + (seed % 19) / 100
    const cloth = COATS[(seed >>> 4) % COATS.length],
      skin = SKINS[(seed >>> 12) % SKINS.length]
    const pants = seed % 2 ? 0x303443 : 0x433d39
    const swing = calm ? 0 : person.stride
    const rise = -0.04 * Math.sin(swing) ** 2 - (brace ? 0.1 : 0)
    this.root.position.set(at[0], floor, at[1])
    this.root.rotation.set(brace ? 0.14 : 0, heading, 0)
    this.root.scale.set(0.87 + (seed % 27) / 100, height, height)
    this.root.updateMatrix()
    this.part(this.round, { at: [0, 0.009, 0], size: [0.72, 0.013, 0.48], colour: 0x29272b })
    this.part(this.body, { at: [0, 1.14 + rise, 0], size: [0.43, 0.56, 0.295], colour: cloth })
    this.part(this.round, { at: [0, 1.383 + rise, 0], size: [0.568, 0.18, 0.3], colour: cloth })
    this.part(this.body, {
      at: [0, 1.454 + rise, 0],
      size: [0.23, 0.061, 0.23],
      colour: seed % 2 ? 0xd4c4a4 : INK,
    })
    this.part(this.body, { at: [0, 0.91 + rise, 0], size: [0.42, 0.065, 0.302], colour: pants })
    if (seed % 3 === 0)
      this.part(this.body, {
        at: [0, 1.18 + rise, -0.18],
        size: [0.347, 0.418, 0.228],
        colour: 0x564835,
      })
    this.head(seed, skin, rise)
    const pose = { swing, rise, cloth, skin, pants }
    this.limbs(-1, pose)
    this.limbs(1, pose)
  }

  finish() {
    for (const mesh of [this.body, this.round]) {
      mesh.visible = mesh.count > 0
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    }
  }

  dispose() {
    for (const mesh of [this.body, this.round]) {
      mesh.removeFromParent()
      mesh.geometry.dispose()
      mesh.dispose()
    }
    this.material.dispose()
  }
}
