import type { BufferGeometry, Group, Material, MeshBasicMaterial } from 'three'
import { addSilentMajorityMask } from './humanCostume'
import { addHumanHair } from './humanHair'
import { buildKurapikaHead } from './kurapikaHead'
import { buildMangaHead } from './mangaHead'
import { buildHisokaHead } from './hisokaHead'
import { buildZhangLeiHead } from './mangaZhangLeiHead'
import { buildMorenaHead } from './mangaMorenaHead'
import { buildLuzurusHead } from './mangaLuzurusFace'
import { buildSalesaleHead } from './mangaSalesaleHead'
import { SILENT_MAJORITY_PALETTE } from './silentMajorityPalette'
import {
  addEyeDetails,
  addFaceDetails,
  humanSkullGeometry,
  humanEyeGeometry,
} from './humanFaceDetails'
import type { HumanLook } from './humanFigure'

/** Ink, the one colour the head shares with the rest of the figure. */
const INK = 0x171318
import type { HumanProfile } from './humanProfiles'
import { CANON } from './humanProportions'

type Three = typeof import('three')

/**
 * The head is built apart from the rest of the body because it is where all the
 * variation lives: face shape, hair, eyes, and the Silent Majority mask are
 * decided per passenger, while the torso and limbs are the same model scaled.
 * Together they made one builder too long to hold in mind.
 */
export interface HumanHeadBuild {
  THREE: Three
  geometry: (THREE: Three, key: string, make: () => BufferGeometry) => BufferGeometry
  outlined: (shape: {
    THREE: Three
    geometry: BufferGeometry
    material: Material
    ink: Material
    scale?: number
  }) => Group
  glow: (colour: number, opacity: number) => MeshBasicMaterial
  profile: HumanProfile
  seen: HumanLook
  materials: { ink: Material; skin: Material; hairInk: Material }
}

const headBuilders = new Map<string, (build: HumanHeadBuild) => Group>([
  ['hisoka', buildHisokaHead],
  ['kurapika', buildKurapikaHead],
  ['prince-zhanglei', buildZhangLeiHead],
  ['morena-prudo', buildMorenaHead],
  ['prince-luzurus', buildLuzurusHead],
  ['prince-salesale', buildSalesaleHead],
])

export function buildHumanHead(build: HumanHeadBuild): Group {
  const { likeness } = build.profile
  if (likeness) return (headBuilders.get(likeness) ?? buildMangaHead)(build)
  const { THREE, geometry, outlined, glow, profile, seen, materials } = build
  const { ink, skin, hairInk } = materials
  const head = new THREE.Group()
  head.position.y = CANON.headY
  if (seen.human?.role === 'silent-majority') {
    const brass = glow(SILENT_MAJORITY_PALETTE.brass, 1)
    addSilentMajorityMask({
      THREE,
      geometry,
      outlined,
      ink,
      pale: skin,
      hair: hairInk,
      brass,
      head,
    })
    return head
  }
  const melody = seen.human?.identity === 'melody'
  addSkull(build, head, melody)
  for (const side of [-1, 1]) {
    addEye(build, head, side)
    addBrow(build, head, side)
    const ear = new THREE.Mesh(
      geometry(THREE, 'ear', () => new THREE.SphereGeometry(0.035, 6, 4)),
      skin,
    )
    ear.scale.y = 1.35
    if (melody) ear.scale.set(1.35, 1.75, 1.15)
    ear.position.x = side * 0.185
    head.add(ear)
  }
  addLowerFace(build, head, melody)
  const jawShade = new THREE.Mesh(
    geometry(THREE, 'face:jaw-shadow', () => new THREE.PlaneGeometry(0.14, 0.045)),
    glow(INK, 0.18),
  )
  jawShade.name = 'face-jaw-shadow'
  jawShade.position.set(0, -0.145, 0.135)
  jawShade.rotation.x = -0.5
  head.add(jawShade)

  addFaceDetails(build, head)

  addHumanHair({
    THREE,
    geometry,
    outlined,
    head: { group: head, hairInk, ink },
    style: profile.hairStyle,
  })

  return head
}

function addSkull(build: HumanHeadBuild, head: Group, melody: boolean) {
  const {
    THREE,
    geometry,
    outlined,
    profile,
    materials: { ink, skin },
  } = build
  const skull = outlined({
    THREE,
    geometry: geometry(THREE, `skull:${profile.face}`, () => humanSkullGeometry(build)),
    material: skin,
    ink,
  })
  skull.scale.set(
    melody ? 1.12 : profile.face === 'narrow' ? 0.82 : profile.face === 'square' ? 0.98 : 0.9,
    melody ? 0.94 : profile.face === 'round' ? 1.02 : 1.12,
    melody ? 1.02 : 0.94,
  )
  skull.name = 'human-face'
  head.add(skull)
}

function addEye(build: HumanHeadBuild, head: Group, side: number) {
  const {
    THREE,
    geometry,
    profile,
    materials: { ink },
  } = build
  const eye = new THREE.Mesh(
    geometry(THREE, 'eye:detailed', () => humanEyeGeometry(THREE)),
    ink,
  )
  eye.name = side < 0 ? 'face-eye-left' : 'face-eye-right'
  eye.position.set(side * 0.062, 0.018, 0.181)
  eye.scale.y = profile.expression === 'tired' ? 0.65 : profile.expression === 'anxious' ? 1.4 : 1
  eye.rotation.z =
    profile.expression === 'hostile' || profile.expression === 'severe'
      ? side * -0.2
      : profile.expression === 'anxious'
        ? side * 0.1
        : side * -0.08
  addEyeDetails(build, eye)
  head.add(eye)
}

function addBrow(build: HumanHeadBuild, head: Group, side: number) {
  const {
    THREE,
    geometry,
    profile,
    materials: { ink },
  } = build
  const brow = new THREE.Mesh(
    geometry(THREE, 'brow', () => new THREE.PlaneGeometry(0.064, 0.009)),
    ink,
  )
  brow.name = side < 0 ? 'face-brow-left' : 'face-brow-right'
  brow.position.set(side * 0.064, 0.06, 0.176)
  brow.scale.y = profile.expression === 'severe' ? 1.8 : 1
  brow.rotation.z =
    profile.expression === 'hostile'
      ? side * -0.28
      : profile.expression === 'anxious'
        ? side * 0.2
        : side * -0.12
  head.add(brow)
}

function addLowerFace(build: HumanHeadBuild, head: Group, melody: boolean) {
  const {
    THREE,
    geometry,
    materials: { ink, skin },
  } = build
  const nose = new THREE.Mesh(
    geometry(THREE, 'nose', () => new THREE.ConeGeometry(0.022, 0.065, 4)),
    skin,
  )
  nose.rotation.x = Math.PI / 2
  nose.name = 'face-nose'
  nose.position.set(0, -0.018, 0.195)
  if (melody) {
    nose.scale.set(1.7, 1.55, 1.45)
    nose.position.set(0, -0.026, 0.205)
  }
  head.add(nose)
  const mouth = new THREE.Mesh(
    geometry(THREE, 'mouth', () => new THREE.PlaneGeometry(0.07, 0.01)),
    ink,
  )
  mouth.position.set(0, -0.09, 0.178)
  mouth.name = 'face-mouth'
  mouth.visible = !melody
  head.add(mouth)
  if (melody) addMelodyFeatures(build, head)
}

function addMelodyFeatures(build: HumanHeadBuild, head: Group) {
  const {
    THREE,
    geometry,
    glow,
    outlined,
    materials: { ink, skin },
  } = build
  for (const side of [-1, 1]) {
    const cheek = outlined({
      THREE,
      geometry: geometry(THREE, 'melody:cheek', () => new THREE.SphereGeometry(0.075, 7, 5)),
      material: skin,
      ink,
      scale: 1.035,
    })
    cheek.name = side < 0 ? 'melody-cheek-left' : 'melody-cheek-right'
    cheek.position.set(side * 0.095, -0.075, 0.13)
    cheek.scale.set(1.12, 0.9, 0.72)
    head.add(cheek)
  }
  const lip = new THREE.Mesh(
    geometry(THREE, 'melody:lip', () => new THREE.TorusGeometry(0.054, 0.008, 4, 12, Math.PI)),
    ink,
  )
  lip.name = 'melody-mouth'
  lip.position.set(0, -0.105, 0.199)
  lip.rotation.z = Math.PI
  head.add(lip)
  for (const side of [-1, 1]) {
    const tooth = new THREE.Mesh(
      geometry(THREE, 'melody:tooth', () => new THREE.BoxGeometry(0.034, 0.05, 0.012)),
      glow(0xf4eee3, 1),
    )
    tooth.name = side < 0 ? 'melody-tooth-left' : 'melody-tooth-right'
    tooth.position.set(side * 0.018, -0.126, 0.202)
    tooth.rotation.z = side * 0.06
    head.add(tooth)
  }
}
