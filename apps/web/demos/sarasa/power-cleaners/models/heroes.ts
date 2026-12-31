import * as T from 'three'
import { buildCastModel } from '../../../../src/lib/scenery/meteor-city/cast/castModel'
import {
  createExpressionFace,
  drawExpressionFace,
} from '@black-whale/scene-kit/tour/expressions/faceRig'
import { EXPRESSION_REST } from '@black-whale/scene-kit/tour/expressions/types'
import { faceFeatures, type Cleaner } from './cleaner-profiles'
import { mangaCivilProfile, dressMangaCivil } from './civilian-manga'
export { cleaners } from './cleaner-profiles'
import type { HumanProfile } from '@black-whale/scene-kit/tour/humanProfiles'
import {
  box,
  cable,
  group,
  ink,
  ivory,
  material,
  oval,
  panel,
  steel,
  torus,
  tube,
} from './geometry'

type Cast = ReturnType<typeof buildCastModel>
const armorNavy = 0x263855
const lensDark = 0x192640

function helmet(head: T.Object3D, cleaner: Cleaner) {
  head.clear()
  const shell = oval(head, 'helmet-shell', {
    radii: [0.197, 0.214, 0.216],
    at: [0, 0.012, -0.022],
    color: cleaner.color,
    metal: 0.3,
  })
  shell.rotation.x = 0.18
  oval(head, 'chin-guard', {
    radii: [0.164, 0.101, 0.17],
    at: [0, -0.09, 0.033],
    color: armorNavy,
    metal: 0.23,
  })
  oval(head, 'jaw-plate', {
    radii: [0.149, 0.076, 0.097],
    at: [0, -0.109, 0.129],
    color: ivory,
    metal: 0.2,
  })
  const band = group('optical-band', head)
  for (const side of [-1, 1]) {
    const glass = oval(band, side < 0 ? 'optic-left' : 'optic-right', {
      radii: [0.095, 0.055, 0.074],
      at: [side * 0.078, 0.025, 0.165],
      color: lensDark,
      metal: 0.48,
    })
    glass.rotation.y = side * -0.31
    glass.rotation.z = side * -0.1
    const stripe = oval(band, 'optic-reflection', {
      radii: [0.075, 0.009, 0.012],
      at: [side * 0.078, 0.045, 0.228],
      color: cleaner.light,
      metal: 0.45,
    })
    stripe.rotation.y = side * -0.29
    const cover = torus(head, 'ear-filter-rim', {
      major: 0.038,
      minor: 0.011,
      at: [side * 0.179, -0.05, -0.012],
      color: steel,
    })
    cover.rotation.y = (side * Math.PI) / 2
    const disc = oval(head, 'ear-filter-case', {
      radii: [0.017, 0.032, 0.031],
      at: [side * 0.19, -0.05, -0.012],
      color: ink,
      metal: 0.34,
    })
    disc.rotation.x = 0.2
  }
  panel(head, 'bridge-separator', {
    points: [
      [-0.013, 0.082],
      [0.02, 0.067],
      [0.023, -0.026],
      [-0.015, -0.035],
    ],
    depth: 0.015,
    color: ivory,
    at: [0, 0, 0.227],
    bevel: 0.003,
  })
  const crest = cable(head, 'crown-inlay', {
    points: [
      [-0.15, 0.093, 0.092],
      [-0.071, 0.177, 0.118],
      [cleaner.crest * 0.07, 0.211, 0.039],
      [0.101, 0.184, -0.093],
      [0.125, 0.132, -0.168],
    ],
    radius: 0.014,
    color: cleaner.light,
  })
  crest.material = material(cleaner.light, 0.32)
  torus(head, 'chin-filter-rim', {
    major: 0.028,
    minor: 0.009,
    at: [0.097, -0.111, 0.198],
    color: ink,
  })
  torus(head, 'chin-filter-insert', {
    major: 0.015,
    minor: 0.005,
    at: [0.097, -0.111, 0.207],
    color: cleaner.light,
    metal: 0.24,
    glow: 0.12,
  })
  for (const side of [-1, 1]) {
    const ear = panel(head, 'rear-spoiler', {
      points: [
        [-0.049, -0.037],
        [0.035, 0.035],
        [0.094, 0.055],
        [0.022, -0.042],
      ],
      depth: 0.013,
      color: cleaner.color,
      at: [side * 0.135, 0.065, -0.191],
      bevel: 0.007,
    })
    ear.rotation.y = side * 0.36
  }
}

function armor(cast: Cast, cleaner: Cleaner) {
  const { rig, model } = cast
  helmet(rig.head, cleaner)
  const torso = group('armor-chest', rig.torso)
  torso.scale.set(1 / rig.torso.scale.x, 1 / rig.torso.scale.y, 1 / rig.torso.scale.z)
  const w = 0.173 * cast.profile.shoulders
  panel(torso, 'chest-background', {
    points: [
      [-w, 0.236],
      [-w, 0.071],
      [-w * 0.35, -0.118],
      [w * 0.73, -0.112],
      [w, 0.08],
      [w, 0.205],
      [w * 0.23, 0.259],
    ],
    depth: 0.017,
    color: ivory,
    at: [0, 0, 0.145],
  })
  panel(torso, 'asymmetric-color-yoke', {
    points: [
      [-w, 0.233],
      [-w, 0.091],
      [-w * 0.31, -0.057],
      [w * 0.95, 0.115],
      [w, 0.214],
      [w * 0.3, 0.239],
      [0.046, 0.201],
    ],
    depth: 0.019,
    color: cleaner.color,
    at: [0, 0, 0.163],
  })
  panel(torso, 'panel-highlight', {
    points: [
      [-w * 0.93, 0.208],
      [-w * 0.91, 0.184],
      [-w * 0.21, 0.119],
      [-w * 0.02, 0.127],
      [-w * 0.4, 0.195],
    ],
    depth: 0.008,
    color: cleaner.light,
    at: [0, 0, 0.185],
    bevel: 0.002,
  })
  torus(torso, 'chest-coupler-rim', {
    major: 0.033,
    minor: 0.009,
    at: [0.068, 0.074, 0.201],
    color: steel,
  })
  torus(torso, 'chest-coupler-indicator', {
    major: 0.019,
    minor: 0.005,
    at: [0.068, 0.074, 0.209],
    color: cleaner.light,
    metal: 0.2,
    glow: 0.3,
  })
  const belt = group('utility-belt', rig.figure, [0, 0.84, 0])
  oval(belt, 'belt-webbing', {
    radii: [0.167, 0.047, 0.125],
    at: [0, 0, 0],
    color: ink,
    metal: 0.08,
  })
  box(belt, 'buckle', {
    size: [0.098, 0.066, 0.044],
    at: [0, 0, 0.13],
    color: steel,
    radius: 0.014,
    metal: 0.42,
  })
  for (const side of [-1, 1]) {
    box(belt, 'belt-pouch', {
      size: [0.072, 0.101, 0.072],
      at: [side * 0.126, -0.035, 0.092],
      color: armorNavy,
    })
    box(belt, 'belt-pouch-lid', {
      size: [0.078, 0.032, 0.072],
      at: [side * 0.126, 0.015, 0.096],
      color: cleaner.color,
    })
    const i = side < 0 ? 0 : 1
    const plate = oval(rig.arms[i], 'shoulder-shell', {
      radii: [0.093, 0.098, 0.103],
      at: [side * 0.02, -0.051, 0.004],
      color: cleaner.color,
      metal: 0.23,
    })
    plate.rotation.z = side * 0.17
    oval(rig.arms[i], 'shoulder-inlay', {
      radii: [0.064, 0.058, 0.014],
      at: [side * 0.027, -0.045, 0.098],
      color: cleaner.light,
      metal: 0.15,
    })
    tube(model.joints.elbows[i], 'forearm-guard', {
      a: [0, -0.093, 0],
      b: [0, -0.237, 0],
      ra: 0.065,
      rb: 0.047,
      color: ivory,
    })
    tube(model.joints.elbows[i], 'wrist-seal', {
      a: [0, -0.235, 0],
      b: [0, -0.265, 0],
      ra: 0.052,
      rb: 0.049,
      color: cleaner.color,
    })
    box(model.joints.elbows[i], 'control-bracer', {
      size: [0.066, 0.077, 0.015],
      at: [0, -0.136, 0.064],
      color: cleaner.color,
      radius: 0.009,
      metal: 0.18,
    })
    oval(model.joints.knees[i], 'knee-cap', {
      radii: [0.074, 0.075, 0.035],
      at: [0, -0.015, 0.076],
      color: cleaner.color,
      metal: 0.21,
    })
    box(model.joints.knees[i], 'shin-guard', {
      size: [0.086, 0.215, 0.035],
      at: [0, -0.211, 0.056],
      color: ivory,
      radius: 0.016,
    })
    box(model.joints.knees[i], 'shin-tab', {
      size: [0.043, 0.095, 0.013],
      at: [0, -0.173, 0.078],
      color: cleaner.light,
      radius: 0.009,
    })
    oval(model.joints.feet[i], 'boot-toecap', {
      radii: [0.075, 0.046, 0.078],
      at: [0, 0.008, 0.075],
      color: armorNavy,
      metal: 0.1,
    })
  }
}

export function makeCleaner(cleaner: Cleaner, armored: boolean) {
  const id = `clean-${cleaner.id}-${armored ? 'armor' : 'civil'}`
  const profile: Partial<HumanProfile> = {
    ...cleaner.profile,
    expression: 'neutral',
    likeness: `clean-${cleaner.id}`,
    faceFeatures: faceFeatures[cleaner.id],
    ...(!armored ? mangaCivilProfile(cleaner.id) : {}),
  }
  if (armored)
    Object.assign(profile, {
      jacket: armorNavy,
      trousers: armorNavy,
      shirt: ink,
      skin: ivory,
      hair: ink,
      hairStyle: 'shaved',
      clothing: 'combat',
      signatures: [],
    })
  const cast = buildCastModel({ identity: id, design: { profile } })
  const clips = motion(cast)
  if (armored) armor(cast, cleaner)
  else {
    dressMangaCivil(cast, cleaner.id)
    clips.push(civilianFace(cast, cleaner.id))
  }
  const root = cast.model.root
  root.name = id
  root.userData = { role: cleaner.id, outfit: armored ? 'armor' : 'civil', poseable: true }
  return { root, clips }
}

function civilianFace(cast: Cast, id: string) {
  const { head } = cast.rig
  const mouth = head.getObjectByName('face-mouth')
  const face = createExpressionFace({
    THREE: T,
    head,
    skin: cast.profile.skin,
    mouth: mouth instanceof T.Mesh ? mouth : undefined,
  })
  const smile =
    id === 'orange' ? 0.33 : id === 'red' || id === 'yellow' || id === 'green' ? 0.21 : 0.07
  drawExpressionFace(face, {
    ...EXPRESSION_REST,
    eye: 1.04,
    smile,
    lift: id === 'orange' ? 0.005 : 0.001,
  })
  const times = [0, 0.73, 0.81, 0.94, 1.44]
  const tracks = face.eyes.map(({ node }) => {
    const data = [1, 1, 0.045, 1, 1].flatMap((f) => [node.scale.x, node.scale.y * f, node.scale.z])
    return new T.VectorKeyframeTrack(`${node.name}.scale`, times, data)
  })
  return new T.AnimationClip('Blink', 1.44, tracks)
}

export function makeWitness(id: string, jacket: number, skin: number) {
  const cast = buildCastModel({
    identity: id,
    design: {
      profile: {
        frame: 'child',
        jacket,
        skin,
        hair: 0x362b2d,
        hairStyle: 'short',
        expression: 'neutral',
        likeness: null,
      },
    },
  })
  cast.model.root.name = id
  return { root: cast.model.root, clips: motion(cast) }
}

function motion(cast: Cast) {
  const { rig, model } = cast
  rig.head.name = 'head'
  const joints = [...rig.arms, ...rig.legs, ...model.joints.elbows, ...model.joints.knees, rig.head]
  const rest = joints.map((part) => part.rotation.clone())
  const times = [0, 0.4, 0.8, 1.2, 1.6]
  const make = (name: string, stride: number, wave: number) =>
    new T.AnimationClip(
      name,
      1.6,
      joints.map((part, i) => {
        const samples = times.flatMap((time) => {
          const phase = (time / 1.6) * Math.PI * 2
          const rot = rest[i].clone()
          const side = i % 2 ? -1 : 1
          if (i < 2)
            rot.x +=
              side * Math.sin(phase) * stride * 0.73 - (i === 1 ? wave * Math.sin(phase * 0.5) : 0)
          else if (i < 4) rot.x -= side * Math.sin(phase) * stride
          else if (i < 6)
            rot.x -=
              Math.max(0, Math.sin(phase) * side) * stride * 0.42 +
              (i === 5 ? wave * 0.48 * Math.sin(phase * 0.5) : 0)
          else if (i < 8) rot.x += Math.max(0, Math.sin(phase) * side) * stride * 0.64
          else rot.y += Math.sin(phase) * 0.08
          return new T.Quaternion().setFromEuler(rot).toArray()
        })
        return new T.QuaternionKeyframeTrack(`${part.name}.quaternion`, times, samples)
      }),
    )
  return [make('Idle', 0.032, 0), make('Walk', 0.53, 0), make('Signal', 0.035, 0.87)]
}
