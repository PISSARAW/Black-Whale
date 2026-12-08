import * as THREE from 'three'
import { ease, face, fitShoulders, performer } from '../cast'
import { envelope } from '../justiceFinaleSets'
import { podBoardingStage } from '../podBoarding'
import { wingStage } from '../justiceEnding'
import { arc } from '../passage'
import { poseJusticeInvitations, invitationsStage } from '../justiceInvitations'
import { bedroom } from '../quarters'
import { reunionTunnel } from '../reunionTunnel'
import { DOOR_X, DOOR_Z, wormEntrance } from '../wormSet'
import { touch } from '../wormMotion'
import { type MouthAt } from '../passage'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const mat = (color: number) => new THREE.MeshStandardMaterial({ color, roughness: 0.8 })
function box(size: [number, number, number], color: number, position: THREE.Vector3) {
  const part = new THREE.Mesh(new THREE.BoxGeometry(...size), mat(color))
  part.position.copy(position)
  return part
}
function view(
  camera: THREE.PerspectiveCamera,
  lens: { from: THREE.Vector3; at: THREE.Vector3; fov: number },
) {
  camera.position.copy(lens.from)
  camera.up.set(0, 1, 0)
  camera.lookAt(lens.at)
  camera.fov = lens.fov
  camera.updateProjectionMatrix()
}

export const offers = {
  duration: 10,
  build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
    const room = invitationsStage()
    const papers = Array.from({ length: 5 }, () => envelope())
    const fluteCase = box([0.39, 0.037, 0.087], 0x241e24, v(-0.61, 0.758, 0.42))
    const seam = box([0.36, 0.004, 0.078], 0x63535d, v(0, 0.009, 0))
    fluteCase.add(seam)
    room.notes.visible = false
    room.scene.add(...papers, fluteCase)
    return (t: number, speechAt: (t: number) => MouthAt) => {
      poseJusticeInvitations(7.36 + t, room, speechAt(t))
      papers.forEach((paper, i) => {
        const laid = ease(0.18 + i * 0.38, 0.82 + i * 0.38, t)
        paper.rotation.set(-Math.PI / 2, 0, [-0.14, -0.05, 0.09, 0.12, -0.1][i]!)
        paper.position.set(
          (i < 2 ? 0.18 : -0.36) + 0.106 * (i < 2 ? i : i - 2),
          0.749 + 0.009 * i,
          -0.33 + (0.4 + (i % 3) * 0.094) * laid,
        )
      })
      const withdraws = ease(3.82, 5.18, t)
      fluteCase.position.z = 0.42 + 0.17 * withdraws
      const { melody } = room
      const wrist = fluteCase.position.clone().add(v(-0.14, 0.037, -0.008))
      touch(melody, 0, {
        point: wrist,
        amount: 0.98 * ease(2.42, 3.82, t),
        fingers: v(0, -0.26, -0.96),
        palm: v(0, -0.94, 0.15),
        pole: v(-0.83, 0.91, 0.7),
        pose: 'book',
      })
      if (t < 7.7) {
        const glance = ease(2.52, 5.45, t)
        view(camera, {
          from: v(0.25 - 0.79 * glance, 1.15 - 0.1 * glance, 0.68 + 0.18 * glance),
          at: v(0.06 - 0.45 * glance, 0.756, 0.08 + 0.2 * glance),
          fov: 45 + 6 * glance,
        })
      } else {
        const head = melody.head.getWorldPosition(v()).add(v(0, -0.1, 0))
        view(camera, { from: v(-0.73, 1.33, 0.71), at: head, fov: 41 })
      }
      renderer.render(room.scene, camera)
    }
  },
}

function guardDoor() {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x282e3a)
  const wall = 0x344055
  const leaf = new THREE.Group()
  leaf.position.set(-0.57, 0, 0)
  leaf.add(box([1.13, 2.24, 0.056], 0x25334a, v(0.562, 1.12, 0)))
  leaf.add(box([0.13, 0.04, 0.072], 0xb09965, v(1.02, 0.99, 0.073)))
  const guards = [
    performer({ id: 'butch', position: [0.05, 0, -1.72], heading: 0.02 }),
    performer({ id: 'royal-army-guard', position: [0.51, 0, -2.64], heading: -0.12 }),
  ]
  scene.add(
    leaf,
    box([6, 0.1, 7], 0x394251, v(0, -0.06, -1.5)),
    box([2.5, 2.9, 0.18], wall, v(-1.83, 1.42, 0)),
    box([2.5, 2.9, 0.18], wall, v(1.83, 1.42, 0)),
    box([1.15, 0.65, 0.18], wall, v(0, 2.55, 0)),
    box([6, 3, 0.15], 0x252f41, v(0, 1.5, -4.7)),
    box([3.2, 0.06, 0.23], 0x9ca8ae, v(0, 2.62, -1.42)),
    ...guards.map(({ root }) => root),
    new THREE.HemisphereLight(0xc9dcff, 0x5c5664, 1.25),
  )
  return { scene, leaf, guards }
}

export const custody = {
  duration: 7,
  build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
    const { scene, leaf, guards } = guardDoor()
    return (t: number) => {
      const advance = ease(0.1, 3.35, t)
      leaf.rotation.y = -1.17 * ease(0.78, 3.02, t) * (1 - ease(5.33, 6.74, t))
      guards.forEach((guard, i) => {
        guard.update(2.38 + i * 1.16 + t * 0.3)
        guard.head.rotation.y += ease(3.42, 4.65, t) * (i ? 0.16 : -0.19)
        face(guard, { t: t + i * 1.85, details: { brow: 0.2, mouthPress: 0.15 } })
      })
      view(camera, {
        from: v(0.38 - 0.27 * advance, 1.05 + 0.13 * advance, 2.39 - 0.88 * advance),
        at: v(0.26 - 0.06 * advance, 1.11 + 0.16 * advance, -0.28),
        fov: 47 - 7 * advance,
      })
      renderer.render(scene, camera)
    }
  },
}

function portalRoom() {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x141623)
  const door = wormEntrance(0)
  door.position.z += 0.06
  const leaf = door.getObjectByName('magical-worm-door-leaf')!
  const latch = door.getObjectByName('magical-worm-handle')!
  const light = new THREE.PointLight(0x9dbdf9, 9.5, 6, 1.62)
  light.position.set(DOOR_X - 0.46, 1.24, DOOR_Z + 0.8)
  const actor = performer({
    id: 'prince-fugetsu',
    position: [DOOR_X - 0.49, 0.03, DOOR_Z + 0.49],
    heading: 2.02,
    royalCostume: 'fugetsu-night',
  })
  fitShoulders(actor, 0.055)
  scene.add(bedroom(), door, actor.root, light, new THREE.HemisphereLight(0xffe6d4, 0x45406a, 1.16))
  return { scene, door, leaf, latch, actor }
}

export const passageRules = {
  duration: 10,
  build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
    const room = portalRoom()
    const tunnel = reunionTunnel(true)
    const { entry, twins } = tunnel
    return (t: number) => {
      if (t < 4.2) {
        const turn = ease(1.03, 2.75, t)
        room.leaf.rotation.y = 1.25 * turn
        room.actor.update(4.5 + t)
        const at = room.latch.getWorldPosition(v())
        const palm = v(0, -0.6, 0.65)
        touch(room.actor, 1, {
          point: at,
          amount: 0.9 * ease(0.22, 1.01, t) * (1 - ease(2.29, 3.04, t)),
          palm,
          fingers: v(0.23, 0.95, 0.09),
          pole: v(DOOR_X - 0.6, 0.64, DOOR_Z + 0.52),
          pose: 'book',
        })
        view(camera, {
          from: v(DOOR_X + 0.72 - 0.19 * turn, 0.84 + 0.08 * turn, DOOR_Z + 1.24),
          at: at.lerp(v(DOOR_X, 0.63, DOOR_Z), 0.73),
          fov: 51,
        })
        renderer.render(room.scene, camera)
        return
      }
      const opens = ease(5.92, 7.94, t)
      entry.leaf.rotation.y = -1.43 * opens
      entry.hatch.root.visible = false
      twins.fugetsu.root.visible = false
      const kacho = twins.kacho
      kacho.update(11.45 + t)
      const approaches = ease(6.78, 8.53, t)
      kacho.root.position.set(-0.1, -0.15, -0.91 + 0.39 * approaches)
      kacho.root.rotation.y = 0.15
      kacho.rig.figure.position.y -= 0.32
      kacho.rig.figure.rotation.x += 0.29
      kacho.head.rotation.y -= 0.29
      const crown = kacho.head.getWorldPosition(v()).y + 0.18
      kacho.rig.figure.position.y -= Math.max(0, crown - 0.76)
      const grip = entry.handle.getWorldPosition(v()).add(v(-0.014, 0, -0.025))
      touch(kacho, 0, {
        point: grip,
        amount: 0.97 * ease(4.76, 5.8, t) * (1 - ease(7.28, 8.44, t)),
        palm: v(0, -0.35, -0.88),
        fingers: v(0.14, 0.67, 0.61),
        pole: v(-0.31, 0.48, -0.6),
        pose: 'book',
      })
      const comesThrough = ease(6.7, 8.45, t)
      const finger = kacho.rig.figure.getObjectByName('hand-left')?.getWorldPosition(v()) ?? grip
      const contact = t < 6.26
      view(camera, {
        from: contact ? v(0.37, 0.82, -0.65) : v(-0.46 + 0.25 * opens, 0.77, 1.58),
        at: contact ? finger.clone().lerp(grip, 0.38) : v(-0.06, 0.57 + 0.1 * comesThrough, -0.025),
        fov: contact ? 43 : 48,
      })
      renderer.render(tunnel.scene, camera)
    }
  },
}

export const extraOpening = {
  duration: 7,
  build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
    const { scene, kacho, fugetsu, kaiser, steiner, portal } = wingStage()
    kaiser.root.visible = false
    steiner.root.visible = false
    const handle = portal.handle
    return (t: number) => {
      const first = arc(t, [0.92, 1.47, 1.92, 2.92])
      const second = arc(t, [3.18, 3.8, 5.32, 6.42])
      const opened = first + second
      portal.leaf.rotation.y = 1.48 * opened
      kacho.update(8.82 + 0.4 * t)
      kacho.root.position.set(-0.53, 0, -2.06)
      kacho.root.rotation.y = 2.21
      kacho.head.rotation.y -= 0.16 + 0.26 * second
      fugetsu.update(5.41 + t)
      fugetsu.root.position.set(0.66, -0.12 + 0.04 * second, -2.13)
      fugetsu.root.rotation.y = -2.42
      fugetsu.rig.figure.position.y -= 0.37
      const grip = handle.getWorldPosition(v()).add(v(0.026, 0, 0.036))
      touch(fugetsu, 1, {
        point: grip,
        amount: 0.97 * arc(t, [0.25, 0.71, 5.4, 6.36]),
        fingers: v(-0.12, 0.72, -0.14),
        palm: v(-0.24, -0.25, -0.95),
        pole: v(1.02, 0.52, -1.99),
        pose: 'book',
      })
      face(fugetsu, {
        t,
        smile: 0.28 * second,
        look: -0.24,
        details: { brow: 0.19 + 0.11 * second, mouthPress: 0.18 - 0.11 * second },
      })
      view(camera, { from: v(1.4, 1.08, -0.66), at: v(0.12, 0.91, -2.4), fov: 55 })
      renderer.render(scene, camera)
    }
  },
}

function compassDial() {
  const panel = new THREE.Group()
  const signs = document.createElement('canvas')
  signs.width = signs.height = 256
  const ink = signs.getContext('2d')!
  ink.fillStyle = '#15292b'
  ink.fillRect(0, 0, 256, 256)
  ink.strokeStyle = '#dfd7af'
  ink.lineWidth = 3
  ink.beginPath()
  ink.arc(128, 128, 91, 0, Math.PI * 2)
  ink.stroke()
  ink.fillStyle = '#e4dfbe'
  ink.font = '26px sans-serif'
  ink.textAlign = 'center'
  for (const [label, x, y] of [
    ['N', 128, 30],
    ['E', 235, 137],
    ['S', 128, 247],
    ['W', 24, 137],
  ] as const) {
    ink.fillText(label, x, y)
  }
  const map = new THREE.CanvasTexture(signs)
  map.colorSpace = THREE.SRGBColorSpace
  panel.add(
    new THREE.Mesh(new THREE.CircleGeometry(0.143, 40), new THREE.MeshBasicMaterial({ map })),
  )
  const needle = new THREE.Shape()
  needle.moveTo(0, 0.092)
  needle.lineTo(-0.013, -0.023)
  needle.lineTo(0.013, -0.023)
  needle.closePath()
  const indicator = new THREE.Mesh(
    new THREE.ShapeGeometry(needle),
    new THREE.MeshBasicMaterial({ color: 0xf1ba58 }),
  )
  indicator.position.z = 0.002
  panel.add(indicator)
  return { panel, indicator }
}

export const west = {
  duration: 2,
  build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
    const { cabin, twins, keeney } = podBoardingStage()
    const { panel, indicator } = compassDial()
    panel.position.set(-1.11, 1.12, -1.17)
    panel.rotation.x = -0.35
    cabin.scene.add(panel)
    keeney.root.visible = false
    twins.kacho.root.visible = twins.fugetsu.root.visible = false
    return (t: number) => {
      cabin.pose(15)
      indicator.rotation.z = Math.PI / 2 + 0.05 * Math.sin(t * 11) * (1 - ease(0.02, 1.28, t))
      const at = v(-1.08, 1.13, -1.17)
      view(camera, { from: v(-0.97 - 0.06 * ease(0, 2, t), 1.3, -0.56), at, fov: 40 })
      renderer.render(cabin.scene, camera)
    }
  },
}
