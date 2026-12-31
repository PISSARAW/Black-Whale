import * as T from 'three'
import { humanAnimationRig } from '$film/tour/humanAnimation'
import type { buildHumanFigure } from '$film/tour/humanFigure'
import { flat } from '../../src/lib/scenery/arena/set'

type Figure = ReturnType<typeof buildHumanFigure>

function texture(
  [width, height]: [number, number],
  paint: (context: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  paint(canvas.getContext('2d')!)
  const result = new T.CanvasTexture(canvas)
  result.colorSpace = T.SRGBColorSpace
  return result
}

const decals = new Map<string, T.MeshBasicMaterial>()
function mark(symbol: string, colour: string, position: [number, number, number]) {
  let material = decals.get(symbol)
  if (!material) {
    const map = texture([192, 192], (ctx) => {
      ctx.fillStyle = colour
      ctx.font = 'bold 75px Georgia'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(symbol, 96, 96)
    })
    material = new T.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
    })
    decals.set(symbol, material)
  }
  const decal = new T.Mesh(new T.PlaneGeometry(0.083, 0.083), material)
  decal.position.set(...position)
  return decal
}

export function dressHisoka(head: T.Group) {
  const star = mark('★', '#964f91', [-0.096, -0.058, 0.17])
  const tear = mark('♦', '#5589a5', [0.095, -0.059, 0.17])
  star.scale.setScalar(0.65)
  tear.scale.set(0.62, 0.78, 0.62)
  star.name = tear.name = 'film-cheek-mark'
  head.add(star, tear)
}

const fur = Array.from(
  { length: 5 },
  (_, index) => new T.ConeGeometry(0.042, 0.13 + index * 0.025, 4),
)
export function dressChrollo(model: Figure, borrowed: boolean) {
  const { head, torso } = humanAnimationRig(model.turns)!
  const band = head.getObjectByName('chrollo-white-headband')
  if (band) band.visible = false
  const cross = mark('✝', '#211b23', [0, 0.105, 0.182])
  cross.scale.set(1.03, 1.7, 1)
  head.add(cross)
  if (borrowed) return
  for (let i = 0; i < 22; i++) {
    const angle = (i * Math.PI * 2) / 22
    const spike = new T.Mesh(fur[i % fur.length], flat(i % 2 ? 0xaeadad : 0xded8cb))
    spike.position.set(Math.sin(angle) * 0.235, 0.23, Math.cos(angle) * 0.158)
    spike.rotation.set(Math.cos(angle) * 0.5, 0, -Math.sin(angle) * 0.64)
    torso.add(spike)
  }
}

const capProfile = [
  [0.17, -0.016],
  [0.194, 0.008],
  [0.205, 0.058],
  [0.19, 0.122],
  [0.157, 0.176],
  [0.089, 0.213],
  [0, 0.228],
].map(([r, y]) => new T.Vector2(r, y))
const capBands = capProfile
  .slice(0, -1)
  .map((_, index) => new T.LatheGeometry(capProfile.slice(index, index + 2), 36).scale(1, 1, 1.075))

function stripedCap(head: T.Group) {
  const hair = head.getObjectByName('manga-layered-hair')
  if (hair) hair.visible = false
  const cap = new T.Group()
  cap.position.set(0, 0.139, -0.012)
  cap.add(...capBands.map((geometry, i) => new T.Mesh(geometry, flat(i % 2 ? 0x807875 : 0x2c2932))))
  head.add(cap)
}

function plaidCloth() {
  return texture([256, 320], (ctx) => {
    ctx.fillStyle = '#3c353d'
    ctx.fillRect(0, 0, 256, 320)
    for (const x of [49, 131, 213]) {
      ctx.fillStyle = '#8a7b79'
      ctx.fillRect(x, 0, 16, 320)
      ctx.fillStyle = '#b1a099'
      ctx.fillRect(x + 5, 0, 2, 320)
    }
    for (const y of [30, 117, 204, 291]) {
      ctx.fillStyle = '#756569'
      ctx.fillRect(0, y, 256, 15)
      ctx.fillStyle = '#b09b88'
      ctx.fillRect(0, y + 6, 256, 2)
    }
  })
}

const plaid = new T.MeshBasicMaterial({ map: plaidCloth() })
const jacket = new T.CylinderGeometry(0.178, 0.165, 0.51, 30, 1, true)
const zipGeometry = new T.BoxGeometry(0.013, 0.467, 0.021)

export function dressBorrowed(model: Figure, revealed: boolean) {
  const { head, torso } = humanAnimationRig(model.turns)!
  stripedCap(head)
  model.turns.traverse((node) => {
    if (/^chrollo-(coat-|long-cross-coat|lower-coat|high-collar)/.test(node.name))
      node.visible = false
    if (node.name || node.parent !== model.turns || !(node instanceof T.Mesh)) return
    node.geometry.computeBoundingBox()
    const bounds = node.geometry.boundingBox
    if (bounds && Math.abs(bounds.min.y - 0.15) < 0.01 && Math.abs(bounds.max.y - 0.85) < 0.015) {
      node.visible = false
    }
  })
  const front = new T.Mesh(jacket, plaid)
  front.position.set(0, -0.015, 0.028)
  front.scale.z = 0.7
  const zip = new T.Mesh(zipGeometry, flat(0x95877f))
  zip.position.set(0, -0.028, 0.153)
  if (revealed) {
    front.scale.multiply(new T.Vector3(1.37, 1.06, 1.71))
    front.position.z += 0.043
    zip.position.z += 0.123
  }
  torso.add(front, zip)
}
