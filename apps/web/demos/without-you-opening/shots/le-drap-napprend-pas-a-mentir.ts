import * as THREE from 'three'
import { humanJointSlots } from '../../../src/lib/tour/humanAnimation'
import { humanHandRig } from '../../../src/lib/tour/humanHandRig'
import { ease, face, performer } from '../cast'
import { frame, v } from '../escapeCamera'
import { kachoStage, playKacho } from '../kachoArrival'
import { arc, type MouthAt } from '../passage'
import { skinExposure } from '../twoHorizonsLight'
import { touch } from '../wormMotion'
import { curtain } from './secondWaveWormSet'

export const duration = 11
const crease = v(-9.25, .77, 7.06)

function suspendedFold(fabric: THREE.Mesh) {
  const points = (fabric.geometry as THREE.BufferGeometry).getAttribute('position')
  const baseline = Array.from({ length: points.count }, (_, i) => v(points.getX(i), 0, points.getZ(i)))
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
        const reach = Math.exp(-((x + .335) ** 2 / .043 + (z + .50) ** 2 / .097)) * tension
        points.setXYZ(i, x + (tip.x - x) * reach,
          points.getY(i) + (tip.y - .019 - points.getY(i)) * reach,
          z + (tip.z - z) * reach)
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
    const hears = ease(.33, 2.8, t)
    const stills = ease(6.69, 7.04, t)
    const last = ease(7.17, 9.51, t)
    const clench = Math.sin(t * 13.7) * .045 * (1 - stills) + .68 * ease(2.08, 4.64, t)
    const reply = arc(t, [6.92, 7.15, 7.66, 7.91])
    playKacho(23 + t, kacho, book)
    fold.rest()
    cover.smooth(23 + t, .88 * clench)
    kacho.head.rotation.x -= .11 * last
    const speech = speechAt(t + 5)
    face(kacho, { t: 21.7 + t * .71, look: -.52 * hears, mouth: speech('kacho') ?? [.72 * reply, .81],
      details: { brow: .21 + .23 * stills, gazeY: .008 * last - .013 * (1 - last), mouthPress: .33 * stills, tears: .22 } })
    touch(kacho, 1, { point: crease.clone().add(v(0, .018 * clench, -.032 * clench)),
      amount: .99, fingers: v(.84, -.35, -.22), palm: v(.31, -.92, -.16),
      pole: v(-9.62, .96, 6.83), pose: 'book' })
    if (fingers) {
      fingers.thumb.proximal.rotation.x -= .26 * clench
      fingers.fingers[1]!.middle.rotation.x -= .67 * clench
    }
    listener.update(23 + t)
    listener.head.rotation.y -= .2 * hears + .12 * last
    listener.rig.figure.rotation.x += .045 * ease(8.02, 9.49, t)
    face(listener, { t: 27 + t, mouth: speech('melody'), look: -.29,
      details: { brow: .12 + .14 * last, mouthPress: .07 } })
    warm.intensity = 4.1 + 2.2 * hears + 1.4 * stills
    grade(warm.position, .81 + .29 * stills)
    const draw = ease(.45, 6.37, t)
    const eyes = kacho.head.getWorldPosition(v()).add(v(.011, -.045, -.006))
    const origin = v(-8.05 - .65 * draw - .11 * last, 1.37 - .11 * draw + .06 * last, 7.95 - .20 * draw - .06 * last)
    const pinched = fingers?.fingers[1]!.middle.getWorldPosition(v()) ?? crease
    fold.pull(pinched, .78 + .21 * ease(2.43, 4.91, t))
    frame(camera, {
      at: origin, look: v(-8.49, 1.05, 7.24).lerp(pinched, draw).lerp(eyes, last),
      fov: 46 - 17 * draw + 7 * last,
    })
    renderer.render(scene, camera)
  }
}
