import * as T from 'three'
import { casinoStage, seated } from '../fighting-tserriednich-hisoka/casino'
import { podCabinStage } from '../without-you-opening/podFarewellSet'
import { reachHumanLimb } from '$lib/tour/humanLimbReach'
import { humanHandRig } from '$lib/tour/humanHandRig'
import { PAIN_PACKER_JOINTS } from '$lib/tour/painPackerModel'
import { PAIN_PACKER_ENTRY_FRAMES } from '$lib/fighting/feitanPresentation'
import { createPainPackerConjuration } from '$lib/fighting/painPackerConjuration'
import { createPainPackerReveal } from '$lib/fighting/painPackerReveal'
import { syncPainPackerRig } from '$lib/fighting/painPackerRig'
import { createVisitHatsuModel } from '$lib/fighting/visitHatsuModel'
import { actor, box, cameraTrack, flat, interior, pointLight, receiveLight, stage } from './stage'
import type { Point } from '../kakin-princes/shots'
import { handMatch, handView, reachingHand } from './suiteOpening'
import { refectoryDiners } from './refectoryDiners'

const bronze = new T.MeshStandardMaterial({ color: 0x997345, metalness: 0.7, roughness: 0.38 })

const ease = T.MathUtils.smoothstep

function dimKey(scene: T.Scene, intensity: number) {
  const key = scene.children.find((part) => part instanceof T.DirectionalLight)!
  key.intensity = intensity
}

function step(model: ReturnType<typeof actor>, amount: number) {
  for (const [index, side] of ['left', 'right'].entries()) {
    const swing = index ? -amount : amount
    const hip = model.root.getObjectByName(`hip-${side}`)!
    const knee = model.root.getObjectByName(`knee-${side}`)!
    hip.rotation.x += 0.39 * swing
    knee.rotation.x += 0.43 * Math.max(0, -swing)
  }
}

export function lowerDeck() {
  const scene = interior({
    space: 'tier-4-general-area-east-corridor',
    origin: [0, 0, 15],
    color: 0x749d81,
    darkness: 0.27,
  })
  dimKey(scene, 0.59)
  const hinrigh = actor(scene, {
    id: 'hinrigh-biganduffno',
    position: [-0.8, 0, -2.35],
    heading: 0.35,
  })
  const wang = actor(scene, { id: 'keni-wang', position: [1.01, 0, -2.8], heading: -0.5 })
  const zakuro = actor(scene, { id: 'zakuro-custard', position: [-1.12, 0, -3.72], heading: 0.26 })
  const cast = [hinrigh, wang, zakuro]
  cast.forEach(({ root }) => receiveLight(root))
  for (let i = 0; i < 5; i++) {
    scene.add(box([3.65, (i + 1) * 0.108, 0.34], [0, (i + 1) * 0.054, 0.15 - i * 0.34], 0x34433f))
    scene.add(box([3.57, 0.019, 0.022], [0, (i + 1) * 0.108, 0.31 - i * 0.34], 0x637b73))
  }
  scene.add(box([3.65, 0.54, 4.65], [0, 0.27, -3.7], 0x303f3c))
  pointLight(scene, { color: 0x96ba9d, power: 11, at: [0.02, 2.67, -2.12] })
  pointLight(scene, { color: 0xb5ab7d, power: 5, at: [0.11, 2.45, -5.4] })
  return stage(
    scene,
    {
      camera: [-0.27, 0.72, 4.15],
      target: [0, 1.62, -2.7],
      lens: 35,
      track: cameraTrack(
        [
          [-0.27, 0.72, 4.15],
          [-0.38, 0.87, 3.18],
          [-0.15, 1.12, 1.86],
        ],
        [
          [0, 1.62, -2.7],
          [-0.06, 1.68, -2.69],
          [0.01, 1.71, -2.68],
        ],
      ),
    },
    (time) => {
      cast.forEach((model) => {
        model.update(time)
        model.root.position.y = 0.54
      })
      const approach = ease(time, 0.36, 2.25)
      hinrigh.root.position.set(-1.3 + 0.81 * approach, 0.54, -2.65 + 0.31 * approach)
      wang.root.position.set(1.25 - 0.74 * approach, 0.54, -2.91 + 0.34 * approach)
      hinrigh.root.rotation.y = 1.2 + 0.11 * approach
      wang.root.rotation.y = -0.95 - 0.25 * approach
      const pace = Math.sin(approach * Math.PI * 3) * Math.sin(approach * Math.PI)
      step(hinrigh, pace)
      step(wang, -pace)
      hinrigh.head.rotation.x += 0.29 * ease(time, 2.15, 2.91)
      wang.head.rotation.y -= 0.15 * ease(time, 2.51, 3.15)
      zakuro.head.rotation.y += 0.23 * ease(time, 2.1, 3.2)
      const reach = ease(time, 1.82, 2.78)
      meetHands(hinrigh, { side: 'right', amount: reach })
      meetHands(wang, { side: 'left', amount: reach })
    },
  )
}

function meetHands(
  model: ReturnType<typeof actor>,
  options: { side: 'left' | 'right'; amount: number },
) {
  const { side, amount } = options
  const root = model.root.getObjectByName(`shoulder-${side}`)!
  const hinge = model.root.getObjectByName(`elbow-${side}`)!
  const end = model.root.getObjectByName(`hand-${side}`)!
  const sign = side === 'right' ? -1 : 1
  reachHumanLimb({ root, hinge, end }, new T.Vector3(sign * 0.049, 1.59, -2.19), {
    pole: new T.Vector3(sign * 0.43, 1.25, -2.31),
    weight: amount,
  })
  humanHandRig(end)?.pose('fist', 0.63 * amount)
}

const diningOrigin: Point = [29.5, 0, 25]

function refectory(reveal = false) {
  const scene = interior({
    space: 'tier-5-central-dining-hall',
    origin: diningOrigin,
    color: 0xaab4a0,
    darkness: 0.45,
  })
  scene.fog = new T.FogExp2(0x151b20, 0.016)
  dimKey(scene, reveal ? 0.26 : 0.75)
  const chrollo = actor(scene, {
    id: 'chrollo-lucilfer',
    position: [-0.62, 0, 0.58],
    heading: 2.89,
  })
  const machi = actor(scene, {
    id: 'machi-komacine',
    position: reveal ? [-1.76, 0, 1.63] : [-1.76, 0, 0.72],
    heading: 2.51,
  })
  const shizuku = actor(scene, { id: 'shizuku-murasaki', position: [0.64, 0, 1.03], heading: -2.7 })
  const feitan = actor(scene, {
    id: 'feitan-portor',
    position: reveal ? [1.73, 0, 1.93] : [1.73, 0, 0.52],
    heading: -2.67,
  })
  chrollo.root.traverse((part) => {
    if (part.name.startsWith('chrollo-coat-cross-')) {
      part.scale.x *= 0.94
      part.scale.z *= 0.86
    }
  })
  const machiScalp = new T.Mesh(
    new T.SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
    new T.MeshStandardMaterial({ color: 0xbb769c, roughness: 0.86 }),
  )
  machiScalp.scale.set(0.167, 0.132, 0.156)
  machiScalp.position.set(0, 0.062, -0.009)
  machi.head.add(machiScalp)
  const cast = [chrollo, machi, shizuku, feitan]
  cast.forEach(({ root }) => receiveLight(root))
  for (const z of [-8, 0.6, 8]) {
    pointLight(scene, {
      color: z < 0 ? 0x9caeaa : 0xe9bb88,
      power: reveal ? 12 : 34,
      at: [0.5, 5.2, z],
    })
  }
  pointLight(scene, { color: 0xa5bcaf, power: reveal ? 2 : 6.3, at: [-1.2, 2.2, -0.56] })
  const signal = new T.PointLight(0xebbd86, 0, 5, 1.6)
  if (reveal) scene.add(signal)
  return {
    scene,
    cast,
    update(t: number) {
      cast.forEach((member) => member.update(t))
      const cue = reveal ? ease(t, 1.22, 1.42) : ease(t, 0.36, 1.9)
      signal.position.set(-2.85 + 4.93 * ease(t, 0.08, 3.18), 1.12, -0.23)
      signal.intensity =
        2.4 + 8.4 * ease(t, 0.54, 1.44) + 10.1 * ease(t, 1.32, 1.42) * (1 - ease(t, 1.47, 2.31))
      chrollo.root.getObjectByName('torso')!.rotation.y += 0.15 * cue
      machi.root.getObjectByName('torso')!.rotation.y -= 0.13 * cue
      chrollo.head.rotation.y += 0.34 * cue
      chrollo.head.rotation.x += 0.11 - 0.21 * cue
      machi.head.rotation.y -= 0.34 * cue
      shizuku.head.rotation.y += 0.22 * cue
    },
  }
}

export function refectoryReveal() {
  const set = refectory(true)
  const eat = refectoryDiners(set.scene, diningOrigin)
  const [chrollo, machi, shizuku, feitan] = set.cast
  // The facing benches bound the central aisle at z = 0.39 and z = 1.61.
  const anchors = [
    [-0.71, 0, 0.75],
    [-1.94, 0, 1.17],
    [0.84, 0, 1.17],
    [1.99, 0, 1.05],
  ] satisfies Point[]
  for (const [index, name] of ['chrollo', 'machi', 'shizuku', 'feitan'].entries()) {
    set.cast[index].root.name = `refectory-reveal-${name}`
  }
  const ambient = set.scene.children.find((part) => part instanceof T.HemisphereLight)
  if (ambient) ambient.intensity = 0.16
  const shadeMaterial = new T.MeshStandardMaterial({ color: 0x4d5451, roughness: 0.55 })
  const diffuserMaterial = new T.MeshBasicMaterial({ color: 0xb7a58d })
  for (const [x, z] of [
    [-2.95, 4.1],
    [1.73, 4.1],
    [-2.95, 7.3],
    [1.73, 7.3],
  ]) {
    const shade = new T.Mesh(new T.CylinderGeometry(0.095, 0.26, 0.14, 16, 1, true), shadeMaterial)
    const diffuser = new T.Mesh(new T.CircleGeometry(0.252, 16), diffuserMaterial)
    shade.position.set(x, 2.97, z)
    diffuser.position.set(x, 2.905, z)
    diffuser.rotation.x = Math.PI / 2
    const down = new T.SpotLight(0xe8c59d, 6.3, 5, 0.57, 0.76, 1.6)
    down.position.set(x, 2.91, z)
    down.target.position.set(x, 0.69, z)
    set.scene.add(shade, diffuser, down, down.target)
  }
  const portrait = new T.SpotLight(0xffdfb1, 9.7, 12, 0.44, 0.8, 1.65)
  portrait.position.set(-1.12, 3.2, -1.65)
  portrait.target.position.set(-0.49, 1.28, 0.87)
  const edge = new T.PointLight(0x758cb3, 8, 8, 1.7)
  edge.position.set(1.05, 2.5, 2.3)
  const nearTable = new T.PointLight(0xbc9e7a, 2.7, 3.2, 1.5)
  nearTable.position.set(-1.75, 0.81, -0.02)
  set.scene.add(portrait, portrait.target, edge, nearTable)
  const painPacker = refectoryPainPacker(set.scene, feitan)
  const track = cameraTrack(
    [
      [-2.15, 1.43, -2.39],
      [-1.47, 1.44, -2.32],
      [-0.69, 1.54, -1.97],
      [-0.51, 1.66, -1.77],
    ],
    [
      [-0.18, 1.26, 1.07],
      [-0.32, 1.37, 0.91],
      [-0.11, 1.34, 0.92],
      [-0.34, 1.22, 0.78],
    ],
  )
  return stage(
    set.scene,
    { camera: [-2.15, 1.43, -2.39], target: [-0.18, 1.26, 1.07], lens: 42, track },
    (t) => {
      eat(2.7 + t)
      set.update(t)
      set.cast.forEach(({ root }, index) => {
        root.position.set(...anchors[index])
      })
      const notice = ease(t, 0.73, 1.21) * (1 - 0.82 * ease(t, 2.18, 3.23))
      machi.head.rotation.y += 0.18 * notice
      shizuku.head.rotation.x += 0.12 * ease(t, 1.25, 1.87)
      shizuku.head.rotation.y += 0.14 * ease(t, 1.66, 2.46)
      feitan.head.rotation.y -= 0.25 * ease(t, 2.71, 3.42)
      const contact = ease(t, 1.52, 2.28)
      const to = track(T.MathUtils.clamp(t / (103 / 24), 0, 1)).at
      const local = chrollo.head.parent!.worldToLocal(to)
      local.sub(chrollo.head.position)
      chrollo.head.rotation.y = T.MathUtils.lerp(
        chrollo.head.rotation.y,
        Math.atan2(local.x, local.z),
        contact,
      )
      chrollo.head.rotation.x = T.MathUtils.lerp(chrollo.head.rotation.x, -0.035, contact)
      portrait.intensity = 9.7 + 4.5 * contact
      edge.intensity = 6.4 + 1.6 * notice
      painPacker(t)
    },
  )
}

function refectoryPainPacker(scene: T.Scene, feitan: ReturnType<typeof actor>) {
  const outfit = createVisitHatsuModel(T, { model: 'pain-packer', joints: PAIN_PACKER_JOINTS })
  outfit.body.position.set(0, 0, 0)
  outfit.root.name = 'refectory-pain-packer-armour'
  feitan.root.add(outfit.root)
  receiveLight(outfit.root)
  const reveal = createPainPackerReveal(outfit)
  const conjuration = createPainPackerConjuration(T)
  const heat = new T.SpotLight(0xff754b, 0, 5, 0.54, 0.81, 1.4)
  heat.position.set(3.37, 2.4, -0.22)
  scene.add(conjuration.root, heat, heat.target)
  const shoulder = feitan.root.getObjectByName('shoulder-right')!
  const elbow = feitan.root.getObjectByName('elbow-right')!
  const fist = feitan.root.getObjectByName('hand-right')!
  const suitStart = 0.43
  const deploymentFramesPerSecond = 21.7
  return (time: number) => {
    const active = time >= suitStart
    const age = Math.max(0, (time - suitStart) * deploymentFramesPerSecond)
    const entry = active && age < PAIN_PACKER_ENTRY_FRAMES ? age : null
    const gather = ease(time, 0.18, 0.85) * (1 - 0.75 * ease(time, 2.57, 3.5))
    feitan.head.rotation.x += 0.13 * gather
    const handTarget = feitan.root.localToWorld(new T.Vector3(0.14, 1.06, 0.21))
    const pole = feitan.root.localToWorld(new T.Vector3(0.43, 0.93, 0.14))
    reachHumanLimb({ root: shoulder, hinge: elbow, end: fist }, handTarget, {
      pole,
      weight: gather,
    })
    humanHandRig(fist)?.pose('fist', gather)
    outfit.root.visible = active
    syncPainPackerRig({ THREE: T, outfit, figure: feitan.root, active, reveal: reveal.sync(entry) })
    const contraction = conjuration.sync(entry, false)
    conjuration.root.position.copy(feitan.root.position)
    conjuration.root.scale.setScalar(0.84 * contraction)
    heat.target.position.copy(feitan.root.position).add(new T.Vector3(0, 1.2, 0))
    heat.intensity = 22 * gather + 3.4 * ease(time, suitStart, 2.19)
  }
}

export function chrolloAboard() {
  const set = refectory()
  return stage(
    set.scene,
    {
      camera: [-1.83, 1.54, -1.93],
      target: [-0.58, 1.38, 0.52],
      lens: 31,
      track: cameraTrack(
        [
          [-1.83, 1.54, -1.93],
          [-1.3, 1.51, -2.24],
          [-0.93, 1.47, -2.17],
        ],
        [
          [-0.58, 1.38, 0.52],
          [-0.52, 1.44, 0.62],
          [-0.49, 1.49, 0.61],
        ],
      ),
    },
    set.update,
  )
}

export function refectoryWide() {
  const set = refectory()
  const eat = refectoryDiners(set.scene, diningOrigin)
  return stage(
    set.scene,
    { camera: [-2.65, 5.32, -11.9], target: [0, 1.65, 2.0], lens: 58, move: [0.41, 0.31, -0.36] },
    (t) => {
      set.update(t + 2.7)
      eat(t + 2.7)
    },
  )
}

function reachTwin(model: ReturnType<typeof actor>, side: 'left' | 'right', amount: number) {
  const end = model.root.getObjectByName(`hand-${side}`)!
  const root = model.root.getObjectByName(`shoulder-${side}`)!
  const hinge = model.root.getObjectByName(`elbow-${side}`)!
  const sign = side === 'right' ? -1 : 1
  reachHumanLimb({ root, hinge, end }, new T.Vector3(sign * 0.036, 0.96, -1.12), {
    pole: new T.Vector3(sign * 0.43, 0.69, -1.49),
    weight: amount,
  })
  humanHandRig(end)?.pose('book', 0.6 * amount)
}

export function lifeboat() {
  const set = podCabinStage(true)
  set.lights.fill.intensity = 0.42
  set.lights.pendant.color.setHex(0x9caed4)
  set.lights.pendant.intensity = 4.6
  set.lights.dock.intensity = 0.72
  const kacho = actor(set.scene, {
    id: 'prince-kacho',
    position: [-0.44, 0, -1.42],
    heading: 0.54,
    royalCostume: 'twins-banquet',
  })
  const fugetsu = actor(set.scene, {
    id: 'prince-fugetsu',
    position: [0.44, 0, -1.42],
    heading: -0.54,
    royalCostume: 'twins-banquet',
  })
  receiveLight(kacho.root)
  receiveLight(fugetsu.root)
  return stage(
    set.scene,
    {
      camera: [0.12, 1.47, 0.17],
      target: [0, 1.37, -1.78],
      lens: 39,
      track: cameraTrack(
        [
          [0.12, 1.47, 0.17],
          [-0.07, 1.49, -0.03],
          [-0.18, 1.26, -0.33],
        ],
        [
          [0, 1.37, -1.78],
          [0, 1.3, -1.68],
          [-0.06, 1.07, -1.37],
        ],
      ),
    },
    (time) => {
      kacho.update(time)
      fugetsu.update(time)
      const reach = 0.22 + 0.78 * ease(time, 0.56, 2.51)
      reachTwin(kacho, 'right', reach)
      reachTwin(fugetsu, 'left', reach)
      kacho.head.rotation.y += 0.38 * reach
      fugetsu.head.rotation.y -= 0.34 * reach
      const seal = ease(time, 1.12, 3.35)
      set.hatch.pose(0.27 * (1 - seal))
      set.lights.dock.intensity = 0.72 + 1.2 * (1 - seal)
    },
  )
}

export function podHands() {
  const set = podCabinStage(true)
  set.hatch.pose(0.048)
  set.lights.fill.intensity = 0.28
  set.lights.pendant.color.setHex(0x719cb8)
  set.lights.pendant.intensity = 3.8
  const left = actor(set.scene, {
    id: 'prince-kacho',
    position: [-0.57, 0, -1.47],
    heading: 0.32,
    royalCostume: 'twins-banquet',
  })
  const right = actor(set.scene, {
    id: 'prince-fugetsu',
    position: [0.57, 0, -1.47],
    heading: -0.32,
    royalCostume: 'twins-banquet',
  })
  receiveLight(left.root)
  receiveLight(right.root)
  const hands = [reachingHand(), reachingHand(), reachingHand()]
  set.scene.add(...hands.map(({ root }) => root))
  const end = new T.Vector3(...handMatch.at)
  const start = new T.Vector3(-0.44, 0.55, -0.25)
  return stage(set.scene, handView, (t) => {
    const take = ease(t, 0.02, 0.64)
    left.update(t)
    right.update(t)
    reachTwin(left, 'right', 1)
    reachTwin(right, 'left', 1)
    left.head.rotation.x -= take * 0.26
    right.head.rotation.x -= take * 0.26
    hands.forEach((hand, index) => {
      const advance = ease(t, 0.055 * index, 0.68)
      hand.root.position.copy(start).lerp(end, advance)
      hand.root.position.x += [0, 0.54, -0.55][index]
      hand.root.position.z -= index * 0.55
      hand.root.rotation.set(0, 0, handMatch.angle - index * 1.02)
      hand.curl(handMatch.curl + (1 - advance) * 0.22)
    })
  })
}

export function casino() {
  const set = casinoStage()
  for (const hidden of [set.prince, set.image, set.hisoka, ...set.patrol])
    hidden.root.visible = false
  set.ball.visible = false
  seated(set.player, 0)
  const eye = set.player.rig.head.getWorldPosition(new T.Vector3())
  const prop = new T.Mesh(new T.CylinderGeometry(0.061, 0.061, 0.013, 32), bronze)
  prop.position.copy(eye).add(new T.Vector3(0.13, -0.39, 0.38))
  set.scene.add(prop)
  pointLight(set.scene, {
    color: 0xb471d7,
    power: 12,
    at: [eye.x - 0.5, eye.y + 0.3, eye.z + 0.58],
  })
  return stage(
    set.scene,
    {
      camera: [eye.x - 0.58, eye.y + 0.29, eye.z + 0.75],
      target: [eye.x + 0.01, eye.y - 0.075, eye.z + 0.03],
      lens: 39,
      move: [0.09, 0.015, -0.07],
    },
    (t) => {
      seated(set.player, t * 0.69)
      prop.rotation.z = 0.08 * Math.sin(t * 7)
    },
  )
}

export function burials() {
  const scene = interior({
    space: 'tier-1-princes-burial-chamber-rotunda',
    origin: [52, 0, 25.48],
    color: 0xde8c66,
  })
  scene.fog = null
  const ceiling = new T.Plane(new T.Vector3(0, -1, 0), 4.3)
  scene.traverse((part) => {
    if (!(part instanceof T.Mesh)) return
    for (const material of Array.isArray(part.material) ? part.material : [part.material]) {
      material.clippingPlanes = [ceiling]
    }
  })
  const amber = new T.PointLight(0xea9973, 82, 32, 1.3)
  amber.position.set(0, 4.2, 0)
  scene.add(amber)
  return stage(
    scene,
    {
      camera: [0, 30.4, 0],
      target: [0, 0, 0],
      lens: 40,
      up: [0, 0, -1],
      move: [0, -0.48, 0],
    },
    (time) => {
      amber.intensity = 72 - 21 * ease(time, 0.25, 1.09) - 13 * ease(time, 2.71, 3.2)
    },
  )
}
