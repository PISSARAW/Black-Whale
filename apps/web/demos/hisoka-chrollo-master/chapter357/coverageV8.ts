import * as T from 'three'
import { block, flat } from '../../../src/lib/scenery/arena/set'
import type { Cast357 } from './cast'
import { HISOKA_LEFT, HISOKA_RIGHT } from './hisokaBlocking'
import { crow } from './v6Effects'
import type { Shot357 } from './types'

const blend = T.MathUtils.smoothstep
const v = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
type Frame = { actors: Cast357[]; camera: T.PerspectiveCamera; target: T.Vector3; t: number }
type Props = {
  root: T.Group
  move?: (frame: Frame) => void
  film?: T.Texture
  transfer?: (t: number) => number
}

function screen(map: T.Texture, size: [number, number]) {
  return new T.Mesh(
    new T.PlaneGeometry(...size),
    new T.MeshBasicMaterial({ map, side: T.DoubleSide, toneMapped: false }),
  )
}

function breakingNews(root: T.Group, film: T.Texture): Props {
  const equipment = new T.Group()
  equipment.position.set(-2.1, 1.49, 2.65)
  const monitor = screen(film, [0.37, 0.208])
  monitor.position.set(0.085, 0, 0.172)
  equipment.add(
    block([0.47, 0.31, 0.36], [-0.045, 0, -0.045], 0x202431),
    block([0.15, 0.15, 0.22], [-0.09, 0, -0.27], 0x151828),
    block([0.43, 0.255, 0.035], [0.085, 0, 0.143], 0x090d17),
    monitor,
  )
  const stand = new T.Group()
  for (const [x, z] of [
    [-0.36, 0.2],
    [0.4, 0.22],
    [0.06, -0.41],
  ]) {
    const base = v(x, -1.47, z),
      top = v(-0.02, -0.16, 0)
    const leg = new T.Mesh(
      new T.CylinderGeometry(0.019, 0.028, base.distanceTo(top), 7),
      flat(0x323542),
    )
    leg.position.copy(base).lerp(top, 0.5)
    leg.quaternion.setFromUnitVectors(v(0, 1, 0), top.clone().sub(base).normalize())
    stand.add(leg)
  }
  equipment.add(stand)
  const caller = new T.Group()
  caller.position.set(-0.35, -0.11, 0.26)
  caller.add(
    block([0.22, 0.065, 0.09], [0, 0, 0], 0x545469),
    block([0.093, 0.04, 0.048], [0.146, 0.018, 0.006], 0xb69378),
  )
  equipment.add(caller)
  root.add(equipment)
  return {
    root,
    film,
    transfer: (t) => blend(t, 0.88, 0.998),
    move({ t }) {
      caller.rotation.z = 0.62 * blend(t, 0.15, 0.45) * (1 - blend(t, 0.72, 0.95))
    },
  }
}

function stairwell(root: T.Group) {
  const kit = new T.Group()
  const stepCount = 13
  for (let i = 0; i < stepCount; i++) {
    const y = 3.12 - i * 0.236,
      z = -1.05 + i * 0.285
    kit.add(
      block([0.94, 0.17, 0.31], [-3.13, y, z], 0x777481),
      block([0.95, 0.024, 0.044], [-3.13, y + 0.09, z + 0.12], 0xa6a0a6),
    )
    if (i % 2 === 0) kit.add(block([0.039, 0.8, 0.039], [-2.63, y + 0.45, z], 0x434756))
  }
  const rail = block([0.053, 0.052, 4.78], [-2.63, 2.47, 0.66], 0x5c5767)
  rail.rotation.x = 0.692
  kit.add(rail)
  root.add(kit)
}

function point(node: T.Object3D) {
  return node.getWorldPosition(v(0, 0, 0))
}

function eyesToHand({ actors, camera, target, t }: Frame) {
  const { rig, joints } = actors[0].built
  const head = rig.head
  const eye = point(head.getObjectByName('face-eye-right') ?? head)
  const neck = head.localToWorld(v(0, -0.14, 0.11))
  const hand = joints.hands[HISOKA_RIGHT].localToWorld(v(0, -0.055, 0))
  const sternum = rig.torso.localToWorld(v(0, 0.27, 0.12))
  target
    .copy(eye)
    .lerp(neck, blend(t, 0.14, 0.53))
    .lerp(hand, blend(t, 0.42, 0.8))
    .lerp(sternum, blend(t, 0.78, 1))
  const above = head.localToWorld(v(-0.035, -0.026, 0.5))
  camera.position.lerp(above, 1 - blend(t, 0.18, 0.72))
}

function needleFrame(root: T.Group, { camera, target, t }: Frame) {
  const eye = root.parent?.getObjectByName('machi-needle-eye')
  if (!eye) return
  const tip = eye.parent!.localToWorld(v(0, 0.091, 0))
  const grip = point(eye).lerp(tip, 0.38)
  camera.position.sub(grip).multiplyScalar(1.23).add(grip)
  camera.position.y += 0.075
  target.copy(grip).lerp(v(0.073, 1.26, -0.77), 0.64 * blend(t, 0.43, 0.98))
}

function transferWeight({ actors, camera, target, t }: Frame) {
  const { joints, rig } = actors.find((actor) => actor.cue.role === 'hisoka')!.built
  const foot = point(joints.feet[HISOKA_LEFT])
  const hips = point(rig.pelvis)
  const head = point(rig.head)
  const reveal = blend(t, 0.08, 0.52)
  const stand = blend(t, 0.65, 1)
  // Follow the support leg, then rise with the pelvis as the palm releases the cot.
  target
    .copy(foot)
    .lerp(hips, 0.49 + 0.4 * reveal)
    .lerp(head, 0.17 * stand)
  camera.position.x -= 0.62 + 0.18 * reveal
  camera.position.z += 1.03 + 0.54 * reveal
  camera.position.y += 0.63 * (1 - reveal)
  camera.fov = 46 + 10 * reveal - 6 * stand
  camera.updateProjectionMatrix()
}

function alongFace({ actors, target }: Frame) {
  const { head } = actors[0].built.rig
  target.copy(head.localToWorld(v(0.03, -0.097, 0.1)))
}

function throughPuppets({ actors, target, t }: Frame) {
  const hand = actors[0].built.joints.hands[HISOKA_RIGHT]
  target.lerp(point(hand), blend(t, 0.71, 0.99) * 0.81)
}

function phoneReturn({ actors, camera, target, t }: Frame) {
  const { head } = actors[0].built.rig
  const face = head.localToWorld(v(0, -0.055, 0.1))
  const shift = blend(t, 0.47, 1)
  camera.position.copy(face).add(v(1.05 - 0.13 * shift, 0.07, 1.4 + 0.23 * shift))
  target.copy(face).lerp(v(2.36, 1.62, -2.02), 0.08 + 0.28 * shift)
}

function lightFromDoor(root: T.Group) {
  const points = [
    0.63, 0.011, -2.81, 1.39, 0.011, -2.81, -0.64, 0.011, 0.79, 0.63, 0.011, -2.81, -0.64, 0.011,
    0.79, -1.85, 0.011, 0.62,
  ]
  const geo = new T.BufferGeometry().setAttribute(
    'position',
    new T.Float32BufferAttribute(points, 3),
  )
  const material = new T.MeshBasicMaterial({
    color: 0xe6ca96,
    side: T.DoubleSide,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  })
  root.add(new T.Mesh(geo, material))
  return ({ actors, target, t }: Frame) => {
    const phone = actors.find((a) => a.cue.role === 'shalnark')?.receiver
    const buzz = blend(t, 0.41, 0.62) * (1 - blend(t, 0.68, 0.88))
    if (phone) target.lerp(point(phone), 0.55 * buzz)
    material.opacity = 0.18 + 0.1 * buzz
  }
}

function phoneHandoff(root: T.Group): Props {
  const mullion = block([0.11, 1.3, 0.03], [0, 0, 0], 0x434252)
  root.add(mullion)
  return {
    root,
    move({ actors, camera, target, t }) {
      const phone = actors.find((a) => a.cue.role === 'shalnark')?.receiver
      if (phone) target.lerp(point(phone), 1 - blend(t, 0.16, 0.63))
      mullion.visible = t < 0.25
      mullion.position
        .copy(camera.position)
        .addScaledVector(camera.getWorldDirection(v(0, 0, 0)), 0.22)
        .addScaledVector(
          v(1, 0, 0).applyQuaternion(camera.quaternion),
          -0.19 + 0.38 * blend(t, 0.01, 0.25),
        )
      mullion.quaternion.copy(camera.quaternion)
    },
  }
}

function flightFollow({ camera, target, t }: Frame, scene: T.Object3D) {
  const head = scene.getObjectByName('kortopi-flight')
  if (!head) return
  target.lerp(v(-0.91, 0.039, 0.25), 0.88 * (1 - blend(t, 0.035, 0.28)))
  target.lerp(point(head), blend(t, 0.15, 0.55) * 0.93)
  camera.position.y += 0.14 * blend(t, 0.33, 1)
}

function featherCut(root: T.Group): Props {
  const birds = Array.from({ length: 3 }, () => crow())
  root.add(...birds.map((bird) => bird.body))
  const feathers = new T.Shape()
  feathers.moveTo(-1.72, -0.63)
  feathers.lineTo(-1.05, 0.41)
  feathers.lineTo(-0.39, 0.65)
  feathers.lineTo(0.4, 0.81)
  feathers.lineTo(1.33, 0.68)
  feathers.lineTo(1.68, 0.37)
  feathers.lineTo(1.27, 0.39)
  feathers.lineTo(1.56, 0.05)
  feathers.lineTo(1.03, 0.12)
  feathers.lineTo(1.39, -0.23)
  feathers.lineTo(0.89, -0.14)
  feathers.lineTo(1.19, -0.49)
  feathers.lineTo(0.65, -0.42)
  feathers.lineTo(0.83, -0.74)
  feathers.lineTo(-0.4, -0.85)
  feathers.closePath()
  const edge = new T.Mesh(
    new T.ShapeGeometry(feathers),
    new T.MeshBasicMaterial({
      color: 0x10111a,
      side: T.DoubleSide,
      depthTest: false,
      depthWrite: false,
    }),
  )
  edge.renderOrder = 50
  root.add(edge)
  const highlights = [-0.205, 0.205].map((x) => {
    const mesh = new T.Mesh(
      new T.CircleGeometry(0.079, 16),
      new T.MeshBasicMaterial({
        color: 0xc2b0ad,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    )
    mesh.position.x = x
    return mesh
  })
  const pair = new T.Group()
  pair.add(...highlights)
  root.add(pair)
  return {
    root,
    move({ camera, t }) {
      birds.forEach(({ body, wings }, index) => {
        const p = blend(t, 0.03 + index * 0.09, 0.86)
        const high = index === 0 ? 0.25 : 1.64 + 0.18 * index
        body.position.set(
          -1.53 + index * 0.57 + (1.25 + index * 0.17) * p,
          high + (1.31 + index * 0.18) * p,
          -0.53 - index * 0.4 - 1.4 * p,
        )
        body.rotation.y = 1.6 - p * 0.65
        wings.forEach((wing, i) => {
          wing.rotation.z = (i === 0 ? 1 : -1) * 0.86 * Math.sin(t * 46 + index * 0.8)
        })
      })
      const forward = camera.getWorldDirection(v(0, 0, 0)),
        side = v(1, 0, 0).applyQuaternion(camera.quaternion)
      const q = blend(t, 0.48, 0.84)
      edge.visible = t > 0.48 && t < 0.84
      edge.position
        .copy(camera.position)
        .addScaledVector(forward, 0.37)
        .addScaledVector(side, -2.0 + 4.0 * q)
      edge.quaternion.copy(camera.quaternion)
      edge.rotateZ(0.62)
      pair.position
        .copy(camera.position)
        .addScaledVector(forward, 3.8)
        .add(v(0, 0.1, 0))
      pair.quaternion.copy(camera.quaternion)
      highlights.forEach((mesh) => {
        mesh.material.opacity = 0.8 * blend(t, 0.83, 0.96)
      })
    },
  }
}

export async function makeCoverage(
  shot: Shot357,
  archives: Map<string, T.Texture>,
): Promise<Props | undefined> {
  const kind = shot.coverage?.kind
  if (!kind) return
  const root = new T.Group()
  switch (kind) {
    case 'windshield': {
      const reflection = archives.get('351')!.clone()
      reflection.repeat.set(-0.42, 0.59)
      reflection.offset.set(0.73, 0.4)
      return {
        root,
        move: ({ target, t }) => {
          const glass = root.parent?.getObjectByName('ambulance-windshield') as
            T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial> | undefined
          if (!glass) return
          if (glass.material.map !== reflection) {
            glass.material.map = reflection
            glass.material.needsUpdate = true
          }
          const flash = Math.exp(-Math.pow((t - 0.73) / 0.063, 2))
          glass.material.opacity = 0.84 + 0.16 * blend(t, 0.22, 0.52)
          glass.material.color.setRGB(0.85 + 0.52 * flash, 0.97 + 0.54 * flash, 1.13 + 0.44 * flash)
          target.copy(v(1.57, 1.52, -2.38)).lerp(v(-1.89, 1.42, -2.28), blend(t, 0.79, 1))
        },
      }
    }
    case 'newsMonitor':
      return breakingNews(root, archives.get('356')!)
    case 'stairwell':
      stairwell(root)
      return { root }
    case 'needle':
      return { root, move: (frame) => needleFrame(root, frame) }
    case 'eyeToChest':
      return { root, move: eyesToHand }
    case 'weightTransfer':
      return { root, move: transferWeight }
    case 'textureOrbit':
      return { root, move: alongFace }
    case 'puppetGap':
      return { root, move: throughPuppets }
    case 'shipLayers': {
      const { makeShipLayers } = await import('./shipBriefing')
      return { root, move: await makeShipLayers(root) }
    }
    case 'phoneMatch':
      return phoneHandoff(root)
    case 'callReturn':
      return { root, move: phoneReturn }
    case 'pavilionBeam':
      return { root, move: lightFromDoor(root) }
    case 'headFlight':
      return { root, move: (frame) => flightFollow(frame, root.parent!) }
    case 'ravenWipe':
      return featherCut(root)
    default:
      return { root }
  }
}
