import * as THREE from 'three'
import { cardGold } from './cardMesh'
import { cardBook, figure } from './cardModels'
import { cuboid, faceted, ivory, loop, oval, rod } from './materialGeometry'
import type { MaterialPresentation } from '../cards/effects/materialPresentation'
import type { Point } from '@black-whale/island-kit/geography'

export type Gesture = {
  root: THREE.Group
  event: MaterialPresentation
}
export type GestureFrame = {
  actor: THREE.Vector3
  sector?: string
  project: (point: Point) => THREE.Vector3
}
type DrawGesture = (progress: number, frame: GestureFrame) => void

function destination({ root, event }: Gesture, frame: GestureFrame) {
  if (!event.to || event.to.sector !== frame.sector) return frame.actor.clone().sub(root.position)
  const target = frame.project(event.to.point).sub(root.position)
  // Long-distance travel occurs separately. The hand-off ends in reach of the giver.
  return target.clampLength(0, 3.2)
}

function ticketHalf(root: THREE.Group, side: number) {
  const part = new THREE.Group()
  root.add(part)
  cuboid(part, { at: [side * 0.122, 0, 0], size: [0.23, 0.34, 0.025], color: ivory })
  for (const y of [-0.08, -0.02, 0.07])
    cuboid(part, { at: [side * 0.12, y, 0.018], size: [0.16, 0.019, 0.01], color: 0x7d6145 })
  return part
}

function tearTicket(gesture: Gesture): DrawGesture {
  const left = ticketHalf(gesture.root, -1)
  const right = ticketHalf(gesture.root, 1)
  return (p, frame) => {
    const split = THREE.MathUtils.smoothstep(p, 0.22, 0.58)
    const target = destination(gesture, frame)
    left.position.set(-split * 0.28, 1.03 - split * 0.2, 0)
    left.rotation.z = split * 0.55
    right.position.copy(target.multiplyScalar(split))
    right.position.y += 1.03 + Math.sin(split * Math.PI) * 0.24
    right.rotation.z = split * -0.39
  }
}

function favorSeat(gesture: Gesture): DrawGesture {
  const { root } = gesture
  const chair = new THREE.Group()
  const sitter = new THREE.Group()
  root.add(chair, sitter)
  const chairLegs = [-0.25, 0.25]
  for (const x of chairLegs)
    for (const z of chairLegs) {
      rod(chair, {
        ends: [
          [x, 0.07, z],
          [x, 0.44, z],
        ],
        radius: 0.033,
        color: 0x815b46,
      })
    }
  cuboid(chair, { at: [0, 0.43, 0], size: [0.66, 0.13, 0.65], color: 0xa9778a })
  figure(sitter, 0x887b66)
  return (p, frame) => {
    const near = destination(gesture, frame).multiplyScalar(0.7)
    chair.position.copy(near)
    sitter.position.copy(near)
    const sitting = Math.min(1, p * 3)
    sitter.scale.set(0.67, 0.75 - sitting * 0.25, 0.67)
    sitter.position.y += 0.36 * sitting
  }
}

function handGem(gesture: Gesture, colors: readonly number[]): DrawGesture {
  const { root } = gesture
  const stone = new THREE.Group()
  root.add(stone)
  for (const [index, color] of colors.entries()) {
    const a = (index * Math.PI * 2) / colors.length
    faceted(stone, { at: [Math.cos(a) * 0.09, 0, Math.sin(a) * 0.09], size: 0.14, color })
  }
  const seal = loop(root, { at: [0, 0.94, 0], radius: 0.28, color: cardGold })
  seal.visible = false
  return (p, frame) => {
    const target = destination(gesture, frame)
    const offer = THREE.MathUtils.smoothstep(p, 0.12, 0.68)
    stone.position.copy(target.multiplyScalar(offer))
    stone.position.y += 0.87 + Math.sin(offer * Math.PI) * 0.35
    stone.rotation.y = offer * Math.PI * 2
    seal.position.copy(stone.position)
    seal.visible = p > 0.72
    seal.scale.setScalar(Math.max(0.1, p * 4 - 2.45))
  }
}

function correspondence({ root, event }: Gesture): DrawGesture {
  const card = ticketHalf(root, 1)
  const reverse = ticketHalf(root, -1)
  const finish = event.phase === 'finish'
  return (p) => {
    card.position.set(0, 0.64 + (finish ? 1 - p : p) * 0.8, p * 0.42)
    card.rotation.x = p * Math.PI * (finish ? -1 : 1)
    reverse.position.copy(card.position)
    reverse.rotation.copy(card.rotation)
  }
}

function bookPage({ root, event }: Gesture): DrawGesture {
  const book = new THREE.Group()
  root.add(book)
  cardBook(book, false)
  const page = cuboid(book, { at: [0.28, 0, 0.081], size: [0.46, 0.76, 0.014], color: ivory })
  const accent = cuboid(book, {
    at: [0.52, 0.08, 0.097],
    size: [0.052, 0.43, 0.012],
    color: cardGold,
  })
  book.position.y = 1.07
  return (p) => {
    page.rotation.y = THREE.MathUtils.smoothstep(p, 0.14, 0.7) * Math.PI
    book.rotation.x = -0.24
    if (event.action.includes('marque-page')) accent.position.y = 0.38 - p * 0.32
    else accent.scale.setScalar(1 + Math.sin(p * Math.PI) * 0.38)
  }
}

function remotePulse(gesture: Gesture): DrawGesture {
  const lamp = oval(gesture.root, {
    at: [0, 0.62, 0.14],
    size: [0.06, 0.06, 0.04],
    color: 0xd7805e,
  })
  const pulses = [0, 1, 2].map((degree) =>
    loop(gesture.root, {
      at: [0, 0.64, 0.12],
      radius: 0.14 + degree * 0.09,
      color: 0xc98d78,
    }),
  )
  return (p, frame) => {
    const shift = destination(gesture, frame)
    pulses.forEach((pulse, index) => {
      const elapsed = Math.max(0, p - index * 0.11)
      pulse.position.copy(shift.clone().multiplyScalar(elapsed))
      pulse.position.y += 0.64 + elapsed * 0.49
      pulse.scale.setScalar(0.1 + elapsed * 2)
    })
    lamp.scale.set(0.06, 0.06, 0.04 + Math.sin(p * 18) * 0.025)
  }
}

function cutPortrait({ root }: Gesture): DrawGesture {
  const sheets = [-1, 1].map((side) => {
    const half = ticketHalf(root, side)
    const portrait = oval(half, {
      at: [side * 0.076, 0.037, 0.025],
      size: [0.066, 0.083, 0.012],
      color: 0x9c8178,
    })
    portrait.scale.x = 0.057
    return half
  })
  return (p) => {
    const separation = THREE.MathUtils.smoothstep(p, 0.24, 0.65)
    sheets.forEach((sheet, index) => {
      const side = index * 2 - 1
      sheet.position.set(side * separation * 0.39, 1.05 - separation ** 2 * 0.61, separation * 0.21)
      sheet.rotation.z = side * separation * 0.81
    })
  }
}

function openPocket({ root, event }: Gesture): DrawGesture {
  const contents = Array.from({ length: event.count ?? 2 }, (_, index) =>
    ticketHalf(root, index ? 1 : -1),
  )
  return (p) => {
    contents.forEach((item, index) => {
      const reveal = THREE.MathUtils.smoothstep(p, index * 0.16, 0.72)
      item.position.set((index * 2 - 1) * reveal * 0.44, 0.31 + reveal * 0.83, 0.29)
      item.rotation.y = reveal * Math.PI
      item.scale.setScalar(Math.max(0.01, Math.min(1, reveal * 4)))
    })
  }
}

function wishOffer({ root }: Gesture): DrawGesture {
  const offers = [0x9ac4b2, 0xd5a36d, 0xd8b2bc].map((color) =>
    faceted(root, {
      at: [0, 0, 0],
      size: 0.16,
      color,
    }),
  )
  return (p) => {
    offers.forEach((item, index) => {
      const reveal = THREE.MathUtils.smoothstep(p, index * 0.18, 0.76)
      item.position.set((index - 1) * reveal * 0.51, 0.56 + reveal * 0.98, 0.24)
      item.rotation.y = reveal * Math.PI
      item.scale.setScalar(Math.max(0.01, Math.min(1, reveal * 5)))
    })
  }
}

function wink({ root }: Gesture): DrawGesture {
  const eye = oval(root, { at: [-0.077, 1.02, 0.112], size: [0.054, 0.036, 0.02], color: ivory })
  const pupil = oval(root, {
    at: [-0.077, 1.02, 0.134],
    size: [0.022, 0.024, 0.008],
    color: 0x51384b,
  })
  return (p) => {
    const closure = 1 - Math.sin(Math.PI * THREE.MathUtils.smoothstep(p, 0.12, 0.78)) * 0.95
    eye.scale.y = 0.036 * closure
    pupil.scale.y = 0.024 * closure
    pupil.visible = closure > 0.18
  }
}

function passDose(gesture: Gesture): DrawGesture {
  const capsule = oval(gesture.root, { at: [0, 0, 0], size: [0.096, 0.05, 0.055], color: 0xc48196 })
  return (p, frame) => {
    const giver = frame.actor.clone().sub(gesture.root.position)
    const recipient = destination(gesture, frame)
    capsule.position.copy(giver.lerp(recipient, THREE.MathUtils.smoothstep(p, 0.27, 0.82)))
    capsule.position.y += 1.33 + Math.sin(p * Math.PI) * 0.13
    capsule.rotation.y = p * 5
    capsule.visible = p < 0.87
  }
}

function surgery({ root, event }: Gesture): DrawGesture {
  const photo = ticketHalf(root, 1)
  const repaired = event.result?.startsWith('Le visage est remodelé.')
  const beam = loop(root, {
    at: [0, 0.65, 0.05],
    radius: 0.35,
    color: repaired ? 0x85caba : 0xcc866d,
  })
  return (p, frame) => {
    photo.position.set(0.23 * (1 - p), 0.35 + (1 - p) * 0.41, 0.38 - p * 0.56)
    photo.visible = p < 0.46
    beam.visible = p > 0.43
    const focus = frame.actor.clone().sub(root.position)
    beam.position.copy(focus.multiplyScalar(THREE.MathUtils.smoothstep(p, 0.44, 0.77)))
    beam.position.y += 0.65 + p * 0.91
    beam.scale.setScalar(1 - p * 0.56)
    if (event.broken) beam.visible &&= Math.sin(p * 40) > 0
  }
}

function developPhoto({ root, event }: Gesture): DrawGesture {
  const count = THREE.MathUtils.clamp(event.output?.[1] ?? 1, 1, 3)
  const prints = Array.from({ length: count }, () => {
    const print = new THREE.Group()
    root.add(print)
    cuboid(print, { at: [0, 0, 0], size: [0.41, 0.53, 0.025], color: ivory })
    cuboid(print, { at: [0, 0.034, 0.017], size: [0.35, 0.41, 0.013], color: 0x827561 })
    oval(print, { at: [0, 0.11, 0.032], size: [0.061, 0.074, 0.011], color: 0xcbb29d })
    oval(print, { at: [0, -0.024, 0.031], size: [0.129, 0.062, 0.012], color: 0xa39a81 })
    return print
  })
  return (p) => {
    for (const [index, print] of prints.entries()) {
      const advance = THREE.MathUtils.smoothstep(p, 0.11 * index, 0.64)
      const spread = index - (prints.length - 1) / 2
      print.position.set(spread * 0.44 * advance, 0.37 + 0.59 * advance, 0.34 + 0.27 * advance)
      print.rotation.x = (1 - advance) * 1.16
      print.rotation.z = spread * 0.11 * advance
    }
  }
}

function makeReel(root: THREE.Group, x: number) {
  const reel = new THREE.Group()
  reel.position.set(x, 0.62, 0)
  root.add(reel)
  cuboid(reel, { at: [0, 0, 0], size: [0.23, 0.31, 0.25], color: ivory })
  cuboid(reel, { at: [0, 0.1, 0.134], size: [0.151, 0.035, 0.01], color: 0xb44f54 })
  cuboid(reel, {
    at: [0.012, 0.009, 0.134],
    size: [0.031, 0.178, 0.01],
    color: 0xb44f54,
  }).rotation.z = -0.48
  oval(reel, { at: [0, 0, -0.134], size: [0.055, 0.053, 0.012], color: 0x976842 })
  return reel
}

function slotReels({ root, event }: Gesture): DrawGesture {
  const reels = [-0.28, 0, 0.28].map((x) => makeReel(root, x))
  const won = event.result?.startsWith('7 ·')
  return (progress, frame) => {
    const front = frame.actor.clone().sub(root.position)
    root.rotation.y = Math.atan2(front.x, front.z)
    reels.forEach((reel, index) => {
      const stop = 0.44 + index * 0.105
      const angle = won ? 0 : (index + 1) * Math.PI
      reel.rotation.x = progress < stop ? (progress / stop) ** 0.72 * 6 * Math.PI : angle
      if (event.broken && progress > 0.7) {
        const fall = (progress - 0.7) / 0.3
        reel.position.set((index - 1) * (0.28 + fall * 0.48), 0.62 - fall ** 2 * 0.57, fall * 0.21)
        reel.rotation.z = (index - 1) * fall * 1.15
      }
    })
  }
}

const gestures: Record<string, (gesture: Gesture) => DrawGesture> = {
  '012': bookPage,
  '014': cutPortrait,
  '015': wishOffer,
  '018': wink,
  '022': openPocket,
  '023': bookPage,
  '025': slotReels,
  '028': remotePulse,
  '030': favorSeat,
  '031': correspondence,
  '056': developPhoto,
  '064': passDose,
  '072': surgery,
  '074': (gesture) => handGem(gesture, [0x67bbbd, 0xa5dfd4, 0x4997a7]),
  '079': (gesture) => handGem(gesture, [0xd38da9, 0xeec76f, 0xafc891, 0x8dbfe6, 0xb5a6de]),
  '092': tearTicket,
}

export function gestureFor(id: string, gesture: Gesture) {
  return gestures[id]?.(gesture)
}
