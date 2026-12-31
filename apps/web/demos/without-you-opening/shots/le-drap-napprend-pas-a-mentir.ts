import * as THREE from 'three'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { ease, face, performer } from '../cast'
import { frame, v } from '../escapeCamera'
import { kachoStage, playKacho } from '../kachoArrival'
import { arc, type MouthAt } from '../passage'
import { skinExposure } from '../twoHorizonsLight'
import { touch } from '../wormMotion'
import { curtain } from './secondWaveWormSet'

export const duration = 11
const crease = v(-9.25, 0.77, 7.06)

function suspendedFold(fabric: THREE.Mesh) {
  const points = (fabric.geometry as THREE.BufferGeometry).getAttribute('position')
  const baseline = Array.from({ length: points.count }, (_, i) =>
    v(points.getX(i), 0, points.getZ(i)),
  )
  return {
    rest() {
      baseline.forEach(({ x, z }, i) => {
        points.setX(i, x)
        points.setZ(i, z)
      })
    },
    pull(world: THREE.Vector3, tension: number) {
      const tip = fabric.worldToLocal(world.clone())
      baseline.forEach(({ x, z }, i) => {
        const reach = Math.exp(-((x + 0.335) ** 2 / 0.043 + (z + 0.5) ** 2 / 0.097)) * tension
        points.setXYZ(
          i,
          x + (tip.x - x) * reach,
          points.getY(i) + (tip.y - 0.019 - points.getY(i)) * reach,
          z + (tip.z - z) * reach,
        )
      })
      points.needsUpdate = true
      fabric.geometry.computeVertexNormals()
    },
  }
}

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const stage = kachoStage(renderer, true)
  const { scene, kacho, fugetsu, cover, book } = stage
  const listener = performer({ id: 'melody', position: [-7.63, 0, 7.94], heading: -2.12 })
  const cloth = curtain()
  const warm = new THREE.PointLight(0xffcb87, 4.9, 4.2, 1.8)
  warm.position.set(-8.32, 1.61, 6.34)
  const grade = skinExposure(kacho.root, true)
  const fingers = humanHandRig(humanJointSlots(kacho.rig).hands[1]!)
  fingers?.setDetailed(true)
  const fold = suspendedFold(cover.mesh)
  fugetsu.root.visible = false
  book.visible = false
  scene.add(listener.root, cloth, warm)
  return (t: number, speechAt: (time: number) => MouthAt) => {
    const hears = ease(0.33, 2.8, t)
    const stills = ease(6.69, 7.04, t)
    const last = ease(7.17, 9.51, t)
    const clench = Math.sin(t * 13.7) * 0.045 * (1 - stills) + 0.68 * ease(2.08, 4.64, t)
    const reply = arc(t, [6.92, 7.15, 7.66, 7.91])
    playKacho(23 + t, kacho, book)
    fold.rest()
    cover.smooth(23 + t, 0.88 * clench)
    kacho.head.rotation.x -= 0.11 * last
    const speech = speechAt(t + 5)
    face(kacho, {
      t: 21.7 + t * 0.71,
      look: -0.52 * hears,
      mouth: speech('kacho') ?? [0.72 * reply, 0.81],
      details: {
        brow: 0.21 + 0.23 * stills,
        gazeY: 0.008 * last - 0.013 * (1 - last),
        mouthPress: 0.33 * stills,
        tears: 0.22,
      },
    })
    touch(kacho, 1, {
      point: crease.clone().add(v(0, 0.018 * clench, -0.032 * clench)),
      amount: 0.99,
      fingers: v(0.84, -0.35, -0.22),
      palm: v(0.31, -0.92, -0.16),
      pole: v(-9.62, 0.96, 6.83),
      pose: 'book',
    })
    if (fingers) {
      fingers.thumb.proximal.rotation.x -= 0.26 * clench
      fingers.fingers[1]!.middle.rotation.x -= 0.67 * clench
    }
    listener.update(23 + t)
    listener.head.rotation.y -= 0.2 * hears + 0.12 * last
    listener.rig.figure.rotation.x += 0.045 * ease(8.02, 9.49, t)
    face(listener, {
      t: 27 + t,
      mouth: speech('melody'),
      look: -0.29,
      details: { brow: 0.12 + 0.14 * last, mouthPress: 0.07 },
    })
    warm.intensity = 4.1 + 2.2 * hears + 1.4 * stills
    grade(warm.position, 0.81 + 0.29 * stills)
    const draw = ease(0.45, 6.37, t)
    const eyes = kacho.head.getWorldPosition(v()).add(v(0.011, -0.045, -0.006))
    const origin = v(
      -8.05 - 0.65 * draw - 0.11 * last,
      1.37 - 0.11 * draw + 0.06 * last,
      7.95 - 0.2 * draw - 0.06 * last,
    )
    const pinched = fingers?.fingers[1]!.middle.getWorldPosition(v()) ?? crease
    fold.pull(pinched, 0.78 + 0.21 * ease(2.43, 4.91, t))
    frame(camera, {
      at: origin,
      look: v(-8.49, 1.05, 7.24).lerp(pinched, draw).lerp(eyes, last),
      fov: 46 - 17 * draw + 7 * last,
    })
    renderer.render(scene, camera)
  }
}
