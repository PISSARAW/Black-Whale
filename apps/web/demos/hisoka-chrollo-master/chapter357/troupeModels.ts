import * as T from 'three'
import { buildHumanFigure, type HumanLook } from '$filmTour/tour/humanFigure'
import { humanAnimationRig, type AnimatedHuman } from '$filmTour/tour/humanAnimation'
import { humanProfile, type HumanProfile } from '$filmTour/tour/humanProfiles'
import { mangaChestSurface } from '$filmTour/tour/mangaBody'
import { kurapikaSurfacePanel, type Point3 } from '$filmTour/tour/kurapikaGeometry'
import { filmJoints } from '../filmCast'
import { flat } from '../../../src/lib/scenery/arena/set'
import { kortopiHair, machiHair, shalnarkHair } from './troupeHair'

type Troupe357 = 'machi' | 'shalnark' | 'kortopi'
type HairMotion = (seconds: number, walking: boolean) => void

const costume: Partial<Record<Troupe357, Partial<HumanProfile>>> = {
  shalnark: {
    likeness: 'shalnark',
    build: 'slim',
    height: 0.99,
    shoulders: 1.03,
    face: 'round',
    faceFeatures: { eyes: 'round', cheek: 0.161, jaw: 0.093, chin: 0.189, brow: 0.78 },
    expression: 'neutral',
    skin: 0xf0c59f,
    hair: 0xd49951,
    hairStyle: 'shaved',
    clothing: 'civilian',
    jacket: 0x823345,
    shirt: 0x823345,
    trousers: 0x535064,
    accent: 0xc3add7,
  },
  kortopi: {
    likeness: 'kortopi',
    build: 'slim',
    height: 0.735,
    shoulders: 0.94,
    face: 'narrow',
    faceFeatures: { eyes: 'round', cheek: 0.147, jaw: 0.071, chin: 0.201, brow: 0.67 },
    expression: 'neutral',
    skin: 0xe0c9b0,
    hair: 0x77848b,
    hairStyle: 'shaved',
    clothing: 'civilian',
    jacket: 0x475d70,
    shirt: 0x475d70,
    trousers: 0x373749,
    accent: 0x787084,
  },
}

interface Dressing {
  rig: AnimatedHuman
  profile: HumanProfile
  figure: T.Object3D
}

function dyeIris(head: T.Object3D, colour: number) {
  for (const side of ['left', 'right']) {
    const iris = head.getObjectByName(`face-eye-${side}`)?.getObjectByName('eye-pupil')
    if (!(iris instanceof T.Mesh)) continue
    iris.material = flat(colour)
    const pupil = new T.Mesh(new T.CircleGeometry(0.009, 16), flat(0x242130))
    pupil.position.set(0.001, -0.001, 0.0007)
    iris.add(pupil)
  }
}

function chestPanel(dress: Dressing, mark: { points: Point3[]; colour: number; name: string }) {
  const { rig, profile } = dress
  const geometry = kurapikaSurfacePanel(T, {
    points: mark.points,
    depth: (x, y) => mangaChestSurface(profile, x, y) + 0.006,
  }).translate(0, -rig.torso.position.y, 0)
  const material = flat(mark.colour).clone()
  material.side = T.DoubleSide
  const panel = new T.Mesh(geometry, material)
  panel.name = mark.name
  rig.torso.add(panel)
}

function bareArm(arm: T.Group, skin: T.MeshBasicMaterial) {
  const [upper, elbow, cap] = arm.children
  for (const part of [upper, elbow.children[0], cap]) {
    const fill = part?.children[1]
    if (fill instanceof T.Mesh) fill.material = skin
  }
  const cuff = elbow.getObjectByName('sleeve-cuff')
  if (cuff) cuff.visible = false
}

function shalnarkVest(dress: Dressing) {
  const { rig, profile } = dress
  for (const side of [-1, 1]) {
    chestPanel(dress, {
      points: [
        [side * 0.023, 1.275, 0],
        [side * 0.052, 1.288, 0],
        [side * 0.047, 1.054, 0],
        [side * 0.02, 1.047, 0],
      ],
      colour: 0xc7b8d4,
      name: 'shalnark-vest-pocket-trim',
    })
    chestPanel(dress, {
      points: [
        [side * 0.085, 1.431, 0],
        [side * 0.102, 1.421, 0],
        [side * 0.149, 1.361, 0],
        [side * 0.151, 1.322, 0],
        [side * 0.13, 1.343, 0],
        [side * 0.068, 1.407, 0],
      ],
      colour: 0xe2e5e7,
      name: 'shalnark-vest-armhole-bound-edge',
    })
  }
  chestPanel(dress, {
    points: [
      [-0.004, 1.398, 0],
      [0.003, 1.398, 0],
      [0.003, 0.799, 0],
      [-0.004, 0.799, 0],
    ],
    colour: 0x463039,
    name: 'shalnark-vest-zip',
  })
  const pull = new T.Mesh(new T.BoxGeometry(0.014, 0.036, 0.008), flat(0xb7a6ad))
  pull.name = 'shalnark-zip-pull'
  pull.position.set(
    0.002,
    1.376 - rig.torso.position.y,
    mangaChestSurface(profile, 0, 1.376) + 0.012,
  )
  rig.torso.add(pull)

  const collar = new T.Mesh(
    new T.LatheGeometry(
      [
        new T.Vector2(0.047, -0.043),
        new T.Vector2(0.075, -0.043),
        new T.Vector2(0.088, -0.016),
        new T.Vector2(0.072, 0.023),
        new T.Vector2(0.054, 0.034),
        new T.Vector2(0.046, 0.019),
        new T.Vector2(0.047, -0.043),
      ],
      26,
    ).scale(1.12, 1, 1.04),
    flat(0xe4e7e8),
  )
  collar.name = 'shalnark-raised-collar'
  collar.position.set(0, 1.436 - rig.torso.position.y, 0.004)
  rig.torso.add(collar)

  const skin = flat(profile.skin).clone()
  skin.vertexColors = true
  rig.arms.forEach((arm) => bareArm(arm, skin))
}

function shalnark(dress: Dressing) {
  shalnarkHair(dress.rig.head)
  dyeIris(dress.rig.head, 0x556b58)
  shalnarkVest(dress)
}

function pleatedCoat() {
  const points = [
    [0.272, 0.46],
    [0.248, 0.553],
    [0.198, 0.74],
    [0.143, 0.93],
    [0.127, 1.035],
  ]
  const positions: number[] = []
  const indices: number[] = []
  const colours: number[] = []
  const segments = 32
  const palette = [0x405568, 0x4d6376, 0x53697b, 0x485f73, 0x3b5165].map(
    (colour) => new T.Color(colour),
  )
  points.forEach(([radius, y], row) => {
    for (let column = 0; column <= segments; column++) {
      const t = column / segments
      const angle = 0.14 + t * (Math.PI * 2 - 0.28)
      const fold = (1 - row / points.length) * Math.sin(angle * 10 - row * 0.58) * 0.013
      const hem = row > 0 ? 0 : Math.sin(angle * 4) * 0.026
      positions.push(
        Math.sin(angle) * (radius + fold),
        y + hem,
        Math.cos(angle) * (0.72 * radius + fold),
      )
      const colour = palette[Math.floor((0.5 + 0.499 * Math.cos(angle * 10)) * palette.length)]
      colours.push(colour.r, colour.g, colour.b)
      if (row >= points.length - 1 || column >= segments) continue
      const a = row * (segments + 1) + column
      const b = a + segments + 1
      indices.push(a, a + 1, b, a + 1, b + 1, b)
    }
  })
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(colours, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const hem = new T.Mesh(
    geometry,
    new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }),
  )
  hem.name = 'kortopi-pleated-coat-hem'
  return hem
}

function kortopi(dress: Dressing): HairMotion {
  const { rig, figure } = dress
  const hair = kortopiHair(rig.head)
  dyeIris(rig.head, 0x6c717e)
  const coat = pleatedCoat()
  figure.add(coat)
  const collar = new T.Mesh(new T.CylinderGeometry(0.062, 0.078, 0.049, 20), flat(0x4c5d70))
  collar.position.y = 1.454 - rig.torso.position.y
  collar.name = 'kortopi-coat-collar'
  rig.torso.add(collar)
  chestPanel(dress, {
    points: [
      [-0.018, 1.395, 0],
      [0.029, 1.352, 0],
      [0.004, 1.088, 0],
      [-0.024, 1.076, 0],
    ],
    colour: 0x384c5e,
    name: 'kortopi-coat-front-seam',
  })
  return (seconds, walking) => {
    hair(seconds, walking)
    coat.rotation.z = Math.sin(seconds * (walking ? 5.6 : 2.2)) * (walking ? 0.015 : 0.003)
  }
}

function machi(dress: Dressing) {
  const { rig } = dress
  machiHair(rig.head)
  dyeIris(rig.head, 0x6c6e95)
  for (const elbow of rig.joints?.elbows ?? []) {
    const seam = new T.Mesh(new T.TorusGeometry(0.051, 0.0022, 5, 20), flat(0x776480))
    seam.rotation.x = Math.PI / 2
    seam.position.y = -0.146
    seam.name = 'machi-wrap-stitch'
    elbow.add(seam)
  }
}

const dressers: Record<Troupe357, (dress: Dressing) => HairMotion | void> = {
  machi,
  shalnark,
  kortopi,
}

export function makeTroupeFigure(role: Troupe357) {
  const identity = role === 'machi' ? 'machi-komacine' : role
  const seen: HumanLook = {
    id: `chapter357:${identity}`,
    kind: 'combatant',
    spaceId: 'heavens-arena',
    tierId: 'ring',
    at: [0, 0],
    y: 0,
    size: 1,
    colour: 0xa16f92,
    stage: 0,
    hidden: false,
    human: { identity, role: 'fighter', pose: 'idle', aura: 'none' },
  }
  const profile = { ...humanProfile(seen), ...costume[role] }
  const built = buildHumanFigure({ THREE: T, glow: flat, seen, profile })
  const rig = humanAnimationRig(built.turns)!
  const joints = filmJoints(built.turns)
  const secondary = dressers[role]({ rig, profile, figure: built.turns })
  const animate: typeof built.animate = (seconds, pose, layer) => {
    built.animate(seconds, pose, layer)
    secondary?.(seconds, pose === 'walk')
  }
  return { ...built, rig, joints, animate }
}

export function makeShalnarkHandset() {
  const shape = new T.Shape()
  shape.moveTo(-0.032, -0.014)
  shape.quadraticCurveTo(-0.037, -0.012, -0.037, 0.002)
  shape.lineTo(-0.037, 0.078)
  shape.quadraticCurveTo(-0.036, 0.106, -0.023, 0.106)
  shape.lineTo(0.023, 0.106)
  shape.quadraticCurveTo(0.037, 0.105, 0.037, 0.078)
  shape.lineTo(0.037, 0.002)
  shape.quadraticCurveTo(0.037, -0.014, 0.028, -0.014)
  shape.closePath()
  const body = new T.Mesh(
    new T.ExtrudeGeometry(shape, {
      steps: 1,
      depth: 0.009,
      bevelEnabled: true,
      bevelSize: 0.003,
      bevelThickness: 0.003,
      bevelSegments: 2,
    }),
    flat(0x2b3448),
  )
  body.name = 'shalnark-handset-case'
  const screen = new T.Mesh(new T.PlaneGeometry(0.053, 0.033), flat(0x819d9b))
  screen.position.set(0, 0.069, 0.013)
  screen.name = 'shalnark-handset-screen'
  const receiver = new T.Mesh(new T.BoxGeometry(0.022, 0.003, 0.002), flat(0x101e2c))
  receiver.position.set(0, 0.094, 0.013)
  const prop = new T.Group()
  prop.add(body, screen, receiver)
  for (let row = 0; row < 4; row++) {
    for (let column = -1; column <= 1; column++) {
      const key = new T.Mesh(
        new T.BoxGeometry(0.011, 0.005, 0.002),
        flat(row === 0 ? 0xb78d82 : 0x746f82),
      )
      key.position.set(column * 0.015, 0.038 - row * 0.012, 0.013)
      prop.add(key)
    }
  }
  return prop
}
