import * as T from 'three'
import type { AnimatedHuman } from '$film/tour/humanAnimation'
import type { Build } from './tourArchitecture'
import { plush } from './tourWitnessLocations'
import {
  bothHands,
  contactShadow,
  hand,
  knees,
  onFloor,
  seated,
  upperBody,
  wrist,
} from './tourWitnessPose'
import { flat } from '../../src/lib/scenery/arena/set'
import { coverJoints } from './tourJointFinishes'
import type { Point } from '../../src/lib/scenery/arena/types'

const ease = T.MathUtils.smoothstep
const seat = { seat: 0x555057, legs: 0x39353c, size: 0.6 }

function held(
  rig: AnimatedHuman,
  index: number,
  { geometry, at, colour }: { geometry: T.BufferGeometry; at: Point; colour: number },
) {
  const object = new T.Mesh(geometry, flat(colour))
  object.position.set(...at)
  hand(rig, index).add(object)
  return object
}

function read(rig: AnimatedHuman, x: number, { y, z = 0 }: { y: number; z?: number }) {
  rig.head.rotation.set(x, y, z)
}

function seatedHands(rig: AnimatedHuman, height = 0.945, z = 0.29) {
  bothHands(rig, [-0.14, height, z], [0.14, height, z + 0.037])
}

export function acting(set: Build, rig: AnimatedHuman, id: string) {
  const root = rig.figure.parent!
  const turn = root.rotation.y
  const calm = (t: number) => (1 - Math.cos(t * Math.PI)) * 0.016
  let motion: (t: number) => void
  switch (id) {
    case 'kurapika': {
      seated(set, rig, { seat: 0x826b70, legs: 0x54454e, size: 0.53, back: true })
      const lean = upperBody(rig)
      motion = (t) => {
        const recognition = ease(t, 0.27, 0.68)
        read(rig, 0.1 + 0.16 * recognition, { y: -0.23 + 0.46 * recognition, z: -0.028 })
        lean(0.043 + 0.062 * recognition)
        bothHands(rig, [-0.137, 0.94, 0.29], [0.108, 0.96 + 0.06 * recognition, 0.3])
      }
      break
    }
    case 'queen-oito': {
      seated(set, rig, { seat: 0xb39c9f, legs: 0x6d5e66, size: 0.56, back: true })
      const file = held(rig, 0, {
        geometry: new T.BoxGeometry(0.265, 0.327, 0.019),
        at: [0.055, -0.099, 0.028],
        colour: 0xcbb7ad,
      })
      motion = (t) => {
        const reads = ease(t, 0.17, 0.69)
        read(rig, 0.25 + 0.12 * reads, { y: 0.1 - 0.08 * reads })
        bothHands(rig, [-0.113, 1.083, 0.31], [0.118, 1.031, 0.355])
        file.rotation.set(-0.31, -0.058, 0.09)
      }
      break
    }
    case 'nobunaga-hazama': {
      seated(set, rig, { ...seat, size: 0.67 })
      coverJoints(rig, { knee: { colour: 0xd3a17c, radius: 0.075 } })
      const sword = rig.figure.getObjectByName('katana')
      if (sword) sword.visible = false
      const blade = new T.Mesh(new T.CylinderGeometry(0.019, 0.019, 0.88, 10), flat(0x28252c))
      blade.rotation.z = Math.PI / 2 - 0.055
      blade.position.set(0, 0.965, 0.35)
      rig.figure.add(blade)
      motion = (t) => {
        read(rig, 0.08 - 0.15 * ease(t, 0.25, 0.7), { y: 0.12, z: -0.033 })
        seatedHands(rig, 1.005, 0.35)
      }
      break
    }
    case 'kalluto-zoldyck': {
      motion = (t) => {
        const draw = ease(t, 0.18, 0.69)
        read(rig, 0.115 + 0.13 * draw, { y: -0.12 + 0.25 * draw, z: 0.04 })
        bothHands(rig, [-0.08, 1.05, 0.29], [0.08, 1.06 + 0.1 * draw, 0.32])
      }
      break
    }
    case 'illumi': {
      const needle = held(rig, 1, {
        geometry: new T.CylinderGeometry(0.008, 0.002, 0.21, 10),
        at: [0, -0.074, 0.039],
        colour: 0x77707f,
      })
      const top = new T.Mesh(new T.SphereGeometry(0.023, 12, 8), flat(0x98758a))
      top.position.y = 0.107
      needle.add(top)
      motion = (t) => {
        const interest = ease(t, 0.47, 0.74)
        read(rig, 0.06 - 0.13 * interest, { y: 0.17 + 0.11 * interest, z: 0 })
        wrist(rig, 1, [0.184, 1.11 + 0.1 * interest, 0.36])
        needle.rotation.z = 0.25 + t * 0.68
      }
      break
    }
    case 'biscuit-krueger': {
      const lean = upperBody(rig)
      motion = (t) => {
        const show = ease(t, 0.27, 0.65)
        read(rig, 0.05 - 0.23 * show, { y: -0.11 + 0.29 * show, z: -0.085 })
        lean(0, 0.044 + 0.022 * show)
        bothHands(
          rig,
          [-0.05, 1.07, 0.23],
          [0.22 + 0.04 * show, 1.14 + 0.27 * show, 0.22 + 0.17 * show],
        )
      }
      break
    }
    case 'goreinu': {
      seated(set, rig, { ...seat, size: 0.72 })
      const lean = upperBody(rig)
      motion = (t) => {
        const surge = ease(t, 0.12, 0.43)
        lean(0.12 + 0.18 * surge)
        read(rig, -0.12 - 0.13 * surge, { y: -0.15 + 0.36 * surge, z: 0.025 })
        seatedHands(rig, 0.958, 0.36)
      }
      break
    }
    case 'killua': {
      onFloor(set, rig, 'killua')
      motion = (t) => {
        const tracks = ease(t, 0.16, 0.53),
          check = ease(t, 0.53, 0.86)
        read(rig, -0.1 - 0.25 * tracks + 0.35 * check, { y: 0.2 - 0.5 * check, z: -0.022 * check })
        rig.torso.rotation.z = -0.048 * check
        bothHands(rig, [-0.22, 0.93, 0.22], [0.2, 1.11 - 0.08 * check, 0.32])
      }
      break
    }
    case 'alluka': {
      onFloor(set, rig, 'alluka')
      const toy = plush(set, [0, 0, 0], 0.36)
      motion = (t) => {
        const surprise = ease(t, 0.14, 0.53),
          glances = ease(t, 0.64, 0.92)
        read(rig, -0.07 - 0.25 * surprise + 0.1 * glances, {
          y: -0.19 + 0.23 * surprise + 0.56 * glances,
          z: -0.08 * glances,
        })
        const y = 1.044 + 0.053 * surprise
        toy.position.copy(rig.figure.localToWorld(new T.Vector3(0, y - 0.205, 0.329)))
        toy.rotation.y = turn - 0.24
        bothHands(rig, [-0.126, y, 0.387], [0.121, y - 0.016, 0.392])
      }
      break
    }
    case 'leorio-paradinight': {
      const lean = upperBody(rig)
      const clipboard = held(rig, 0, {
        geometry: new T.BoxGeometry(0.235, 0.31, 0.023),
        at: [0.033, -0.156, 0.027],
        colour: 0x99978c,
      })
      const page = new T.Mesh(new T.PlaneGeometry(0.204, 0.261), flat(0xcac0b4))
      page.position.z = 0.013
      clipboard.add(page)
      motion = (t) => {
        const alarm = ease(t, 0.15, 0.57)
        lean(0.04 + 0.15 * alarm)
        read(rig, -0.045 - 0.12 * alarm, { y: 0.06 + 0.27 * alarm, z: 0.035 })
        wrist(rig, 0, [-0.12, 1.15 - 0.175 * alarm, 0.31])
        wrist(rig, 1, [0.29, 1.08, 0.2 + 0.15 * alarm])
        clipboard.rotation.set(0.16, 0.18, -0.21)
      }
      break
    }
    case 'franklin-bordeau': {
      seated(set, rig, { seat: 0x454451, legs: 0x2d2b32, size: 0.85, back: true })
      motion = (t) => {
        read(rig, -0.02 - 0.11 * ease(t, 0.24, 0.7), { y: 0.08, z: -0.012 })
        seatedHands(rig, 0.99, 0.34)
      }
      break
    }
    case 'phinks-magcub': {
      const teal = 0x075044
      coverJoints(rig, {
        shoulder: { colour: teal, radius: 0.071 },
        elbow: { colour: teal, radius: 0.055 },
        shoulderInset: 0.02,
      })
      knees(
        rig,
        [
          [0.12, 0.1],
          [-0.12, 0.34],
        ],
        { spread: 0.108 },
      )
      const lean = upperBody(rig)
      motion = (t) => {
        const leans = ease(t, 0.23, 0.68)
        lean(0.06 + 0.13 * leans, 0.04)
        read(rig, -0.09, { y: 0.28 + 0.15 * leans, z: 0.016 })
        wrist(rig, 1, [0.201, 0.981, 0.16])
      }
      break
    }
    case 'feitan-portor': {
      const lean = upperBody(rig)
      motion = (t) => {
        lean(0.02, -0.07)
        read(rig, 0.18 - 0.26 * ease(t, 0.45, 0.82), { y: 0.25, z: -0.035 })
        bothHands(rig, [-0.08, 1.095, 0.24], [0.055, 1.07, 0.269])
      }
      break
    }
    case 'shizuku-murasaki': {
      seated(set, rig, { ...seat, size: 0.56, back: true })
      motion = (t) => {
        const adjust = ease(t, 0.15, 0.39) * (1 - ease(t, 0.63, 0.94))
        read(rig, 0.06 - 0.1 * adjust, { y: 0.16, z: 0.06 * adjust })
        const rest = new T.Vector3(0.16, 0.95, 0.27)
        const temple = rig.figure.worldToLocal(
          rig.head.localToWorld(new T.Vector3(0.144, 0.022, 0.123)),
        )
        const grip = rest.lerp(temple, adjust)
        wrist(rig, 1, [grip.x, grip.y, grip.z])
        wrist(rig, 0, [-0.15, 0.958, 0.35])
      }
      break
    }
    case 'bonolenov-ndongo': {
      const bandage = 0xa7bbc8
      coverJoints(rig, {
        shoulder: { colour: bandage, radius: 0.073 },
        elbow: { colour: bandage, radius: 0.055 },
        knee: { colour: bandage, radius: 0.068 },
        shoulderInset: 0.014,
      })
      knees(
        rig,
        [
          [0.09, 0.1],
          [-0.09, 0.28],
        ],
        { spread: 0.085 },
      )
      motion = (t) => {
        const brace = ease(t, 0.45, 0.81)
        read(rig, -0.04 - 0.08 * brace, { y: 0.17 + 0.17 * brace })
        wrist(rig, 0, [-0.218, 1.12 - 0.12 * brace, 0.077])
        wrist(rig, 1, [0.11, 1.01 + 0.12 * brace, 0.175])
      }
      break
    }
    case 'melody': {
      seated(set, rig, { ...seat, size: 0.49 })
      const flute = rig.figure.getObjectByName('signature-flute')!
      hand(rig, 1).add(flute)
      flute.position.set(0, -0.065, 0.033)
      motion = (t) => {
        const listens = ease(t, 0.23, 0.73)
        read(rig, 0.105 - 0.18 * listens, { y: -0.02 + 0.35 * listens, z: -0.15 * listens })
        wrist(rig, 1, [0.14, 1.1 - 0.13 * listens, 0.29])
        wrist(rig, 0, [-0.15, 1.05, 0.31])
        flute.rotation.z = Math.PI * 0.48
      }
      break
    }
    case 'abengane': {
      seated(set, rig, { ...seat, size: 0.57, back: true })
      const writing = held(rig, 1, {
        geometry: new T.CylinderGeometry(0.008, 0.01, 0.17, 10),
        at: [0, -0.074, 0.031],
        colour: 0x44343c,
      })
      const lean = upperBody(rig)
      motion = (t) => {
        const takesNote = ease(t, 0.46, 0.74)
        read(rig, -0.03 + 0.29 * takesNote, { y: 0.19 - 0.34 * takesNote, z: -0.035 })
        lean(0.092 + 0.063 * takesNote)
        wrist(rig, 1, [0.14, 0.984 + takesNote * 0.05, 0.37])
        wrist(rig, 0, [-0.14, 1.0, 0.31])
        writing.rotation.z = 0.35 + Math.sin(t * 21) * 0.12 * takesNote
      }
      break
    }
    default:
      motion = (t) => {
        read(rig, 0.055 - calm(t), { y: 0.13 })
        rig.torso.rotation.x = calm(t)
      }
  }
  contactShadow(set, rig, id === 'killua' || id === 'alluka')
  set.move.push(motion)
}
