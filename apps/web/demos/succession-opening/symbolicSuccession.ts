import * as T from 'three'
import { ANSWER_CARD_STOCK, cardFaceSvg } from '$lib/tour/cardArt'
import type { CardFace } from '$lib/tour/morena'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { filmActor } from '../fighting-tserriednich-hisoka/actors'
import { skull } from './scarletCollection'
import { box, cameraTrack, flat, receiveLight, stage, type CameraMark } from './stage'

const ease = T.MathUtils.smoothstep
const cardMaps = new Map<CardFace, T.Texture>()

function emblemCard(face: CardFace) {
  let map = cardMaps.get(face)
  if (!map) {
    map = new T.TextureLoader().load(cardFaceSvg(face, '#301a26'))
    map.colorSpace = T.SRGBColorSpace
    cardMaps.set(face, map)
  }
  const card = new T.Group()
  card.add(
    box(
      [0.245, 0.343, 0.009],
      [0, 0, 0],
      new T.Color(ANSWER_CARD_STOCK[face] ?? '#cec2ae').getHex(),
    ),
  )
  const geometry = new T.PlaneGeometry(0.226, 0.321)
  const ink = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
  for (const sign of [-1, 1]) {
    const mark = new T.Mesh(geometry, ink)
    mark.position.z = 0.005 * sign
    mark.rotation.y = sign < 0 ? Math.PI : 0
    card.add(mark)
  }
  return card
}

function darkStage(options: { background: number; key: number; rim: number }) {
  const scene = new T.Scene()
  scene.background = new T.Color(options.background)
  scene.fog = new T.FogExp2(options.background, 0.055)
  const key = new T.DirectionalLight(options.key, 2.45)
  key.position.set(-1.3, 2.9, 2.68)
  const rim = new T.DirectionalLight(options.rim, 1.75)
  rim.position.set(1.0, 0.4, -1.6)
  scene.add(key, rim, new T.HemisphereLight(0xc0adbb, 0x201624, 0.29))
  return scene
}

function cardAtLens(card: T.Group, view: CameraMark, offset: T.Vector2) {
  const front = view.aim.clone().sub(view.at).normalize()
  const right = front
    .clone()
    .cross(new T.Vector3(0, 1, 0))
    .normalize()
  const up = right.clone().cross(front)
  card.position.copy(view.at).addScaledVector(front, 0.56)
  card.position.addScaledVector(right, offset.x).addScaledVector(up, offset.y)
  card.lookAt(view.at.clone().addScaledVector(right, offset.x))
}

export const skullSeconds = 2.5
export const morenaSeconds = 2.5

export function skullCards() {
  const scene = darkStage({ background: 0x130c12, key: 0xffc19b, rim: 0x8b2f48 })
  const head = skull([0, 0.89, 0])
  scene.add(head)
  const cards = (['yes', 'no', 'back', 'joker', 'x', 'price'] satisfies CardFace[]).map(emblemCard)
  cards.forEach((card) => scene.add(card))
  const seal = emblemCard('yes')
  seal.visible = false
  scene.add(seal)
  const track = cameraTrack(
    [
      [-1.6, 1.52, 2.15],
      [-0.88, 1.12, 1.55],
      [0.27, 1.08, 1.32],
      [0.68, 0.92, 1.38],
    ],
    [
      [0.08, 0.9, 0],
      [0.04, 0.89, 0],
      [0, 0.9, 0],
      [0.09, 0.9, 0],
    ],
  )
  return stage(
    scene,
    { camera: [-1.6, 1.52, 2.15], target: [0, 0.89, 0], lens: 38, track },
    (t) => {
      head.rotation.y = -0.46 + 0.72 * ease(t, 0, 2)
      cards.forEach((card, index) => {
        const angle = (index * Math.PI) / 3 + t * 1.38
        const radius = 0.74 + (0.19 * index) / cards.length
        card.position.set(
          Math.sin(angle) * radius,
          0.91 + 0.25 * Math.sin(angle * 2 + 0.4),
          Math.cos(angle) * radius,
        )
        card.rotation.set(
          0.27 * Math.cos(angle),
          0.92 * Math.sin(angle + t * 1.1),
          -0.29 * Math.sin(angle),
        )
      })
      const wipe = ease(t, skullSeconds - 0.55, skullSeconds - 1 / 24)
      seal.visible = wipe > 0
      seal.scale.setScalar(1.06)
      cardAtLens(
        seal,
        track(t / (skullSeconds - 1 / 24)),
        new T.Vector2(T.MathUtils.lerp(0.84, 0, wipe), 0),
      )
    },
  )
}

export function morenaFaces() {
  const scene = darkStage({ background: 0x170b14, key: 0xf2cec1, rim: 0x9a395f })
  const morena = filmActor('morena-prudo', scene, { room: 'opening-contagion' })
  const borksen = filmActor('borksen', scene, { room: 'opening-contagion' })
  morena.play(0)
  borksen.play(0)
  const y = morena.rig.head.getWorldPosition(new T.Vector3()).y
  const difference = y - borksen.rig.head.getWorldPosition(new T.Vector3()).y
  receiveLight(morena.root)
  receiveLight(borksen.root)
  const seal = emblemCard('yes')
  seal.scale.setScalar(1.06)
  scene.add(seal)
  const track = cameraTrack(
    [
      [0.08, y - 0.21, 1.49],
      [0.02, y - 0.035, 1.31],
      [-0.09, y + 0.065, 1.08],
    ],
    [
      [0, y - 0.04, 0],
      [0, y - 0.04, 0],
      [0, y - 0.055, 0],
    ],
  )
  return stage(scene, { camera: [0, y, 1.49], target: [0, y - 0.04, 0], lens: 38, track }, (t) => {
    const lean = ease(t, 0.37, 2.38)
    const gap = T.MathUtils.lerp(0.46, 0.149, lean)
    morena.root.position.set(-gap, 0, 0)
    borksen.root.position.set(gap, difference - 0.022 * lean, 0.008)
    morena.root.rotation.y = 0.96 + 0.42 * lean
    borksen.root.rotation.y = -0.91 - 0.46 * lean
    morena.rig.head.rotation.z = -0.09 - 0.16 * lean
    borksen.rig.head.rotation.z = -0.04 + 0.11 * lean
    morena.face(t, { eye: 0.68 - 0.56 * lean, smile: 0.21, mouthPress: 0.1 })
    borksen.face(t, { eye: 0.88 - 0.59 * lean, brow: 0.11, jaw: 0.06 + lean * 0.12 })
    const departure = ease(t, 0, 0.45)
    seal.visible = departure < 1
    cardAtLens(
      seal,
      track(t / (morenaSeconds - 1 / 24)),
      new T.Vector2(-0.88 * departure, -0.19 * departure),
    )
  })
}

function casketOutline(inset = 0) {
  const bevel = 0.14 - inset * 0.25
  const halfWidth = 0.435 - inset
  const halfLength = 1.075 - inset
  return [
    [-halfWidth + bevel, -halfLength],
    [halfWidth - bevel, -halfLength],
    [halfWidth, -halfLength + bevel],
    [halfWidth, halfLength - bevel],
    [halfWidth - bevel, halfLength],
    [-halfWidth + bevel, halfLength],
    [-halfWidth, halfLength - bevel],
    [-halfWidth, -halfLength + bevel],
    [-halfWidth + bevel, -halfLength],
  ].map(([x, z]) => new T.Vector2(x, z))
}

function casketLid() {
  const casket = new T.Group()
  const body = new T.Mesh(
    new T.ExtrudeGeometry(new T.Shape(casketOutline()), {
      depth: 0.33,
      bevelSize: 0.023,
      bevelThickness: 0.023,
      bevelSegments: 3,
    }),
    new T.MeshStandardMaterial({ color: 0x301c24, metalness: 0.27, roughness: 0.32 }),
  )
  body.rotation.x = -Math.PI / 2
  body.position.y = -0.215
  casket.add(body)
  for (const [inset, y, radius] of [
    [0.019, 0.137, 0.009],
    [0.059, 0.139, 0.0038],
  ]) {
    const route = casketOutline(inset).map(({ x, y: z }) => new T.Vector3(x, y, z))
    const path = new T.CurvePath<T.Vector3>()
    route.slice(1).forEach((point, index) => path.add(new T.LineCurve3(route[index], point)))
    casket.add(new T.Mesh(new T.TubeGeometry(path, 96, radius, 5), flat(0x9f7756)))
  }
  const brass = new T.MeshStandardMaterial({ color: 0xa57c45, roughness: 0.33, metalness: 0.45 })
  for (let petal = 0; petal < 16; petal++) {
    const angle = (Math.PI * petal) / 8
    const leaf = new T.Mesh(new T.SphereGeometry(1, 9, 6), brass)
    leaf.scale.set(0.023, 0.007, 0.071)
    leaf.rotation.y = angle
    leaf.position.set(0.091 * Math.sin(angle), 0.145, 0.091 * Math.cos(angle))
    casket.add(leaf)
  }
  return casket
}

export function halkenburgCasket() {
  const scene = darkStage({ background: 0x0d1119, key: 0xefbd96, rim: 0x759ec7 })
  scene.fog = new T.FogExp2(0x10121a, 0.1)
  const cortege = new T.Group()
  scene.children.forEach((light) => {
    if (light instanceof T.DirectionalLight) light.intensity *= 0.45
  })
  const beacon = new T.SpotLight(0xffc991, 21, 14, 0.49, 0.8, 1.9)
  beacon.position.set(-0.2, 4.1, 1.36)
  beacon.target = cortege
  scene.add(beacon)
  const casket = casketLid()
  casket.position.y = 1.03
  cortege.add(casket)
  scene.add(cortege, box([12, 0.04, 30], [0, -0.04, 0], 0x171a20))
  const bearers = [
    [-0.57, -0.78],
    [0.57, -0.78],
    [-0.57, 0.65],
    [0.57, 0.65],
    [-0.82, -2.13],
    [0.82, -2.13],
  ].map(([x, z], index) => {
    const model = filmActor('royal-army-soldier', scene, {
      room: 'opening-procession',
      extra: 'bearer-' + index,
      guard: true,
    })
    model.root.position.set(x, 0, z)
    receiveLight(model.root)
    cortege.add(model.root)
    return model
  })
  for (let i = 0; i < 10; i++) {
    const z = 2.5 - i * 1.7
    for (const x of [-1.95, 1.95]) {
      scene.add(box([0.31, 3.3, 0.35], [x, 1.52, z], 0x222632))
      const lamp = box([0.07, 0.59, 0.038], [x * 0.902, 2.32, z], 0x94684c)
      lamp.material.emissive.setHex(0x925638)
      lamp.material.emissiveIntensity = 0.72
      scene.add(lamp)
    }
  }
  const route = cameraTrack(
    [
      [0.04, 1.76, 0.61],
      [0.2, 1.94, 1.71],
      [0.73, 2.51, 3.42],
      [1.32, 3.2, 5.05],
    ],
    [
      [0, 1.17, 0.09],
      [0, 1.13, 0.2],
      [0, 1.08, 0.39],
      [0, 1.03, 0.58],
    ],
  )
  const track = (progress: number) => route(ease(progress, 0.08, 1))
  return stage(
    scene,
    { camera: [0.04, 1.76, 0.61], target: [0, 1.17, 0.09], lens: 39, track },
    (t) => {
      cortege.position.z = 0.24 * t
      casket.position.y = 1.03 + 0.011 * Math.sin(t * 11)
      bearers.forEach((model, index) => {
        const sign = index % 2 ? 1 : -1
        model.play(t + 0.28 * (index % 2), 'walk', (rig) => {
          rig.head.rotation.x += 0.1
        })
        const arm = sign === -1 ? 1 : 0
        const wrist = new T.Vector3(
          sign * 0.44,
          casket.position.y - 0.09,
          model.root.position.z + 0.19,
        )
        cortege.localToWorld(wrist)
        reachHumanLimb(
          {
            root: model.rig.arms[arm],
            hinge: model.joints.elbows[arm],
            end: model.joints.hands[arm],
          },
          wrist,
          {
            weight: index < 4 ? 1 : 0,
            pole: wrist.clone().add(new T.Vector3(sign * 0.42, -0.45, 0)),
          },
        )
      })
    },
  )
}
