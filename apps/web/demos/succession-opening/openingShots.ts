import * as T from 'three'
import { surfaces } from '../fighting-tserriednich-hisoka/stage'
import { filmActor } from '../fighting-tserriednich-hisoka/actors'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { BanquetDetailBuilder } from '$lib/tour/banquetDetailBuilder'
import { dressMoviePosterLightbox } from '$lib/tour/cineplexDetailSurface'
import { actor, box, cameraTrack, flat, interior, pointLight, receiveLight, stage } from './stage'
import type { Actor } from '../../src/lib/scenery/princes/shots'
import { cinemaPerformance, ease, playCheckpoint } from './openingPerformance'

export { exterior } from './seaOpening'
export { banquet } from './banquetOpening'

const warmBronze = new T.MeshStandardMaterial({ color: 0x86603a, metalness: 0.59, roughness: 0.55 })
const brightBronze = new T.MeshStandardMaterial({
  color: 0xb28243,
  metalness: 0.54,
  roughness: 0.36,
})

function pool(options: {
  space?: string
  origin?: [number, number, number]
  key: number
  floor: number
}) {
  const scene = interior({ space: options.space, origin: options.origin, color: options.key })
  const key = scene.children.find(
    (part) => part instanceof T.DirectionalLight,
  ) as T.DirectionalLight
  key.intensity = options.floor
  const rim = scene.children.filter(
    (part) => part instanceof T.DirectionalLight,
  )[1] as T.DirectionalLight
  rim.intensity = 0.31
  const fill = scene.children.find((part) => part instanceof T.HemisphereLight) as T.HemisphereLight
  fill.intensity = 0.27
  return scene
}

function dressUrn() {
  const urn = new T.Group()
  const lip = new T.Group()
  urn.add(lip)
  const profile: [number, number][] = [
    [0, 0],
    [0.26, 0],
    [0.32, 0.11],
    [0.37, 0.28],
    [0.42, 0.48],
    [0.44, 0.63],
    [0.4, 0.75],
    [0.33, 0.84],
    [0.26, 0.9],
    [0.24, 0.96],
    [0.285, 0.985],
    [0.29, 1.03],
    [0.25, 1.033],
    [0.23, 0.995],
    [0.22, 0.92],
    [0.2, 0.72],
  ]
  urn.add(
    new T.Mesh(
      new T.LatheGeometry(
        profile.slice(0, 10).map(([r, y]) => new T.Vector2(r, y)),
        84,
      ),
      warmBronze,
    ),
  )
  lip.add(
    new T.Mesh(
      new T.LatheGeometry(
        profile.slice(9, 13).map(([r, y]) => new T.Vector2(r, y)),
        84,
      ),
      warmBronze,
    ),
  )
  const transitionNeck = new T.Mesh(
    new T.LatheGeometry(
      [
        [0.238, 0.957],
        [0.269, 0.993],
        [0.27, 1.018],
        [0, 1.018],
      ].map(([r, y]) => new T.Vector2(r, y)),
      72,
    ),
    warmBronze,
  )
  transitionNeck.visible = false
  urn.add(transitionNeck)
  const hollow = new T.Mesh(
    new T.LatheGeometry(
      profile.slice(12).map(([r, y]) => new T.Vector2(r, y)),
      72,
    ),
    new T.MeshBasicMaterial({ color: 0x160e0f, side: T.DoubleSide }),
  )
  const inside = new T.Mesh(new T.CircleGeometry(0.201, 60), flat(0x100b0b))
  inside.rotation.x = -Math.PI / 2
  inside.position.y = 0.721
  lip.add(hollow, inside)
  for (const [radius, y] of [
    [0.287, 1.024],
    [0.275, 0.98],
    [0.431, 0.712],
    [0.445, 0.553],
    [0.295, 0.09],
  ]) {
    const rim = new T.Mesh(new T.TorusGeometry(radius, 0.012, 10, 72), brightBronze)
    rim.rotation.x = Math.PI / 2
    rim.position.y = y
    const parent = y >= 0.98 ? lip : urn
    parent.add(rim)
  }
  for (let index = 0; index < 18; index++) {
    const turn = (index * Math.PI) / 9
    const detail = new T.Group()
    const coil = new T.Mesh(new T.TorusGeometry(0.06, 0.013, 8, 24, Math.PI * 1.57), brightBronze)
    coil.scale.set(1, 0.77, 1)
    const petal = new T.Mesh(new T.SphereGeometry(0.027, 12, 8), brightBronze)
    petal.position.set(0, -0.07, 0.009)
    petal.scale.set(0.76, 1.75, 0.49)
    detail.add(coil, petal)
    detail.rotation.set(0, turn, (index % 2 ? 1 : -1) * 0.29)
    detail.position.set(Math.sin(turn) * 0.395, 0.759, Math.cos(turn) * 0.395)
    const bead = new T.Mesh(new T.SphereGeometry(0.015, 10, 7), brightBronze)
    bead.position.set(Math.sin(turn) * 0.325, 0.85, Math.cos(turn) * 0.325)
    urn.add(bead)
    urn.add(detail)
  }
  return { vase: urn, lip, transitionNeck }
}

function ritualHand(scene: T.Scene) {
  const king = filmActor('nasubi-hui-guo-rou', scene, { room: 'opening-urn' })
  king.root.position.set(-0.64, 0, 0.08)
  king.root.rotation.y = 0.13
  king.play(0)
  const arm = king.rig.arms[1]
  const elbow = king.root.getObjectByName('elbow-right')!
  const hand = king.root.getObjectByName('hand-right')!
  const visible = new Set<T.Object3D>()
  arm.traverse((part) => visible.add(part))
  king.root.traverse((part) => {
    if (part instanceof T.Mesh && !visible.has(part)) part.visible = false
  })
  const rings = new T.Group()
  for (const [offset, tube] of [
    [-0.206, 0.006],
    [-0.223, 0.004],
    [-0.241, 0.005],
  ]) {
    const ring = new T.Mesh(new T.TorusGeometry(0.055, tube, 7, 32), brightBronze)
    ring.rotation.x = Math.PI / 2
    ring.position.y = offset
    rings.add(ring)
  }
  elbow.add(rings)
  receiveLight(arm)
  return (time: number) => {
    const approach = ease(time, 0.31, 1.71)
    const settle = ease(time, 1.63, 2.035)
    const withdraw = ease(time, 3.08, 3.98)
    const x = -0.034 + 0.17 * approach + 0.035 * settle - 0.044 * withdraw
    const y = 1.34 - 0.123 * approach - 0.195 * settle + 0.19 * withdraw
    const target = new T.Vector3(x, y, 0.055 - 0.046 * settle)
    const pole = new T.Vector3(-0.55, 1.51, -0.29)
    reachHumanLimb({ root: arm, hinge: elbow, end: hand }, target, { pole })
    const rotation = new T.Quaternion().setFromEuler(
      new T.Euler(
        -0.31 - 0.4 * settle,
        0.38 + 0.27 * approach,
        1.29 - 1.04 * settle + 0.45 * withdraw,
      ),
    )
    hand.quaternion.copy(
      hand.parent!.getWorldQuaternion(new T.Quaternion()).invert().multiply(rotation),
    )
    const grip = humanHandRig(hand)
    grip?.pose('book', 0.12 + 0.32 * approach + 0.16 * withdraw)
    if (grip) {
      grip.thumb.proximal.rotation.x -= 0.27 * settle * (1 - withdraw)
      grip.fingers[1].proximal.rotation.x -= 0.24 * settle * (1 - withdraw)
      grip.fingers[2].proximal.rotation.x -= 0.2 * ease(time, 1.94, 2.2) * (1 - withdraw)
      grip.fingers[3].proximal.rotation.x -= 0.16 * ease(time, 2.06, 2.36) * (1 - withdraw)
    }
    king.root.updateMatrixWorld(true)
  }
}

export function urn() {
  const scene = pool({ key: 0xffc48d, floor: 1.15 })
  const { vase, lip, transitionNeck } = dressUrn()
  vase.scale.setScalar(0.79)
  vase.position.set(0.19, 0.17, 0)
  scene.add(vase, box([4.3, 0.09, 2.4], [0, 0.124, 0], 0x251916))
  for (let x = -2; x < 2; x += 0.46) scene.add(box([0.11, 3.2, 0.09], [x, 1.33, -0.72], 0x2b1d1b))
  pointLight(scene, { color: 0xffb565, power: 8.6, at: [0.71, 1.8, 0.76] })
  pointLight(scene, { color: 0xae725b, power: 3, at: [-1.12, 1.24, -0.14] })
  const hand = ritualHand(scene)
  const ritualGlow = new T.PointLight(0xffc06d, 0, 4, 1.2)
  ritualGlow.position.set(0.19, 1.03, 0.025)
  scene.add(ritualGlow)
  return stage(
    scene,
    {
      camera: [0.19, 1.53, 1.32],
      target: [0.19, 0.984, 0],
      lens: 24,
      track: cameraTrack(
        [
          [0.19, 1.53, 1.32],
          [0.19, 1.53, 1.32],
          [0.19, 1.53, 1.32],
          [0.19, 1.53, 1.32],
        ],
        [
          [0.19, 0.984, 0],
          [0.19, 0.984, 0],
          [0.19, 0.984, 0],
          [0.19, 0.984, 0],
        ],
      ),
      rimVisible: (visible) => {
        lip.visible = visible
        transitionNeck.visible = !visible
      },
      contour: () =>
        Array.from({ length: 4 }, (_, i) => {
          const angle = (i * Math.PI) / 2
          return vase.localToWorld(
            new T.Vector3(0.285 * Math.cos(angle), 1.026, 0.285 * Math.sin(angle)),
          )
        }),
    },
    (t) => {
      hand(t)
      ritualGlow.intensity =
        6.4 * ease(t, 1.91, 2.042) * (1 - ease(t, 2.25, 2.98)) + 1.16 * ease(t, 4.52, 4.96)
    },
  )
}

function metalGate(scene: T.Scene) {
  const gate = new T.Group()
  gate.add(
    box([0.27, 3.25, 0.4], [-5.47, 1.61, -2.13], 0x142935),
    box([0.27, 3.25, 0.4], [-5.47, 1.61, 2.13], 0x142935),
    box([0.27, 0.52, 4.62], [-5.47, 2.99, 0], 0x142935),
    box([0.11, 3.1, 4.9], [-8.68, 1.55, 0], 0x0d151c),
  )
  const doors = [-0.94, 0.94].map((z) => {
    const panel = new T.Group()
    panel.add(
      box([0.138, 2.62, 1.86], [-5.24, 1.39, z], 0x33474c),
      box([0.081, 2.36, 1.63], [-5.14, 1.38, z], 0x3e555a),
      box([0.049, 0.56, 0.62], [-5.075, 1.73, z], 0x1d3039),
      box([0.05, 0.43, 0.49], [-5.042, 1.73, z], 0x25363d),
      box([0.066, 0.13, 1.82], [-5.06, 0.12, z], 0x273b40),
    )
    gate.add(panel)
    return panel
  })
  for (const z of [-2.27, 2.27]) {
    gate.add(box([0.35, 3.15, 0.17], [-5.27, 1.57, z], 0x26373d))
    for (let y = 0.28; y < 2.96; y += 0.31) {
      const strip = box([0.012, 0.1, 0.16], [-5.08, y, z], 0x8a744c)
      strip.rotation.x = 0.48
      gate.add(strip)
    }
  }
  gate.add(box([0.16, 0.12, 4.51], [-5.14, 3.02, 0], 0x465b64))
  const lamp = box([0.26, 0.14, 2.76], [-4.94, 3.17, 0], 0x8bcbd2)
  lamp.material = flat(0x88e0e6) as unknown as typeof lamp.material
  gate.add(lamp)
  scene.add(gate)
  return doors
}

function lane(scene: T.Scene, z: number) {
  for (const y of [0.56, 1.04]) scene.add(box([6.7, 0.047, 0.047], [-0.42, y, z], 0x465a5f))
  for (const x of [-3.65, -1.52, 0.55, 2.69])
    scene.add(box([0.06, 1.07, 0.067], [x, 0.53, z], 0x415159))
  scene.add(box([7.7, 0.009, 0.063], [-0.86, 0.021, z * 0.9], 0x665c43))
}

export function checkpoint() {
  const scene = pool({
    space: 'tier-2-main-corridor',
    origin: [1, 0, 3.5],
    key: 0x78bfc7,
    floor: 0.52,
  })
  const doors = metalGate(scene)
  lane(scene, -1.78)
  lane(scene, 1.78)
  const personnel: Actor[] = [
    { id: 'babimyna', position: [-4.51, 0, -1.22], heading: Math.PI / 2 },
    { id: 'furykov', position: [-4.51, 0, 1.22], heading: Math.PI / 2 },
    { id: 'musse', position: [-3.97, 0, -2.48], heading: 1.24 },
    { id: 'bill', position: [-0.92, 0, 2.43], heading: -1.53 },
    { id: 'hanzo', position: [0.9, 0, -2.48], heading: -1.78 },
  ]
  const cast = personnel.map((guard) => {
    const model = actor(scene, guard)
    receiveLight(model.root)
    return model
  })
  pointLight(scene, { color: 0x8ce3e9, power: 19, at: [-4.55, 3.1, 0] })
  pointLight(scene, { color: 0x68a1ac, power: 6, at: [1.85, 2.47, -1.9] })
  return stage(
    scene,
    {
      camera: [5.65, 1.49, 0],
      target: [-5.18, 1.56, 0],
      lens: 26,
      track: cameraTrack(
        [
          [5.65, 1.49, 0],
          [4.55, 1.51, 0],
          [1.15, 1.53, 0],
          [-4.62, 1.53, 0.014],
        ],
        [
          [-5.18, 1.56, 0],
          [-5.2, 1.56, 0],
          [-5.28, 1.54, 0],
          [-7.45, 1.53, 0.014],
        ],
      ),
    },
    playCheckpoint(cast, doors),
  )
}

function popcorn() {
  const tub = new T.Group()
  const red = new T.MeshStandardMaterial({ color: 0x835454, roughness: 0.59 })
  tub.add(new T.Mesh(new T.CylinderGeometry(0.081, 0.062, 0.16, 24), red))
  for (let i = 0; i < 10; i++) {
    const angle = (Math.PI * i) / 5
    const stripe = box(
      [0.024, 0.146, 0.009],
      [Math.sin(angle) * 0.072, 0, Math.cos(angle) * 0.072],
      0xb8a293,
    )
    stripe.rotation.y = angle
    tub.add(stripe)
  }
  for (let i = 0; i < 13; i++) {
    const kernel = new T.Mesh(
      new T.IcosahedronGeometry(0.021, 1),
      flat(i % 3 ? 0xb5916b : 0x806e67),
    )
    const angle = i * 2.4
    const radius = 0.019 + (i % 5) * 0.012
    kernel.position.set(Math.sin(angle) * radius, 0.079 + (i % 4) * 0.007, Math.cos(angle) * radius)
    tub.add(kernel)
  }
  return tub
}

function cinemaPracticalLights(scene: T.Scene) {
  const fixtures = new BanquetDetailBuilder(T)
  for (const [index, x] of [-7, -4.1, -1.2, 1.8, 4.7].entries()) {
    dressMoviePosterLightbox({
      into: fixtures,
      at: [x, 2.08, -12.35],
      size: [0.71, 1.14],
      artColour: [0x514771, 0x53476e, 0x5c495d][index % 3],
    })
    fixtures.box([0.75, 0.036, 0.044], { at: [x, 2.66, -12.27], colour: 0xa999c1, glow: true })
  }
  scene.add(fixtures.finish('opening-cineplex-lightboxes'))
  const kiosk = new BanquetDetailBuilder(T)
  kiosk.box([2.31, 0.79, 0.28], { at: [0, 0.43, 0.07], colour: 0x4c3025 })
  kiosk.box([2.4, 0.105, 0.34], { at: [0, 0.89, 0.1], colour: 0x7d604e })
  kiosk.box([2.11, 0.94, 0.07], { at: [0, 1.45, -0.02], colour: 0xc99763, glow: true })
  kiosk.box([2.28, 0.15, 0.22], { at: [0, 2.02, 0.09], colour: 0x503b38 })
  for (const x of [-1.05, -0.39, 0.39, 1.05]) {
    kiosk.box([0.053, 1.02, 0.06], { at: [x, 1.45, 0.045], colour: 0x523b2e })
  }
  const stand = kiosk.finish('opening-cineplex-kiosk')
  stand.position.set(-1.2, 0, -11.65)
  stand.rotation.y = 1.07
  scene.add(stand)
  pointLight(scene, { color: 0xebba78, power: 3.6, at: [-0.77, 1.47, -11.1] })
}

export function cinema() {
  const scene = pool({ space: 'tier-3-cineplex-entrance-concourse', key: 0x626787, floor: 0.045 })
  for (const room of [
    'foyer-port',
    'concession',
    'screen-corridor',
    'ticket-desk',
    'foyer-starboard',
  ]) {
    scene.add(surfaces(`tier-3-cineplex-${room}`, [0, 0, 0]))
  }
  cinemaPracticalLights(scene)
  // Two close jambs give the cinema side of the door match real parallax.
  scene.add(
    box([0.16, 3.8, 0.87], [12.93, 1.71, -12.38], 0x12141e),
    box([0.16, 3.8, 0.87], [12.93, 1.71, -10.93], 0x10121d),
  )
  const snack = popcorn()
  snack.position.set(7.92, 0.8, -9.67)
  scene.add(snack)
  const magician = cinemaPerformance(scene, snack)
  receiveLight(magician.root)
  // Poster spill grazes the hair and shoulder from the far side of the seat.
  pointLight(scene, { color: 0x9875c0, power: 2.9, at: [6.8, 2.9, -8.49] })
  pointLight(scene, { color: 0x987ab3, power: 5.1, at: [7.31, 2.19, -10.03] })
  pointLight(scene, { color: 0xe2b685, power: 20, at: [-14.7, 2.8, -4.4] })
  pointLight(scene, { color: 0x665487, power: 9, at: [0, 2.8, -5.7] })
  return stage(
    scene,
    {
      camera: [13.71, 1.53, -11.65],
      target: [11.12, 1.53, -11.6],
      lens: 35,
      track: cameraTrack(
        [
          [13.71, 1.53, -11.65],
          [12.68, 1.4, -11.68],
          [10.74, 1.43, -11.44],
          [10.43, 1.39, -11.34],
        ],
        [
          [11.12, 1.53, -11.6],
          [7.43, 1.31, -10.21],
          [7.49, 1.34, -9.94],
          [7.81, 1.29, -9.99],
        ],
      ),
    },
    magician.update,
  )
}
