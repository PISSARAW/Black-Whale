import * as T from 'three'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { box, flat } from '../stage'
import {
  amber,
  cast,
  dream,
  ease,
  framed,
  hand,
  light,
  mix,
  motes,
  oval,
  ring,
  room,
  tube,
} from './sets'
import { branchDrawing } from './ritual'
import { morenaCard } from './morenaCards'
import { kurapikaLock } from '@black-whale/scene-kit/tour/kurapikaGeometry'
import { paperDoor } from './revisedTapes'

export { vhsTrail } from './revisedTapes'

export function fingerPoint(model: ReturnType<typeof cast>, side: 0 | 1) {
  const wrist = model.joints.hands[side]
  const finger = humanHandRig(wrist)?.fingers[1].distal
  return (
    finger?.localToWorld(new T.Vector3(0, -0.013, 0)) ?? wrist.getWorldPosition(new T.Vector3())
  )
}

function leanIn(model: ReturnType<typeof cast>, tilt: number) {
  const { figure, pelvis, legs } = model.rig
  const hips = pelvis.getWorldPosition(new T.Vector3())
  figure.rotation.x += tilt
  for (const leg of legs) leg.rotation.x -= tilt
  const shifted = pelvis.getWorldPosition(new T.Vector3())
  figure.position.add(
    hips.sub(shifted).applyQuaternion(model.root.getWorldQuaternion(new T.Quaternion()).invert()),
  )
}

function morenaTable(scene: T.Scene) {
  const wood = new T.MeshStandardMaterial({ color: 0x321f26, roughness: 0.39 })
  const felt = new T.MeshStandardMaterial({ color: 0x713540, roughness: 0.96 })
  const band = new T.MeshStandardMaterial({ color: 0x967157, metalness: 0.58, roughness: 0.47 })
  const base = new T.Mesh(new T.BoxGeometry(1.48, 0.088, 1.48), wood)
  base.position.y = 0.758
  const inlay = new T.Mesh(new T.BoxGeometry(1.401, 0.014, 1.401), felt)
  inlay.position.y = 0.803
  scene.add(base, inlay)
  for (const sign of [-1, 1]) {
    const rail = new T.Mesh(new T.BoxGeometry(1.464, 0.007, 0.009), band)
    rail.position.set(0, 0.806, sign * 0.714)
    const side = new T.Mesh(new T.BoxGeometry(0.009, 0.007, 1.431), band)
    side.position.set(sign * 0.729, 0.806, 0)
    scene.add(rail, side)
  }
  for (const i of [0, 1, 2, 3, 4]) {
    const hem = ring(0.37 + i * 0.076, [0, 0.812, 0], {
      floor: true,
      color: i % 2 ? 0x834951 : 0x64313c,
      thickness: 0.003,
    })
    hem.scale.x = 1.04
    scene.add(hem)
  }
}

export function morenaChoice() {
  const { scene, key } = dream(0xf0b395, 0x231521)
  key.intensity = 1.05
  room(scene, { floor: 0x211c28, wall: 0x3e303c, z: -1.84 })
  const lampShade = new T.Mesh(
    new T.CylinderGeometry(0.16, 0.23, 0.145, 24),
    new T.MeshStandardMaterial({ color: 0x51414a, metalness: 0.55, roughness: 0.62 }),
  )
  lampShade.position.set(-0.15, 2.13, 0.03)
  scene.add(lampShade)
  const pool = new T.SpotLight(0xffd0a1, 8.7, 4.8, 0.58, 0.73, 1.6)
  pool.position.set(-0.15, 2.03, 0.03)
  pool.target.position.set(0, 0.809, 0.14)
  scene.add(pool, pool.target)
  const morena = cast(scene, 'morena-prudo', {
    at: [-1.05, 0.01, -0.38],
    yaw: 1.26,
    pose: 'seated',
  })
  const borksen = cast(scene, 'borksen', { at: [1.06, 0.01, -0.34], yaw: -1.26, pose: 'seated' })
  morenaTable(scene)
  for (const x of [-1.12, 1.13]) {
    scene.add(box([0.49, 0.12, 0.46], [x, 0.36, -0.41], 0x513039))
    scene.add(box([0.32, 0.31, 0.31], [x, 0.155, -0.41], 0x3e2d34))
  }
  const card = morenaCard('yes')
  scene.add(card)
  const answers = ['no', 'back', 'joker', 'x'] as const
  for (const [i, face] of answers.entries()) {
    const dealt = morenaCard(face)
    dealt.position.set(0.37 - 0.125 * i, 0.818, 0.39)
    dealt.rotation.set(-Math.PI / 2, 0, 0.16 - 0.1 * i)
    scene.add(dealt)
  }
  const questions = ['goal', 'power', 'contract'] as const
  for (const [i, face] of questions.entries()) {
    const dealt = morenaCard(face, false)
    dealt.position.set(-0.28 + 0.132 * i, 0.82, -0.27 + 0.023 * i)
    dealt.rotation.z = -0.22 + 0.14 * i
    scene.add(dealt)
  }
  const selected = ring(0.097, [0, 0.816, 0], { floor: true, color: 0xc89268, thickness: 0.0026 })
  scene.add(selected)
  const shadow = paperDoor(scene)
  light(scene, [-0.82, 1.89, 0.84], 0xeba07f).intensity = 4.3
  const cool = light(scene, [0.95, 1.58, 0.63], 0x8b9ecf)
  cool.intensity = 4.0
  const tableLight = light(scene, [0.11, 1.62, 0.35], amber)
  tableLight.intensity = 4
  const dust = motes(scene, 0x9d7695)
  const receiving = new T.Vector3()
  const faces = new T.Vector3()
  return framed(
    scene,
    {
      marks: [
        [0.29, 1.39, 2.19],
        [0.17, 1.49, 1.74],
        [0.13, 2.0, 1.61],
        [0.24, 2.46, 0.9],
        [0.2, 1.7, 0.58],
      ],
      aims: [
        [0.02, 1.44, -0.13],
        [0.05, 1.44, -0.27],
        [0.05, 1.13, 0.13],
        [0.18, 0.91, 0.06],
        [0.35, 0.83, -0.15],
      ],
      lens: 34,
      follow(mark, progress) {
        const lookDown = ease(progress, 0.24, 0.63)
        const close = ease(progress, 0.75, 0.98)
        const eyes = faces.clone().lerp(card.position, lookDown)
        const point = eyes.lerp(receiving, 0.4 * ease(progress, 0.53, 0.76) * (1 - close))
        point.lerp(shadow.slit.getWorldPosition(new T.Vector3()), close * 0.49)
        const answerRow = card.position.clone()
        answerRow.z += 0.1
        point.lerp(answerRow, close * 0.88)
        const keyCard = ease(progress, 0.18, 0.34) * (1 - ease(progress, 0.49, 0.63))
        point.lerp(card.position, keyCard * 0.21)
        mark.aim.lerp(point, 0.76)
        return mark
      },
    },
    (t) => {
      const lean = ease(t, 0.18, 1.26)
      const settle = ease(t, 1.02, 2.02)
      const slide = ease(t, 2.06, 3.14)
      const hesitate = ease(t, 2.38, 3.54)
      const close = ease(t, 3.3, 4.52)
      const offeredPause = ease(t, 0.28, 1.0) * (1 - ease(t, 1.4, 1.77))
      const readsHer = ease(t, 3.19, 3.86)
      const accepts = ease(t, 2.72, 3.49)
      const pullsBack = ease(t, 2.1, 2.32) * (1 - ease(t, 2.58, 3.01))
      morena.play(t * 0.55)
      borksen.play(t * 0.5)
      morena.root.position.x = -1.05 + 0.06 * lean
      const comeCloser = ease(t, 0.4, 1.83) * (1 - 0.68 * ease(t, 2.0, 3.28))
      leanIn(morena, 0.51 * comeCloser)
      borksen.root.position.x = 1.06 - 0.055 * lean
      leanIn(borksen, 0.43 * comeCloser)
      morena.rig.head.rotation.set(
        0.075 + 0.19 * settle - 0.18 * offeredPause,
        0.11 * lean + 0.14 * offeredPause,
        -0.045 * lean,
      )
      borksen.rig.head.rotation.set(
        0.042 + 0.24 * hesitate - 0.25 * readsHer,
        -0.12 * lean - 0.1 * readsHer,
        0.055 * lean,
      )
      morena.face(t, { eye: 0.72 - 0.17 * lean, smile: 0.1 + 0.24 * lean + 0.09 * readsHer })
      borksen.face(t, {
        eye: 0.84 - 0.24 * close,
        brow: 0.11 + 0.17 * hesitate + 0.09 * pullsBack,
        mouthPress: 0.16 + 0.27 * accepts,
      })
      faces
        .copy(morena.rig.head.getWorldPosition(new T.Vector3()))
        .lerp(borksen.rig.head.getWorldPosition(new T.Vector3()), 0.51)
      faces.y -= 0.039
      const contact = new T.Vector3(
        mix(-0.29, 0.21, slide),
        mix(1.21, 0.821, settle) + 0.04 * offeredPause,
        mix(0.02, 0.24, slide),
      )
      hand(morena, 1, {
        to: [contact.x - 0.086, contact.y + 0.077, contact.z - 0.048],
        weight: 0.91,
      })
      const offered = fingerPoint(morena, 1)
      card.position
        .copy(contact)
        .lerp(offered.add(new T.Vector3(0.025, -0.015, 0.016)), 0.83 * (1 - settle))
      card.rotation.set((-Math.PI / 2) * settle, 0.08 * (1 - settle), -0.33 + 0.18 * slide)
      hand(borksen, 0, {
        to: [
          0.5 - 0.17 * hesitate + 0.07 * pullsBack,
          1.04 - 0.15 * accepts,
          0.33 - 0.056 * accepts,
        ],
        weight: 0.88,
      })
      hand(morena, 0, { to: [-0.95, 0.71, -0.22], pose: 'relaxed' })
      hand(borksen, 1, { to: [0.98, 0.71, -0.16], pose: 'relaxed' })
      receiving.copy(fingerPoint(borksen, 0))
      selected.position.set(card.position.x, 0.817, card.position.z)
      selected.visible = t > 2.84
      selected.scale.z = 0.79
      selected.scale.x = 0.72 + 0.28 * ease(t, 2.84, 3.52)
      shadow.mark.visible = t > 2.42
      shadow.mark.rotation.y = -0.12 * slide
      shadow.slit.scale.x = Math.max(0.012, 1 - close)
      tableLight.position.copy(receiving).add(new T.Vector3(0.02, 0.68 + 0.13 * close, 0.12))
      tableLight.intensity = 2.1 + 2.7 * hesitate - 1.4 * close
      pool.intensity = 8.7 + 1.8 * accepts
      dust(t * 0.61)
    },
  )
}

function beyondScar(head: T.Object3D) {
  const face = head.getObjectByName('manga-face')
  if (!face) return
  const mesh: T.Mesh[] = []
  face.traverse((part) => {
    if (part instanceof T.Mesh && !part.name.includes('outline')) mesh.push(part)
  })
  head.updateWorldMatrix(true, true)
  const ray = new T.Raycaster()
  const front = new T.Vector3(0, 0, -1).transformDirection(head.matrixWorld)
  const ink = flat(0x86524b)
  const strokes = [
    [
      [-0.108, 0.121],
      [-0.068, 0.091],
      [-0.039, 0.053],
      [0.005, 0.034],
      [0.043, 0.005],
      [0.073, -0.024],
    ],
    [
      [0.106, 0.121],
      [0.067, 0.088],
      [0.039, 0.061],
      [0.005, 0.034],
      [-0.04, 0.012],
      [-0.071, -0.03],
    ],
  ]
  for (const stroke of strokes) {
    const points = stroke.map(([x, y]) => {
      ray.set(head.localToWorld(new T.Vector3(x, y, 0.45)), front)
      const hit = ray.intersectObjects(mesh, false)[0]
      const contact = hit ? head.worldToLocal(hit.point) : new T.Vector3(x, y, 0.17)
      return [contact.x, contact.y, contact.z + 0.0025] as [number, number, number]
    })
    head.add(tube(points, { material: ink, radius: 0.0045 }))
  }
}

export function beyondBars() {
  const { scene, key } = dream(0xd0aa8d, 0x171622)
  key.intensity = 0.42
  room(scene, { floor: 0x7d6351, wall: 0x3d3440, z: -3.7 })
  const beyond = cast(scene, 'beyond-netero', {
    at: [-0.97, 0.035, -1.46],
    yaw: 0.24,
    pose: 'seated',
  })
  const beard = beyond.root.getObjectByName('signature-beard')
  if (beard) beard.visible = false
  const head = beyond.rig.head
  const beardInk = new T.MeshStandardMaterial({ color: 0x211c23, roughness: 0.85 })
  head.add(oval([0, -0.153, 0.121], [0.104, 0.081, 0.052], beardInk))
  for (let i = -4; i <= 4; i++) {
    const center = 1 - Math.abs(i) / 5
    head.add(
      new T.Mesh(
        kurapikaLock(T, {
          points: [
            [i * 0.021, -0.098 - 0.03 * center, 0.148],
            [i * 0.024, -0.265, 0.158],
            [i * 0.016, -0.43 - 0.22 * center, 0.133],
            [i * 0.006, -0.45 - 0.34 * center, 0.071 + 0.02 * Math.sin(i * 2.4)],
          ],
          width: 0.022 + 0.004 * center,
          depth: 0.02,
          segments: 16,
          sides: 8,
        }),
        beardInk,
      ),
    )
  }
  beyondScar(head)
  scene.add(box([0.57, 0.12, 0.43], [-0.96, 0.36, -1.51], 0x352c36))
  for (let x = -2.58; x <= 0.72; x += 0.34)
    scene.add(box([0.047, 2.92, 0.057], [x, 1.42, -0.75], 0x232332))
  scene.add(box([2.9, 0.071, 0.044], [-1.04, 0.3, -0.74], 0x252536))
  const tree = branchDrawing(scene, { at: [0.85, 0.028, 1.3], dark: true })
  const lamp = light(scene, [0.77, 3.0, 0.37], 0xebc19d)
  lamp.intensity = 11.2
  const faceLight = light(scene, [-0.86, 1.66, -0.22], 0xc6deff)
  faceLight.distance = 2.45
  faceLight.decay = 1.25
  return framed(
    scene,
    {
      marks: [
        [-1.44, 1.34, 0.4],
        [-1.29, 1.35, 0.13],
        [-1.07, 1.46, -0.39],
        [-0.94, 1.46, -0.43],
      ],
      aims: [
        [-0.97, 1.36, -1.44],
        [-0.95, 1.36, -1.44],
        [-0.93, 1.39, -1.47],
        [-0.83, 1.4, -1.45],
      ],
      lens: 32,
    },
    (t) => {
      beyond.play(t * 0.51, 'seated')
      hand(beyond, 0, { to: [-1.18, 0.59, -1.14], pose: 'relaxed' })
      hand(beyond, 1, { to: [-0.75, 0.59, -1.07], pose: 'relaxed' })
      const stare = ease(t, 0.3, 0.88)
      beyond.rig.head.rotation.x -= 0.17 * stare
      beyond.rig.head.rotation.y -= 0.24 * stare
      beyond.face(t, {
        eye: 0.3 + 0.31 * stare,
        brow: 0.4 * stare,
        browAsymmetry: 0.16 * stare,
        jaw: 0.065 * stare,
        smile: 0.36 * stare,
        gaze: -0.012,
      })
      const slip = ease(t, 1.14, 1.54)
      faceLight.intensity = 0.1 + 3.04 * stare * (1 - 0.43 * slip)
      faceLight.position.x = -0.86 + 0.21 * slip
      tree(t)
      lamp.intensity = 10.4 + 2.6 * ease(t, 0.92, 1.32)
    },
  )
}
