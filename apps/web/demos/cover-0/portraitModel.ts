import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import gi from '@black-whale/island-kit/assets/kurapika-tour-2011.glb?url'
import { buildHumanFigure } from '@black-whale/scene-kit/tour/humanFigure'
import { flat, receiveLight } from '../succession-opening/stage'
import { actor } from '../tome-0/cast'
import { part } from './coverHands'

const gold = 0xffc442
export type PortraitIndex = 0 | 1 | 2

async function loadFigure(scene: T.Scene, index: PortraitIndex) {
  if (index === 1) return (await new GLTFLoader().loadAsync(gi)).scene
  if (index === 2) return actor(scene, 0, 0, 0)
  return buildHumanFigure({
    THREE: T,
    glow: flat,
    seen: {
      id: 'kurapika',
      kind: 'avatar',
      spaceId: 'cover-0',
      tierId: 'cover',
      at: [0, 0],
      y: 0,
      size: 0.42,
      colour: 0xb11224,
      stage: 0,
      hidden: false,
      human: { identity: 'kurapika', role: 'witness', pose: 'idle', aura: 'none' },
    },
  }).root
}

function disc(torso: T.Object3D, [x, y, z]: T.Vector3Tuple, radius: number) {
  for (const [k, color] of [gold, 0x86412d, 0x39ada2, 0xf5bd46, 0x632638].entries()) {
    const m = new T.Mesh(
      new T.SphereGeometry(radius * (1 - k * 0.19), 40, 20),
      new T.MeshStandardMaterial({ color, roughness: 0.48, metalness: 0.18 }),
    )
    m.scale.z = 0.12
    m.position.set(x, y, z + k * radius * 0.047)
    torso.add(m)
  }
}

function childhoodCostume(root: T.Group, torso: T.Object3D) {
  root.traverse((o) => {
    if (!(o instanceof T.Mesh)) return
    if (/Gilet|Doublure|tunique|Pèlerine|Manche|Culotte|Pantalon|Spirale/.test(o.name)) {
      o.material = o.material.clone()
      o.material.color.set(/Manche|Pantalon|Culotte/.test(o.name) ? 0x178579 : 0x07677b)
    }
  })
  disc(torso, [0, -0.16, 0.19], 0.133)
  for (const side of [-1, 1]) disc(torso, [side * 0.157, 0.21, 0.177], 0.081)
}

function islandCostume(root: T.Group, torso: T.Object3D) {
  for (const side of [-1, 1]) {
    const arm = part(root, side < 0 ? 'shoulder-left' : 'shoulder-right')
    arm.rotation.z = side * 0.09
    arm.traverse((o) => {
      if (o instanceof T.Mesh && o.material.color?.getHexString() === '3a5ab0') {
        o.material = o.material.clone()
        o.material.color.set(0xfff8ea)
      }
    })
  }
  root.traverse((o) => {
    if (o instanceof T.Mesh && /kurapika-(collar|shirt|tie|lapel)|garment-seams/.test(o.name))
      o.visible = false
  })
  function panel(size: T.Vector2Tuple, position: T.Vector3Tuple, color: number) {
    const m = new T.Mesh(new T.BoxGeometry(...size, 0.012), new T.MeshLambertMaterial({ color }))
    m.position.set(...position)
    torso.add(m)
  }
  panel([0.408, 0.68], [0, 0.005, 0.16], 0x164cb5)
  const shape = new T.Shape()
  shape.moveTo(-0.205, 0.337)
  shape.lineTo(-0.093, 0.393)
  shape.lineTo(0.093, 0.393)
  shape.lineTo(0.205, 0.337)
  shape.closePath()
  const bib = new T.Mesh(
    new T.ShapeGeometry(shape),
    new T.MeshLambertMaterial({ color: 0x164cb5, side: T.DoubleSide }),
  )
  bib.position.z = 0.17
  torso.add(bib)
  panel([0.017, 0.068], [0, 0.371, 0.181], gold)
  for (const side of [-1, 1]) {
    panel([0.018, 0.68], [side * 0.202, 0.005, 0.171], gold)
    panel([0.017, 0.41], [side * 0.146, 0.053, 0.172], gold)
  }
  panel([0.31, 0.02], [0, 0.259, 0.173], gold)
  panel([0.018, 0.68], [0, 0.005, 0.174], gold)
  panel([0.19, 0.066], [0, 0.373, 0.16], 0x164cb5)
  panel([0.192, 0.015], [0, 0.405, 0.173], gold)
}

export async function portraitModel(index: PortraitIndex) {
  const scene = new T.Scene()
  const sun = new T.DirectionalLight(0xffefd9, 1.9)
  sun.position.set(-2, 3, 6)
  const rim = new T.DirectionalLight(0x9feaff, 2)
  rim.position.set(3, 3, -4)
  scene.add(sun, rim, new T.HemisphereLight(0xfffaff, 0xd4c0bf, 1.48))
  const root = await loadFigure(scene, index)
  scene.add(root)
  receiveLight(root)
  const torso = part(root, 'torso')
  if (index === 1) islandCostume(root, torso)
  if (index === 2) childhoodCostume(root, torso)
  const box = new T.Box3().setFromObject(root, true)
  const top = [15, 398, 652][index]
  const scale = (1530 - top) / (box.max.y - box.min.y)
  const cam = new T.OrthographicCamera(
    -540 / scale,
    540 / scale,
    810 / scale,
    -810 / scale,
    0.1,
    30,
  )
  cam.position.set(0, box.max.y + (top - 810) / scale, 8)
  return { scene, root, torso, sun, rim, cam, scale, topY: box.max.y }
}
export type PortraitModel = Awaited<ReturnType<typeof portraitModel>>
