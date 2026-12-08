import * as THREE from 'three'
import { ease, face, performer, type Performer } from '../cast'
import { arc } from '../passage'
import { bookHand, frame, hallStage, playHall, stepTo, v, type Hall } from './banquetActingStage'

export const duration = 10

function darken(who: Performer) {
  const copies = new Map<THREE.Material, THREE.Material>()
  who.root.traverse((object) => {
    if (!(object instanceof THREE.Mesh) || Array.isArray(object.material)) return
    const original = object.material as THREE.Material
    let copy = copies.get(original)
    if (!copy) {
      copy = original.clone()
      const material = copy as THREE.MeshBasicMaterial
      material.color?.multiplyScalar(0.23)
      copies.set(original, copy)
    }
    object.material = copy
  })
}

function guests(stage: Hall) {
  return [92, 97].map((id) => {
    const who = performer({ id: 'court-guest-' + id, position: [0, 0, 0], heading: 2.72 })
    darken(who)
    stage.scene.add(who.root)
    return who
  })
}

function keepGap(t: number, camera: THREE.PerspectiveCamera, figures: Performer[]) {
  const closes = arc(t, [5.66, 6.19, 6.5, 7.01])
  const checks = arc(t, [0.64, 1.24, 1.52, 2.64])
  camera.updateMatrixWorld()
  const distances = [-0.45 + 0.082 * checks, 0.45 - 0.45 * closes]
  for (const [i, who] of figures.entries()) {
    const at = camera.localToWorld(v(distances[i]!, 0, -0.66 - 0.072 * i))
    who.root.position.set(at.x, -0.06, at.z)
    who.root.rotation.y = 2.72 + 0.33 * i + 0.29 * checks - 0.34 * closes
    who.update(t + 10.2 + i * 3.3)
    who.rig.figure.rotation.z += (i ? 0.082 : -0.073) * (checks + closes)
    who.rig.figure.rotation.x += 0.07 * (1 - closes)
  }
}

function sisters(t: number, { twins, spot }: Hall) {
  const { kacho, fugetsu } = twins
  for (const [i, who] of [kacho, fugetsu].entries()) {
    const moves = i ? 0.57 : 0
    stepTo(who, t, {
      from: v(7.59 - 0.58 * i, 0, -16.17 - 0.11 * i),
      to: v(10.44 - 0.48 * i, 0, -16.1 + 0.36 * i),
      start: 4.11 + moves,
      end: 9.12 + moves,
      facing: i ? 0.88 : -0.51,
    })
    const glances = arc(t, [1.57 + 0.14 * i, 2.34 + 0.19 * i, 3.43 + 0.22 * i, 4.87 + 0.25 * i])
    who.head.rotation.x += 0.19 * glances
    who.head.rotation.y += (i ? -0.45 : 0.52) * glances
    face(who, {
      t: 16.7 + t + i,
      look: (i ? -0.62 : 0.74) * glances,
      details: {
        brow: 0.23 + 0.2 * glances,
        mouthPress: 0.14 + 0.13 * glances,
      },
    })
  }
  const catchHand = arc(t, [1.66, 2.83, 6.43, 7.48])
  const held = kacho.root.position.clone().lerp(fugetsu.root.position, 0.47)
  held.y = 0.885 + 0.11 * ease(2.55, 3.72, t) + 0.027 * Math.sin(t * 5) * ease(4.22, 4.65, t)
  held.x -= 0.035
  held.z += 0.085
  bookHand(kacho, 0, {
    at: held.clone().add(v(0.023, 0.018, -0.022)),
    amount: catchHand * 0.99,
    yaw: 1.81,
  })
  bookHand(fugetsu, 1, {
    at: held.clone().add(v(-0.034, 0, 0.028)),
    amount: catchHand * 0.99,
    yaw: 1.53,
  })
  spot.target.position.copy(held)
}

function slit(t: number, camera: THREE.PerspectiveCamera) {
  const drift = ease(0.53, 8.95, t)
  const leading = ease(4.72, 8.33, t)
  frame(camera, {
    at: v(6.24 + 0.072 * drift, 1.27 + 0.041 * drift, -14.23 - 0.11 * drift),
    aim: v(7.27 + 1.68 * leading, 0.99, -16.21 - 0.03 * drift),
    fov: 40,
  })
}

export function build(renderer: THREE.WebGLRenderer, source: THREE.PerspectiveCamera) {
  const stage = hallStage()
  const camera = source.clone()
  const figures = guests(stage)
  stage.keeney.root.visible = false
  stage.spot.position.set(8.64, 3.74, -16.31)
  stage.spot.angle = 0.27
  stage.spot.intensity = 29
  return (t: number) => {
    playHall(t, stage)
    sisters(t, stage)
    slit(t, camera)
    keepGap(t, camera, figures)
    renderer.render(stage.scene, camera)
  }
}
