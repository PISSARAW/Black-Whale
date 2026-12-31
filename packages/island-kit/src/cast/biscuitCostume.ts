import * as T from 'three'
import { mangaBodyShape } from '@black-whale/scene-kit/tour/mangaBody'
import { exposeArms, showShorts, type CostumeRig } from './editionCostumes'
import { addBiscuitSkirt, dressSurface } from './biscuitSkirt'

const burgundy = 0x7d263b
const rose = 0xe9cadb
const linen = 0xf0edf2
const ribbon = 0x2d5947

type Point = [number, number, number]

function capePoint(angle: number, drop: number, neck: number): Point {
  const radius = 0.097 + 0.214 * Math.sin(drop * Math.PI * 0.46)
  const y = (1.52 - drop * (0.252 + 0.044 * Math.cos(angle))) * neck
  return [Math.sin(angle) * radius, y, Math.cos(angle) * radius * 0.61]
}

function addCapeLayer(rig: CostumeRig, geometry: T.BufferGeometry, colour: number) {
  const material = rig.paint(colour, 1).clone()
  material.side = T.DoubleSide
  rig.model.turns.add(new T.Mesh(geometry, material))
}

function addCape(rig: CostumeRig, colour: number) {
  const { neck } = mangaBodyShape(rig.profile)
  const openAngle = (angle: number) => 0.198 + angle * 0.937
  const mantle = dressSurface((angle, drop) => capePoint(openAngle(angle), drop, neck), 92, 12)
  mantle.translate(0, 0, 0.012)
  addCapeLayer(rig, mantle, colour)
  const ruffle = dressSurface(
    (angle, depth) => {
      const [x, y, z] = capePoint(openAngle(angle), 0.99, neck)
      const ripple = 1 + Math.cos(angle * 36) * 0.036 * depth
      return [x * ripple, y - depth * 0.043, z * ripple + 0.012]
    },
    144,
    4,
  )
  addCapeLayer(rig, ruffle, linen)
}

function addCollar(rig: CostumeRig) {
  const { neck } = mangaBodyShape(rig.profile)
  const collar = dressSurface(
    (angle, spread) => {
      const opening = 0.38 + angle * 0.88
      const edge = Math.cos(angle * 21) * 0.01 * spread
      const width = 0.077 + spread * 0.057 + edge
      const y = (1.565 - spread * (0.057 + Math.cos(opening) * 0.021)) * neck
      return [Math.sin(opening) * width, y, Math.cos(opening) * width * 0.88 + 0.012]
    },
    100,
    8,
  )
  addCapeLayer(rig, collar, linen)
}

function cord(rig: CostumeRig, points: Point[], style: { colour: number; thickness: number }) {
  const vectors = points.map((point) => new T.Vector3(...point))
  const path = new T.CatmullRomCurve3(vectors)
  rig.model.turns.add(
    new T.Mesh(new T.TubeGeometry(path, 16, style.thickness, 7, false), rig.paint(style.colour, 1)),
  )
}

function addLaces(rig: CostumeRig, colour: number) {
  const { neck } = mangaBodyShape(rig.profile)
  for (const drop of [0.27, 0.41, 0.55, 0.69, 0.83]) {
    for (const side of [-1, 1]) {
      const [x, y, z] = capePoint(side * 0.167, drop, neck)
      const [u, v, w] = capePoint(-side * 0.167, drop + 0.14, neck)
      cord(
        rig,
        [
          [x, y, z + 0.03],
          [u, v, w + 0.03],
        ],
        { colour, thickness: 0.007 },
      )
    }
  }
  const [, y, z] = capePoint(0, 0.98, neck)
  for (const side of [-1, 1]) {
    cord(
      rig,
      [
        [0, y, z + 0.025],
        [side * 0.065, y + 0.007, z + 0.017],
        [side * 0.035, y + 0.048, z + 0.04],
        [0, y, z + 0.023],
      ],
      { colour, thickness: 0.008 },
    )
    cord(
      rig,
      [
        [0, y, z + 0.025],
        [side * 0.023, y - 0.06, z + 0.016],
        [side * 0.041, y - 0.127, z - 0.01],
      ],
      { colour, thickness: 0.008 },
    )
  }
}

function paintFabric(part: T.Object3D | undefined, material: T.MeshBasicMaterial) {
  part?.traverse((node) => {
    if (
      node instanceof T.Mesh &&
      node.material instanceof T.MeshBasicMaterial &&
      node.material.side !== T.BackSide
    )
      node.material = material
  })
}

function addBodice(rig: CostumeRig, palette: { pink: number; trim: number }) {
  const top = rig.paint(palette.pink, 1)
  paintFabric(rig.model.turns.getObjectByName('torso'), top)
  const { neck } = mangaBodyShape(rig.profile)
  // The pink centre lies behind the edges of the cape and supports its cross lacing.
  const placket = dressSurface(
    (angle, drop) => {
      const [x, y, z] = capePoint((angle / Math.PI - 1) * 0.215, drop, neck)
      return [x, y, z + 0.017]
    },
    12,
    12,
  )
  addCapeLayer(rig, placket, palette.pink)
  addLaces(rig, palette.trim)
}

function addRibbon({ model, paint }: CostumeRig, colour: number, upright: boolean) {
  const head = model.turns.getObjectByName('manga-head:biscuit-krueger')
  if (!head) return
  const material = paint(colour, 1)
  for (const side of [-1, 1]) {
    const loop = new T.Mesh(new T.SphereGeometry(0.057, 14, 8), material)
    loop.scale.set(1, 0.38, 0.64)
    loop.rotation.z = side * (upright ? 1.04 : 0.42)
    loop.position.set(side * 0.04, upright ? 0.27 : 0.24, -0.07)
    head.add(loop)
  }
}

function addGloves({ model, paint }: CostumeRig) {
  for (const hand of model.joints.hands) {
    paintFabric(hand, paint(linen, 1))
    const cuff = new T.Mesh(new T.CylinderGeometry(0.058, 0.049, 0.042, 16), paint(linen, 1))
    cuff.position.y = 0.018
    cuff.scale.z = 0.9
    hand.add(cuff)
  }
}

function addSocksAndShoes(rig: CostumeRig) {
  showShorts(rig, false)
  const sock = rig.paint(linen, 1)
  const leather = rig.paint(0x282337, 1)
  for (const knee of rig.model.joints.knees) {
    const ankle = new T.Mesh(new T.CylinderGeometry(0.052, 0.052, 0.128, 16), sock)
    ankle.position.y = -0.365
    const cuff = new T.Mesh(new T.CylinderGeometry(0.062, 0.061, 0.04, 16), sock)
    cuff.position.y = -0.318
    knee.add(ankle, cuff)
  }
  for (const foot of rig.model.joints.feet) {
    paintFabric(foot, leather)
    const instep = new T.Mesh(new T.SphereGeometry(1, 16, 10), sock)
    instep.position.set(0, 0.039, 0.036)
    instep.scale.set(0.044, 0.021, 0.067)
    const strap = new T.Mesh(new T.BoxGeometry(0.093, 0.013, 0.028), leather)
    strap.position.set(0, 0.061, 0.035)
    foot.add(instep, strap)
  }
}

function standInDress({ model }: CostumeRig) {
  const animate = model.animate
  model.animate = (seconds, pose, layer) => {
    if (pose !== 'idle' || layer?.motion) {
      animate(seconds, pose, layer)
      return
    }
    animate(seconds, pose, {
      ...layer,
      motion(body) {
        body.arms.forEach((arm, index) => {
          arm.rotation.z = (index === 0 ? -1 : 1) * 0.46
          arm.rotation.x = -0.22
        })
        body.joints?.elbows.forEach((elbow) => {
          elbow.rotation.x = -0.24
        })
      },
    })
  }
}

export function addBiscuitCostume(rig: CostumeRig, version: number) {
  const anime2011 = version === 2
  const pink = anime2011 ? 0xedb1c9 : rose
  const red = anime2011 ? 0x7d1e4b : burgundy
  const trim = anime2011 ? 0x361b32 : ribbon
  for (const name of ['court-gown', 'biscuit-lace-bib', 'biscuit-ribbon']) {
    const part = rig.model.turns.getObjectByName(name)
    if (part) part.visible = false
  }
  exposeArms(rig)
  addBiscuitSkirt(rig, { pink, red, under: anime2011 ? linen : pink })
  addCape(rig, red)
  addCollar(rig)
  addBodice(rig, { pink, trim })
  addRibbon(rig, anime2011 ? red : ribbon, anime2011)
  addGloves(rig)
  addSocksAndShoes(rig)
  standInDress(rig)
}
