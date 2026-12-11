import {
  BoxGeometry,
  ConeGeometry,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  type Object3D,
} from 'three'
import type { CreatureId } from '../bestiary/creatures'

const palettes: Partial<Record<CreatureId, Record<number, number>>> = {
  // Obsidian Sage and Alabaster Sage in the OAV have exposed warm brown skin.
  whiteGorilla: {
    0xd9d3be: 0xeee9dd,
    0xa7a09c: 0xbd9a7f,
    0x343745: 0x292c29,
    0x647078: 0xa08a6b,
  },
  // Episode 85 shows pale markings against midnight blue bodies.
  razorDevils: {
    0x5d6b97: 0x1e2337,
    0x738da2: 0x282e46,
    0xacf3d9: 0xe9e9df,
    0x5cae99: 0xe9e9df,
  },
  // The Riquewihr chef in episode 74 wears a white uniform and a green hat badge.
  cook: {
    0xbd8050: 0xe9b7bb,
    0xf0e4cd: 0xe8e8e4,
    0xefdbaf: 0xe5d9d4,
    0xffecc8: 0xeeeeea,
  },
}

function addChefBadge(root: Object3D) {
  const head = root.getObjectByName('head')
  if (!head) return
  const green = new MeshStandardMaterial({ color: 0x79a88d })
  const eyes = new MeshStandardMaterial({ color: 0x263933 })
  const badge = new Mesh(new SphereGeometry(1, 16, 10), green)
  badge.name = 'ova-cat-diner-badge'
  badge.scale.set(0.063, 0.047, 0.009)
  badge.position.set(0, 0.465, 0.079)
  head.add(badge)
  for (const side of [-1, 1]) {
    const ear = new Mesh(new ConeGeometry(0.019, 0.027, 3), green)
    ear.position.set(side * 0.041, 0.504, 0.082)
    const eye = new Mesh(new BoxGeometry(0.009, 0.023, 0.004), eyes)
    eye.position.set(side * 0.019, 0.467, 0.09)
    head.add(ear, eye)
  }
}

export function applyOvaCreatureWardrobe(root: Object3D, creature: CreatureId) {
  const palette = palettes[creature]
  if (!palette) return

  root.traverse((part) => {
    if (!(part instanceof Mesh) || !(part.material instanceof MeshStandardMaterial)) return
    const original = part.material.color.getHex()
    if (creature === 'cook' && original === 0x708e82) part.visible = false
    const color = palette[original]
    if (color !== undefined) part.material.color.setHex(color)
  })
  if (creature === 'cook') addChefBadge(root)
}
