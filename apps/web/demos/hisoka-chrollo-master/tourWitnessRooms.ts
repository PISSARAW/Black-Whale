import * as T from 'three'
import { box, sign, type Build } from './tourArchitecture'
import { panel } from './tourBroadcast'
import { portrait } from './tourRemoteCast'
import { dressWitness, guestLooks } from './tourWitnessWardrobe'
import { acting } from './tourWitnessActing'
import { electronicsShop, hotelRoom, zoldyckRoom } from './tourWitnessLocations'
import type { Point } from '../../src/lib/scenery/arena/types'

type StandardInterior = 'hideout' | 'clinic' | 'apartment' | 'club'
type Interior =
  StandardInterior | 'meeting' | 'travel' | 'guest' | 'lounge' | 'zoldyck' | 'television'
type Camera = [from: Point, look: Point, lens: number, travel: Point]
type Viewer = { id: string; at: Point; turn: number }
type Room = { interior: Interior; camera: Camera; cast: Viewer[]; centre?: Point; screen?: number }

const solo = (id: string, at: Point = [-0.78, 0, -0.55], turn = 2.37): Viewer => ({ id, at, turn })
const shopCast = [
  solo('phinks-magcub', [-1.16, 0, 0.03], 2.2),
  solo('feitan-portor', [-0.88, 0, -1.23], 2.34),
  solo('shizuku-murasaki', [-0.27, 0, -0.73], 2.31),
  solo('bonolenov-ndongo', [-0.2, 0, -1.92], 2.25),
]

export const spectatorRooms: Record<number, Room> = {
  136: {
    interior: 'meeting',
    camera: [[2.66, 1.38, -0.53], [0.0, 1.14, -1.54], 47, [-0.25, 0.04, -0.07]],
    cast: [solo('kurapika', [-0.8, 0, -0.4], 2.34), solo('queen-oito', [-1.53, 0, -1.91], 0.89)],
  },
  137: {
    interior: 'hideout',
    camera: [[2.62, 1.32, -0.22], [0.06, 1.22, -1.61], 51, [-0.19, 0.02, -0.05]],
    cast: [
      solo('nobunaga-hazama', [-0.99, 0, 0.04], 2.26),
      solo('franklin-bordeau', [-0.68, 0, -1.34], 2.26),
    ],
    screen: 2.05,
  },
  138: {
    interior: 'zoldyck',
    camera: [[2.5, 1.49, -0.5], [0.06, 1.35, -1.54], 48, [-0.13, -0.04, -0.08]],
    cast: [solo('illumi', [-0.95, 0, -0.18], 2.3), solo('kalluto-zoldyck', [-0.55, 0, -1.2], 2.45)],
  },
  139: {
    interior: 'lounge',
    camera: [[2.04, 1.29, -0.61], [0.16, 1.19, -1.5], 46, [-0.2, -0.025, -0.03]],
    cast: [solo('biscuit-krueger', [-0.51, 0, -0.5], 2.44)],
  },
  140: {
    interior: 'club',
    camera: [[2.39, 1.39, -0.59], [0.07, 1.2, -1.49], 46, [-0.19, 0.03, -0.07]],
    cast: [solo('goreinu', [-0.67, 0, -0.47], 2.43)],
    centre: [0.89, 1.55, -2.52],
  },
  141: {
    interior: 'travel',
    camera: [[2.39, 1.24, -0.26], [0.08, 0.9, -1.32], 51, [-0.22, -0.035, -0.16]],
    cast: [solo('killua', [-0.81, 0, 0.04], 2.23), solo('alluka', [-0.69, 0, -0.91], 2.33)],
  },
  142: {
    interior: 'clinic',
    camera: [[2.41, 1.64, -0.56], [0.19, 1.47, -1.45], 47, [-0.15, 0.03, -0.07]],
    cast: [solo('leorio-paradinight', [-0.63, 0, -0.38], 2.37)],
    centre: [0.94, 1.55, -2.64],
  },
  143: {
    interior: 'television',
    camera: [[3.33, 1.55, -0.77], [0.0, 1.25, -1.48], 54, [-0.23, 0.035, -0.05]],
    cast: shopCast,
  },
  144: {
    interior: 'television',
    camera: [[2.89, 1.39, -1.13], [0.05, 1.2, -1.67], 51, [-0.15, 0.028, -0.08]],
    cast: shopCast,
  },
  145: {
    interior: 'guest',
    camera: [[2.23, 1.32, -0.53], [0.09, 1.17, -1.47], 46, [-0.18, 0.025, -0.07]],
    cast: [solo('melody', [-0.77, 0, -0.4], 2.35)],
  },
  146: {
    interior: 'apartment',
    camera: [[2.26, 1.4, -0.38], [0.11, 1.25, -1.4], 44, [-0.15, 0.015, -0.1]],
    cast: [solo('abengane', [-0.73, 0, -0.52], 2.41)],
    centre: [0.86, 1.54, -2.53],
  },
}

const finishes = {
  hideout: { wall: 0x49474d, stage: 0x454349, cabinet: 0x38373b, accent: 0x636168 },
  clinic: { wall: 0x696e70, stage: 0x5b5e60, cabinet: 0x4d5358, accent: 0x8a908b },
  apartment: { wall: 0x685e67, stage: 0x564f55, cabinet: 0x4c424b, accent: 0x8b7b82 },
  club: { wall: 0x62616a, stage: 0x4c4a4b, cabinet: 0x4e454b, accent: 0x746e75 },
} as const

function windowWall(set: Build, type: StandardInterior) {
  const { wall, stage, accent } = finishes[type]
  box(set, [7.8, 0.11, 7.6], { at: [0, -0.062, -0.8], color: stage })
  box(set, [7.8, 3.8, 0.14], { at: [0, 1.86, -3.67], color: wall })
  box(set, [0.14, 3.8, 7.65], { at: [-3.63, 1.86, -0.8], color: wall })
  box(set, [0.14, 3.8, 7.65], { at: [3.59, 1.86, -0.8], color: wall })
  box(set, [7.8, 0.12, 7.6], { at: [0, 3.64, -0.8], color: stage })
  box(set, [7.15, 0.11, 0.041], { at: [0, 0.057, -3.58], color: accent })
  if (type === 'hideout') {
    for (const x of [-2.48, -1.1, 0.28, 1.66, 3.04])
      box(set, [0.027, 3.17, 0.057], { at: [x, 1.62, -3.58], color: 0x38373b })
    box(set, [1.36, 0.083, 0.3], { at: [-1.74, 2.5, -3.4], color: 0x7b767a })
    box(set, [1.12, 0.029, 0.22], { at: [-1.74, 2.46, -3.4], color: 0xbfbbba })
    return
  }
  const windowColour = type === 'apartment' ? 0x797581 : 0x74767e
  box(set, [1.68, 1.47, 0.07], { at: [-1.6, 1.93, -3.56], color: 0x383842 })
  box(set, [1.54, 1.32, 0.08], { at: [-1.6, 1.94, -3.52], color: windowColour })
  for (const x of [-2.25, -1.59, -0.95])
    box(set, [0.033, 1.32, 0.027], { at: [x, 1.94, -3.466], color: 0x47474e })
  box(set, [1.64, 0.045, 0.08], { at: [-1.6, 1.76, -3.45], color: 0x52505a })
  box(set, [1.8, 0.062, 0.28], { at: [-1.6, 1.24, -3.42], color: accent })
}

function roomDetails(set: Build, type: StandardInterior) {
  switch (type) {
    case 'club': {
      box(set, [1.57, 0.087, 0.43], { at: [-1.38, 0.55, -2.54], color: 0x65585d })
      for (const x of [-0.78, -1.99])
        box(set, [0.082, 0.55, 0.31], { at: [x, 0.276, -2.54], color: 0x4a424a })
      const ball = new T.Mesh(
        new T.SphereGeometry(0.127, 18, 12),
        new T.MeshBasicMaterial({ color: 0xb39c84 }),
      )
      ball.position.set(-1.22, 0.72, -2.54)
      set.root.add(ball)
      break
    }
    case 'clinic':
      sign(set, [-1.18, 2.66, -3.35], { text: 'MEDICAL FACULTY', width: 1.35 })
      box(set, [1.8, 0.7, 0.47], { at: [-1.25, 0.35, -2.45], color: 0x7d7e82 })
      box(set, [0.3, 0.04, 0.43], { at: [-0.65, 0.73, -2.45], color: 0xaaa7a2 })
      break
    case 'apartment': {
      box(set, [1.54, 0.094, 0.36], { at: [-1.47, 0.8, -2.54], color: 0x756774 })
      box(set, [0.92, 0.057, 0.22], { at: [-1.47, 0.871, -2.54], color: 0x38303a })
      box(set, [0.08, 0.77, 0.24], { at: [-1.89, 0.38, -2.54], color: 0x5b525c })
      box(set, [0.08, 0.77, 0.24], { at: [-1.04, 0.38, -2.54], color: 0x5b525c })
      const ledge = box(set, [0.46, 0.28, 0.05], { at: [-1.43, 1.42, -2.67], color: 0x524952 })
      ledge.rotation.x = -0.19
      break
    }
    default:
      break
  }
}

export function remoteWitness(set: Build, texture: T.Texture, id: number) {
  const { interior, cast, centre = [0.84, 1.5, -2.83], screen = 1.94 } = spectatorRooms[id]
  if (
    interior === 'travel' ||
    interior === 'meeting' ||
    interior === 'guest' ||
    interior === 'lounge'
  )
    hotelRoom(set, texture, interior)
  else if (interior === 'television') electronicsShop(set, texture)
  else if (interior === 'zoldyck') zoldyckRoom(set, texture)
  else {
    windowWall(set, interior)
    roomDetails(set, interior)
    const [x, y, z] = centre
    const tvBase = y - (screen * 9) / 32 - 0.071
    const { cabinet, accent } = finishes[interior]
    box(set, [screen + 0.3, tvBase, 0.49], { at: [x, tvBase / 2, z - 0.18], color: cabinet })
    box(set, [screen + 0.36, 0.06, 0.56], { at: [x, tvBase + 0.028, z - 0.18], color: accent })
    panel(set, texture, { at: centre, width: screen, frame: true })
  }
  for (const viewer of cast) {
    const actor = portrait(set, { ...viewer, look: guestLooks[viewer.id] })
    dressWitness(actor, viewer.id)
    acting(set, actor, viewer.id)
    if (viewer.id === 'abengane') {
      const at = actor.figure.localToWorld(new T.Vector3(0.08, 0.95, 0.52))
      const table = box(set, [0.76, 0.062, 0.46], {
        at: [at.x, at.y - 0.04, at.z],
        color: 0x5f5053,
      })
      table.rotation.y = viewer.turn
      const page = box(set, [0.29, 0.013, 0.21], {
        at: [at.x, at.y - 0.003, at.z],
        color: 0xb3a7a4,
      })
      page.rotation.y = viewer.turn
      box(set, [0.13, at.y - 0.09, 0.13], { at: [at.x, at.y * 0.5 - 0.04, at.z], color: 0x40393e })
    }
  }
}
