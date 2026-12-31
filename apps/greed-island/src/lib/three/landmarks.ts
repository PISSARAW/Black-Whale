import { makeSeaGrotto } from './seaGrotto'
import * as THREE from 'three'
import { collectionTiming, effectAge, type IslandEffect } from '../interactionEffect'
import type { Point } from '@black-whale/island-kit/geography'
import { places, type CardId, type PlaceId } from '../island'
import { castleGate } from '@black-whale/island-kit/placeLayout'
import { worldPoint } from './landscape'
import { makeCardReveal, makeSealRelease } from './landmarkEffects'
import { box, waveMark } from '@black-whale/island-kit/three/props'
import { makeArchitecture } from './architecture'
import { makeLocalScenery } from './localScenery'
import { makeDistrictDetails } from './districtDetails'
import { addUrbanStreets } from './urbanStreets'
import { makeRubicutaWildlife } from './rubicutaWildlifeScene'
import { makeShisoWildlife } from './shisoWildlifeScene'
import { makeBunzenWildlife } from './bunzenWildlifeScene'
import { makeLimeiroWildlife } from './limeiroWildlifeScene'
import { makePortWildlife } from './portWildlifeScene'
import { makeBanditWildlife } from './banditWildlifeScene'
import { makeRockLizards } from './rockLizardScene'
import { makeLakeWildlife } from './lakeWildlifeScene'
import { makeAiaiWildlife } from './aiaiWildlifeScene'
import { makeDoriasWildlife } from './doriasWildlifeScene'
import { makeSoufrabiWildlife } from './soufrabiWildlifeScene'
import { makeUrbanResidents } from './urbanResidents'

const stone = new THREE.MeshStandardMaterial({ color: '#b3a68b', roughness: 0.94 })
const slate = new THREE.MeshStandardMaterial({ color: '#55625a', roughness: 0.94 })
const brass = new THREE.MeshStandardMaterial({ color: '#e5c27b', metalness: 0.34, roughness: 0.42 })
const colors = { beacon: '#f5ae5d', 'tidal-key': '#6de3cf', echo: '#f2b77f' }

function placed(id: PlaceId) {
  const group = new THREE.Group()
  group.position.copy(worldPoint(places[id]))
  return group
}

function sealedGate() {
  const root = new THREE.Group()
  root.position.copy(worldPoint(castleGate))
  root.add(
    box([5.4, 0.42, 0.95], stone, [0, 3.03, 0]),
    box([0.38, 2.85, 0.9], stone, [-2.56, 1.4, 0]),
    box([0.38, 2.85, 0.9], stone, [2.56, 1.4, 0]),
  )

  const gate = new THREE.Group()
  gate.rotation.y = Math.PI / 2
  const seal = new THREE.Group()
  gate.add(seal)
  root.add(gate)
  const glow = new THREE.MeshStandardMaterial({
    color: '#80efe0',
    emissive: '#32b5a7',
    emissiveIntensity: 1.45,
    transparent: true,
    opacity: 0.61,
    depthWrite: false,
  })
  const bars = Array.from({ length: 7 }, (_, index) => {
    const bar = box([0.14, 2.56, 0.14], glow, [0, 1.28, (index - 3) * 0.72])
    bar.castShadow = false
    seal.add(bar)
    return bar
  })
  const inscription = new THREE.MeshStandardMaterial({
    color: '#d6ffed',
    emissive: '#69e1c8',
    emissiveIntensity: 1.1,
    transparent: true,
    depthWrite: false,
  })
  const glyph = waveMark(inscription)
  glyph.rotation.y = -Math.PI / 2
  glyph.position.set(-0.2, 1.4, 0)
  seal.add(glyph)
  return { root, animate: makeSealRelease({ gate, seal, bars, glyph, glow, inscription }) }
}

function cardSite(id: CardId, place: PlaceId) {
  const root = placed(place)
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.93, 1.08, 0.24, 8), stone)
  base.receiveShadow = true
  root.add(base, box([1.03, 0.48, 0.7], slate, [0, 0.34, 0]))
  root.add(box([1.1, 0.12, 0.76], brass, [0, 0.58, 0]))
  const card = new THREE.Group()
  const material = new THREE.MeshStandardMaterial({
    color: colors[id],
    emissive: colors[id],
    emissiveIntensity: 0.62,
    roughness: 0.49,
  })
  card.add(box([0.61, 0.89, 0.072], material, [0, 0, 0]))
  for (const z of [-0.047, 0.047]) {
    const inset = id === 'tidal-key' ? waveMark(slate) : box([0.28, 0.28, 0.018], brass, [0, 0, 0])
    inset.position.z = z
    if (id === 'tidal-key') inset.scale.setScalar(0.51)
    else inset.rotation.z = Math.PI / 4
    card.add(inset)
  }
  root.add(card)
  return { id, root, card, reveal: makeCardReveal(root, card, colors[id]) }
}

type LandmarkFrame = {
  time: number
  position: Point
  surveying: boolean
  now: number
  found: readonly CardId[]
  bridgeOpen: boolean
  effect: IslandEffect | undefined
}

function drawCard(site: ReturnType<typeof cardSite>, index: number, frame: LandmarkFrame) {
  const { time, now, found, effect } = frame
  const age =
    effect?.kind === 'card-collected' && effect.card === site.id
      ? effectAge(effect, now)
      : undefined
  const revealing = age !== undefined && age < collectionTiming.end
  const height = (site.id === 'tidal-key' ? 1.68 : 1.22) + 0.18 * Math.sin(time * 2.1 + index)
  const rotation = time * 0.9
  site.card.visible = !found.includes(site.id) || revealing
  if (revealing && age >= 0) {
    site.reveal.animate({ age, height, rotation })
  } else {
    site.card.rotation.y = rotation
    site.card.position.y = height
    site.reveal.reset()
  }
}

export function makeLandmarks(scene: THREE.Scene, villageHealed: () => boolean) {
  const gate = sealedGate()
  const details = makeDistrictDetails(scene)
  makeLocalScenery(scene)
  makeSeaGrotto(scene)
  makeArchitecture(scene)
  addUrbanStreets(scene)
  const residents = makeUrbanResidents(scene, villageHealed)
  const coastalWildlife = makeSoufrabiWildlife(scene)
  const woodlandWildlife = makeDoriasWildlife(scene)
  const vergeWildlife = makeAiaiWildlife(scene)
  const terraceWildlife = makeRubicutaWildlife(scene)
  const prairieWildlife = makeShisoWildlife(scene)
  const vergeFoxes = makeBunzenWildlife(scene)
  const townPigeons = makeLimeiroWildlife(scene)
  const portBirds = makePortWildlife(scene)
  const villageAnimals = makeBanditWildlife(scene)
  const rockLizards = makeRockLizards(scene)
  const lakeWildlife = makeLakeWildlife(scene)

  const sites = [
    cardSite('beacon', 'lookout'),
    cardSite('tidal-key', 'pool'),
    cardSite('echo', 'shrine'),
  ]
  scene.add(gate.root, ...sites.map(({ root }) => root))

  return (frame: LandmarkFrame) => {
    const { time, now, bridgeOpen, effect } = frame
    gate.animate(bridgeOpen, effect?.kind === 'seal-opened' ? effectAge(effect, now) : undefined)
    details(time)
    residents(time, frame.position)
    coastalWildlife(time, frame.position)
    woodlandWildlife(time, frame.position)
    vergeWildlife(time, frame.position)
    terraceWildlife(time, frame.position)
    prairieWildlife(time, frame.position)
    vergeFoxes(time, frame.position)
    townPigeons(time, frame.position)
    portBirds(time, frame.position)
    villageAnimals(time, frame.position)
    rockLizards(time, frame.position)
    lakeWildlife(time, frame.position)
    for (const [index, site] of sites.entries()) drawCard(site, index, frame)
  }
}
