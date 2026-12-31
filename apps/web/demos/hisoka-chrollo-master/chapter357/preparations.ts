import * as T from 'three'
import { block, flat } from '../../../src/lib/scenery/arena/set'
import { makeFilmFigure } from '../filmCast'
import { performer, type Performer } from '../../without-you-opening/cast'
import { touch } from '../../without-you-opening/wormMotion'
import { lightPool, paintedPlane, paintedTexture } from './setDecor'
import { sectionImage } from './shipScreen'
import { armToward } from './v6Motion'
import type { Preparation357, Shot357 } from './types'

const v = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
const ease = T.MathUtils.smoothstep

function room(back: number, floor: number, royal = false) {
  const root = new T.Group()
  root.add(
    block([8, 0.1, 7], [0, -0.05, -0.65], floor),
    block([8, 3.8, 0.14], [0, 1.9, -2.36], back),
    block([8, 0.13, 0.09], [0, 0.17, -2.25], royal ? 0x9b7758 : 0x556472),
    block([0.14, 3.8, 6], [-3.4, 1.9, -0.47], back),
    block([8, 0.1, 0.14], [0, 2.95, -2.25], royal ? 0xb48a57 : 0x47535d),
  )
  const trim = royal ? 0x945f48 : 0x435361
  for (const x of [-2.9, -1.45, 0, 1.45, 2.9]) {
    root.add(block([0.065, 2.47, 0.05], [x, 1.52, -2.235], trim))
  }
  for (const z of [-1.9, -0.8, 0.3, 1.4, 2.5])
    root.add(block([7, 0.004, 0.013], [0, 0.001, z], royal ? 0x59404b : 0x3e4955))
  root.add(
    lightPool([0, 0.007, -0.08], [4.3, 4.0], {
      colour: royal ? 0xffc984 : 0x9dc6d2,
      opacity: 0.26,
    }),
  )
  return root
}

function windowIn(
  root: T.Group,
  x: number,
  { width, royal = false }: { width: number; royal?: boolean },
) {
  const sky = paintedTexture([420, 360], (c) => {
    const tint = c.createLinearGradient(0, 0, 0, 360)
    tint.addColorStop(0, royal ? '#2a3848' : '#1a2636')
    tint.addColorStop(1, royal ? '#a4887d' : '#526c85')
    c.fillStyle = tint
    c.fillRect(0, 0, 420, 360)
    c.fillStyle = royal ? '#454555' : '#263242'
    for (let i = 0; i < 11; i++) {
      const high = 46 + ((i * 29) % 126)
      c.fillRect(i * 43, 360 - high, 41, high)
      c.fillStyle = '#bba785'
      for (let y = 382 - high; y < 348; y += 22) c.fillRect(15 + i * 43, y, 4, 8)
      c.fillStyle = royal ? '#454555' : '#263242'
    }
  })
  root.add(
    block([width + 0.12, 1.72, 0.07], [x, 1.94, -2.192], royal ? 0xaf8862 : 0x526576),
    paintedPlane([width, 1.58], [x, 1.94, -2.138], sky),
    block([0.035, 1.58, 0.04], [x, 1.94, -2.107], royal ? 0xad885f : 0x637787),
    block([width, 0.032, 0.04], [x, 1.92, -2.107], royal ? 0xad885f : 0x637787),
  )
}

function counter(
  root: T.Group,
  { width, top, at, finish }: { width: number; top: number; at: [number, number]; finish: number },
) {
  const [x, z] = at
  root.add(
    block([width, 0.075, 0.63], [x, top - 0.0375, z], finish),
    block([width * 0.92, 0.66, 0.47], [x, 0.43, z - 0.04], 0x383740),
    block([width * 0.91, 0.15, 0.48], [x, 0.08, z - 0.045], 0x272d37),
  )
}

function paper(
  name: string,
  subheading: string,
  { at, turn = 0 }: { at: [number, number, number]; turn?: number },
) {
  const map = paintedTexture([384, 256], (c) => {
    c.fillStyle = '#e2d4b8'
    c.fillRect(0, 0, 384, 256)
    c.strokeStyle = '#7c6f63'
    c.lineWidth = 2
    c.strokeRect(12, 12, 360, 232)
    c.fillStyle = '#454a50'
    c.font = '600 25px sans-serif'
    c.fillText(name, 27, 64)
    c.font = '18px sans-serif'
    c.fillText(subheading, 27, 100)
    for (let i = 0; i < 5; i++) c.fillRect(27, 128 + i * 18, 164 + (i % 2) * 58, 2)
  })
  const sheet = paintedPlane([0.31, 0.207], at, map)
  sheet.rotation.set(-Math.PI / 2, 0, turn)
  return sheet
}

function itemOn(
  root: T.Group,
  x: number,
  { y, z, color = 0x5e493d }: { y: number; z: number; color?: number },
) {
  const item = new T.Group()
  item.position.set(x, y, z)
  item.add(
    block([0.44, 0.224, 0.3], [0, 0.115, 0], color),
    block([0.445, 0.019, 0.306], [0, 0.154, 0], 0x272c39),
    block([0.22, 0.025, 0.033], [0, 0.221, -0.026], 0xa48a65),
    block([0.045, 0.055, 0.013], [-0.13, 0.14, 0.156], 0xb39767),
    block([0.045, 0.055, 0.013], [0.13, 0.14, 0.156], 0xb39767),
  )
  root.add(item)
  return item
}

function actor(
  root: T.Group,
  id: string,
  { x, z, heading = 0 }: { x: number; z: number; heading?: number },
) {
  const who = performer({ id, position: [x, 0, z], heading })
  root.add(who.root)
  return who
}

function placePalm(
  who: Performer,
  side: number,
  { point, amount }: { point: T.Vector3; amount: number },
) {
  const from = who.root.position
  touch(who, side, {
    point,
    amount,
    fingers: v(0, 0, 1),
    palm: v(0, -1, 0),
    pole: v(from.x + (side === 0 ? -0.44 : 0.44), 0.76, from.z + 0.25),
    pose: 'book',
  })
}

async function civilOffice() {
  const root = room(0x364755, 0x293740)
  windowIn(root, -2.09, { width: 1.63 })
  counter(root, { width: 2.55, top: 1.04, at: [-0.06, 0.0], finish: 0x626e76 })
  const registration = await sectionImage(true)
  const poster = paintedTexture([820, 500], (c) => {
    c.fillStyle = '#101e30'
    c.fillRect(0, 0, 820, 500)
    c.fillStyle = '#d9c897'
    c.font = '600 45px sans-serif'
    c.fillText('BLACK WHALE', 42, 68)
    c.font = '26px sans-serif'
    c.fillText('KAKIN · PASSENGER REGISTRATION', 44, 115)
    c.drawImage(registration, 40, 139, 728, 321)
    c.strokeStyle = '#9b8054'
    c.lineWidth = 3
    c.strokeRect(13, 13, 794, 474)
  })
  root.add(
    paintedPlane([1.98, 1.21], [0.88, 1.94, -2.13], poster),
    paper('PASSENGER LIST', 'KAKIN · DESK 02', { at: [-0.27, 1.047, -0.075], turn: -0.21 }),
    block([0.235, 0.043, 0.169], [-0.62, 1.069, -0.101], 0x1d303e),
    block([0.11, 0.16, 0.11], [0.35, 1.121, 0.056], 0x5b625e),
    block([0.06, 2.08, 0.06], [-1.43, 1.04, -0.48], 0xb3a074),
  )
  const clerk = makeFilmFigure('civil', 7)
  const traveller = makeFilmFigure('civil', 18)
  root.add(clerk.root, traveller.root)
  const bag = itemOn(root, -1.18, { y: 0, z: 0.93, color: 0x544353 })
  const slip = paper('KAKIN', 'REGISTRATION', { at: [0.35, 1.05, 0.1], turn: 0.12 })
  root.add(slip)
  return {
    root,
    move(_shot: Shot357, t: number) {
      clerk.root.position.set(0.35, 0, -0.58)
      clerk.animate(0.8 + t, 'idle', { transitionSeconds: 0 })
      clerk.rig.head.rotation.x = 0.22 + 0.12 * ease(t, 0.18, 0.55)
      traveller.root.position.set(-0.98, 0, 1.09 - 0.13 * ease(t, 0, 0.58))
      traveller.root.rotation.y = 2.61
      traveller.animate(1.7 + t, 'idle', { transitionSeconds: 0 })
      bag.position.z = 0.93 - 0.05 * ease(t, 0, 0.57)
      slip.position.z = -0.106 + 0.234 * ease(t, 0.27, 0.87)
      const rig = Object.assign(clerk.rig, { joints: clerk.joints })
      armToward(rig, 0, v(0.23, 1.102, slip.position.z - 0.062))
    },
  }
}

function hunterAssignments() {
  const root = room(0x3b414d, 0x31343f)
  windowIn(root, -1.68, { width: 1.67 })
  root.add(block([1.13, 1.66, 0.35], [1.68, 0.83, -1.93], 0x38313d))
  for (const y of [0.35, 0.76, 1.17]) {
    root.add(block([1.05, 0.031, 0.42], [1.68, y, -1.9], 0x645456))
    for (let i = 0; i < 5; i++)
      root.add(
        block([0.146, 0.23, 0.21], [1.23 + i * 0.18, y + 0.13, -1.9], i % 2 ? 0x7d6863 : 0x4d5765),
      )
  }
  counter(root, { width: 1.8, top: 0.995, at: [-0.2, 0.15], finish: 0x777070 })
  const kurapika = actor(root, 'kurapika', { x: -0.54, z: -0.54, heading: -0.07 })
  const melody = actor(root, 'melody', { x: 0.48, z: -0.41, heading: -0.49 })
  const note = paper('GUARD DETAIL', 'KAKIN ASSIGNMENTS', { at: [-0.4, 1.002, 0.029], turn: -0.09 })
  const second = paper('HUNTER ASSOCIATION', 'CANDIDATE FILE', {
    at: [0.07, 1.002, 0.107],
    turn: 0.17,
  })
  root.add(note, second, paper('KAKIN', 'REFERENCE COPY', { at: [-0.4, 1.003, 0.282], turn: 0.2 }))
  return {
    root,
    move(_shot: Shot357, t: number) {
      kurapika.update(2.2 + t)
      melody.update(1.34 + t)
      const mark = ease(t, 0.23, 0.74)
      kurapika.rig.head.rotation.x = 0.205 + 0.12 * mark
      melody.rig.head.rotation.set(0.23, -0.11 + 0.28 * mark, 0.03)
      second.position.x = 0.07 + 0.14 * mark
      placePalm(kurapika, 1, { point: v(second.position.x, 1.035, 0.112), amount: 0.92 })
      placePalm(melody, 0, { point: v(0.33, 1.025, 0.258), amount: 0.3 + 0.54 * mark })
    },
  }
}

function royalTravel() {
  const root = room(0x563f4a, 0x44333d, true)
  windowIn(root, 1.88, { width: 1.49, royal: true })
  counter(root, { width: 1.69, top: 1.047, at: [0.02, 0.08], finish: 0x816451 })
  const king = actor(root, 'nasubi-hui-guo-rou', { x: 0.03, z: -0.57, heading: 0.11 })
  const folio = paper('KAKIN', 'ROYAL ITINERARY', { at: [0.12, 1.052, -0.014], turn: -0.06 })
  root.add(folio, block([0.44, 0.036, 0.31], [-0.35, 1.067, 0.05], 0x6d3834))
  const seal = new T.Mesh(new T.CylinderGeometry(0.043, 0.047, 0.01, 20), flat(0x7f343d))
  seal.position.set(0.19, 1.059, 0.024)
  root.add(seal)
  return {
    root,
    move(_shot: Shot357, t: number) {
      king.update(0.7 + t)
      const check = ease(t, 0.16, 0.67)
      king.rig.head.rotation.x = 0.12 + 0.09 * check
      placePalm(king, 1, {
        point: v(0.25, 1.18 - 0.048 * check, 0.017),
        amount: 0.73 + 0.24 * check,
      })
    },
  }
}

function oitoLuggage() {
  const root = room(0x483d50, 0x383441, true)
  windowIn(root, -1.53, { width: 1.28, royal: true })
  counter(root, { width: 1.25, top: 0.872, at: [0.04, 0.1], finish: 0x695a64 })
  const queen = actor(root, 'queen-oito', { x: 0.05, z: -0.46, heading: 0.06 })
  const bag = itemOn(root, 0.14, { y: 0.872, z: 0.16, color: 0x624d4b })
  const folder = paper('KAKIN', 'DEPARTURE COPY', { at: [-0.305, 0.885, 0.1], turn: -0.36 })
  root.add(folder)
  const catchBar = block([0.036, 0.058, 0.018], [-0.045, 0.127, 0.161], 0xe1b971)
  bag.add(catchBar)
  return {
    root,
    move(_shot: Shot357, t: number) {
      queen.update(2.52 + t)
      const close = ease(t, 0.2, 0.71)
      catchBar.rotation.x = 0.91 * (1 - close)
      queen.rig.head.rotation.set(0.21 - 0.074 * ease(t, 0.62, 1), -0.12, 0.04)
      placePalm(queen, 1, { point: v(0.18, 1.155 - 0.058 * close, 0.19), amount: 0.9 })
      placePalm(queen, 0, { point: v(-0.091, 1.05, 0.16), amount: 0.56 })
    },
  }
}

const preparations = { civilOffice, hunterAssignments, royalTravel, oitoLuggage }
export function buildPreparation(kind: Preparation357) {
  return preparations[kind]()
}
