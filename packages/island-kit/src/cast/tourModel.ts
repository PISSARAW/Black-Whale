import * as THREE from 'three'
import { buildHumanFigure, type HumanFigure } from '@black-whale/scene-kit/tour/humanFigure'
import { hasLikeness } from '@black-whale/scene-kit/tour/humanProfiles'
import { addFightJointVolumes } from '@black-whale/clash/fightJointVolumes'
import { improveFightFace } from '@black-whale/scene-kit/tour/fightFaceReadability'
import { improveFightBodyReadability } from '@black-whale/scene-kit/tour/fightBodyReadability'
import { castHumanLook, castHumanProfile } from './humanLook'
import { editionDetails } from './editionLooks'
import { addBomberEmblem, addGenthruPieces } from './bomberPieces'
import {
  addHisokaGreedCostume,
  addListBraces,
  showShorts,
  exposeArms,
  addTwinHelmet,
  addBarryCap,
} from './editionCostumes'
import type { HumanProfile } from '@black-whale/scene-kit/tour/humanProfiles'
import { frogHat, hagakushiHelmet, portHeadwear, sabazushiBeret } from './stageHeadwear'
import { addGoreinuVest } from './goreinuVest'
import { addKortopiCostume } from './kortopiCostume'
import { addChrolloCostume } from './chrolloCostume'
import { addBiscuitCostume } from './biscuitCostume'
import { addOvaTwinCostume } from './ovaTwinCostumes'
import {
  addBellamVest,
  addMontreuxGloves,
  exposeOvaArms,
  matchKilluaCostume,
  matchRazorCostume,
  stripeAbenganeCostume,
  styleFlightSuit,
} from './ovaCostumePieces'
import type { CastCharacter } from './types'
import type { CastNenMode } from './ten'

export type CastModelMode = 'tour' | 'clash'
export type CastModelOptions = {
  character: CastCharacter
  mode: CastModelMode
  version: number
  nenMode?: CastNenMode
}

export function modelPaint() {
  const materials = new Map<string, THREE.MeshBasicMaterial>()
  return (color: number, opacity: number) => {
    const key = `${color}:${opacity}`
    const existing = materials.get(key)
    if (existing) return existing
    const material = new THREE.MeshBasicMaterial({ color, opacity, transparent: opacity < 1 })
    materials.set(key, material)
    return material
  }
}

function addBandana(model: HumanFigure, glow: ReturnType<typeof modelPaint>) {
  const fabric = glow(0x302c30, 1)
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.185, 0.052, 24), fabric)
  band.name = 'rodriot-bandana'
  band.position.set(0, 0.119, 0)
  band.scale.z = 1.04
  const knot = new THREE.Mesh(new THREE.IcosahedronGeometry(0.037), fabric)
  knot.position.set(0.089, 0.108, -0.148)
  model.turns.getObjectByName('manga-head:rodriot')?.add(band, knot)
}

type EditionRig = {
  model: HumanFigure
  paint: ReturnType<typeof modelPaint>
  profile: HumanProfile
}

function applyIris({ model, paint }: EditionRig, color: number) {
  model.turns.traverse((node) => {
    if (node instanceof THREE.Mesh && node.name === 'eye-pupil') node.material = paint(color, 1)
  })
}

const costumePieces: Record<string, (rig: EditionRig, version: number) => void> = {
  rodriot: (rig, version) => {
    if (version === 0) addBandana(rig.model, rig.paint)
    styleFlightSuit(rig, version)
  },
  'tsezguerra-tsezugera': styleFlightSuit,
  kess: styleFlightSuit,
  'genthru-boomer': (rig, version) => addGenthruPieces({ ...rig, version }),
  bara: (rig, version) => addBomberEmblem({ ...rig, id: 'bara', version }),
  sub: (rig, version) => addBomberEmblem({ ...rig, id: 'sub', version }),
  'hisoka-morow': addHisokaGreedCostume,
  'kirua-zoldyck-killua': (rig, version) => {
    if (version === 1) matchKilluaCostume(rig)
    if (version === 2) showShorts(rig)
  },
  'gashta-bellam': addBellamVest,
  'zetsk-bellam': addBellamVest,
  kortopi: addKortopiCostume,
  'chrollo-lucilfer': addChrolloCostume,
  'biscuit-krueger-bisky': addBiscuitCostume,
  asta: exposeOvaArms,
  amana: exposeOvaArms,
  montreux: addMontreuxGloves,
  'gon-freecss': (rig, version) => {
    exposeArms(rig)
    if (version === 1) showShorts(rig)
  },
  list: addListBraces,
  goreinu: addGoreinuVest,
  razor: (rig, version) => {
    if (version === 1) matchRazorCostume(rig)
  },
  eta: (rig, version) => {
    if (version === 1) addOvaTwinCostume(rig, 'eta')
    else addTwinHelmet(rig, 'eta')
  },
  elena: (rig, version) => {
    if (version === 1) addOvaTwinCostume(rig, 'elena')
    else addTwinHelmet(rig, 'elena')
  },
  barry: (rig, version) => {
    addBarryCap(rig)
    styleFlightSuit(rig, version)
  },
  abengane: stripeAbenganeCostume,
  'responsable-du-port': portHeadwear,
  'vendeur-de-cartes-de-sort': (rig, version) => {
    if (version !== 0) frogHat(rig)
  },
  hagakushi: hagakushiHelmet,
  sabazushi: sabazushiBeret,
}

export function finishCastAppearance({ character, version }: CastModelOptions, rig: EditionRig) {
  const iris = editionDetails(character.id, version)?.iris
  if (iris !== undefined) applyIris(rig, iris)
  costumePieces[character.id]?.(rig, version)
}

export function buildCastHuman(options: CastModelOptions) {
  const { character, mode, version } = options
  const seen = castHumanLook(character, mode, options.nenMode)
  const profile = castHumanProfile(character, seen, version)
  const glow = modelPaint()
  const model = buildHumanFigure({ THREE, glow, seen, profile, auraStyle: 'visitor' })
  if (mode === 'clash') {
    addFightJointVolumes({ THREE, model, profile })?.sync()
    improveFightBodyReadability(model.root)
    improveFightFace(model, profile)
  }
  finishCastAppearance(options, { model, profile, paint: glow })
  model.animate(0, mode === 'clash' ? 'guard' : 'idle')
  model.root.name = `${mode}:${character.id}`
  const origin = editionDetails(character.id, version)
    ? 'Apparence Greed Island'
    : previewOrigin(seen.human?.identity)
  return { root: model.root, origin, figure: model }
}

function previewOrigin(identity?: string | null) {
  return hasLikeness(identity) ? 'Modèle Tour du catalogue' : 'Interprétation 3D'
}
