import * as THREE from 'three'
import { materialCreature } from '../three/materialCreatures'
import { gorilla, devils } from './nenCreatureModels'
import type { CreatureId } from './creatures'
import { joint } from './creatureModelParts'
import { cook, cyclops, lizard, puffball, horse, rat } from './islandCreatureModels'
import {
  oneEye,
  slime,
  worm,
  swarm,
  wolf,
  wolfPack,
  beetle,
  owl,
  fish,
  genie,
} from './wildCreatureModels'
import {
  angel,
  mermaid,
  silverDog,
  cookie,
  fairy,
  smallReptile,
  locust,
  panda,
} from './summonedCreatureModels'

const builders: Record<CreatureId, (root: THREE.Group) => void> = {
  cook,
  cyclops,
  lizard,
  puffball,
  horse,
  rat,
  oneEye,
  slime,
  worm,
  swarm,
  wolfPack,
  wolfChief: (root) => wolf(root, true),
  beetle,
  owl,
  angel,
  galgaida: fish,
  genie,
  fairyKing: fairy,
  imp: (root) => fairy(root, true),
  mermaid,
  dino: smallReptile,
  dragon: (root) => smallReptile(root, true),
  locust,
  butterfly: (root) =>
    materialCreature(root, {
      key: 0,
      id: '054',
      form: 'creature',
      name: 'Papillon millénaire',
      size: 1,
      point: { x: 0, y: 0 },
    }),
  silverDog,
  panda,
  exorcismBeast: (root) => worm(root, true),
  whiteGorilla: (root) => gorilla(root, 0xd9d3be, 0xa7a09c),
  blackGorilla: (root) => gorilla(root, 0x343745, 0x647078),
  razorDevils: devils,
  cookie,
}

const fieldScale: Partial<Record<CreatureId, number>> = {
  cyclops: 0.82,
  horse: 0.82,
  lizard: 0.85,
  puffball: 0.8,
  rat: 0.86,
  wolfPack: 0.84,
}

export function createCreatureModel(id: CreatureId) {
  const root = new THREE.Group()
  root.name = id
  const body = joint(root, 'body')
  builders[id](body)
  const scale = fieldScale[id] ?? 1
  body.scale.setScalar(scale)
  const bounds = new THREE.Box3().setFromObject(body)
  body.position.y = -bounds.min.y
  return root
}
