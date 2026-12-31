import * as THREE from 'three'
import { guideSign } from '@black-whale/island-kit/three/props'
import type { Ground, Space } from './space'

type RoomType =
  | 'eta'
  | 'market'
  | 'magic'
  | 'casino'
  | 'tavern'
  | 'table'
  | 'gym'
  | 'castle'
  | 'treasury'
  | 'study'
  | 'clinic'
  | 'studio'
  | 'school'
  | 'video'
  | 'club'
  | 'guild'

const types: Record<string, RoomType> = {
  'Salle d’Eta': 'eta',
  'Maison commune': 'table',
  'Caveau de Riquewihr': 'tavern',
  Comptoir: 'market',
  'Wig & Pen': 'study',
  Amandine: 'market',
  'Boutique de sorts': 'magic',
  'Comptoir d’échange': 'market',
  'Bureau du port': 'study',
  'Tour d’Elena': 'eta',
  'Commerce de poisson': 'market',
  'Bar de Bopobo': 'tavern',
  'Défi du feu': 'tavern',
  Gymnase: 'gym',
  'Salle de balle': 'gym',
  'Machines à sous': 'casino',
  Casino: 'casino',
  'Édifice de la princesse': 'castle',
  'Pièce de Dwun et List': 'study',
  'Salle du banquet': 'table',
  'Choix des trois cartes': 'treasury',
  'Chambre de réunion': 'guild',
  'Salle du 4e sous-sol': 'treasury',
  Restaurant: 'table',
  Boutique: 'market',
  'Studio photo': 'studio',
  'Agence des refuges': 'study',
  Vidéoclub: 'video',
  'École de langues': 'school',
  'Cabine de bilan': 'clinic',
  Club: 'club',
}

type Room = { space: Space; at: Ground; width: number; depth: number; name: string; entry: string }
type Furniture = {
  size: [number, number, number]
  x: number
  z: number
  color: string
  lift?: number
  blocks?: boolean
}

type Content = {
  space?: Space
  at: Ground
  collect?: (item: Furniture) => void
}

function furnishing(room: Content, items: Furniture[]) {
  if (room.collect) {
    items.forEach(room.collect)
    return
  }
  const space = room.space
  if (!space) return
  for (const { size, x, z, color, lift = 0, blocks } of items) {
    space.prop({
      color,
      size,
      at: [room.at.x + x, lift + size[1] / 2 + 0.05, room.at.z + z],
      blocks: blocks ?? lift === 0,
    })
  }
}

function counter(room: Content, accents: string[]) {
  const [trim, goods] = accents
  furnishing(room, [
    { size: [3.3, 0.85, 0.67], x: 0, z: -0.5, color: trim },
    { size: [3.4, 0.13, 0.8], x: 0, z: -0.5, lift: 0.85, color: '#b59471' },
    { size: [3.4, 1.65, 0.46], x: 0, z: -2.05, color: trim },
    ...[-1.2, -0.6, 0, 0.6, 1.2].map((x): Furniture => ({
      size: [0.32, 0.43, 0.27],
      x,
      z: -1.78,
      lift: 0.86,
      color: goods,
    })),
  ])
}

function tableRoom(room: Content, tableColor: string) {
  furnishing(room, [
    { size: [2.65, 0.74, 1.15], x: 0, z: -0.85, color: tableColor },
    ...[-1, 0, 1].flatMap((x) =>
      [-1.85, 0.16].map((z): Furniture => ({
        size: [0.43, 0.44, 0.43],
        x,
        z,
        color: '#9b764f',
      })),
    ),
    ...[-0.8, 0.15, 0.88].map((x): Furniture => ({
      size: [0.34, 0.04, 0.34],
      x,
      z: -0.85,
      lift: 0.75,
      color: '#f1dfaa',
    })),
  ])
}

function stands(room: Content, type: RoomType) {
  const colors = type === 'casino' ? ['#6b4d80', '#e89a52'] : ['#485467', '#8dc9b9']
  furnishing(
    room,
    [-1.9, 0, 1.9].flatMap((x): Furniture[] => [
      { size: [0.78, 1.32, 0.63], x, z: -1.4, color: colors[0] },
      { size: [0.57, 0.42, 0.11], x, z: -1.02, lift: 0.85, color: colors[1] },
    ]),
  )
}

function ritual(room: Content, type: RoomType) {
  const tint = type === 'eta' ? '#e5eee7' : '#d0aa60'
  furnishing(room, [
    { size: [1.32, 0.78, 0.8], x: 0, z: -1.05, color: tint },
    { size: [0.12, 0.43, 0.49], x: 0, z: -1, lift: 0.86, color: '#7acdd2' },
    ...[-1.85, 1.85].map((x): Furniture => ({
      size: [0.42, 1.45, 0.42],
      x,
      z: -1.56,
      color: tint,
    })),
  ])
  if (!room.space) return
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.38, 1.46, 40), room.space.surface(tint))
  ring.rotation.x = -Math.PI / 2
  ring.position.set(room.at.x, 0.095, room.at.z - 1.05)
  room.space.root.add(ring)
}

function court(room: Content) {
  const color = '#f1dfae'
  furnishing(room, [
    { size: [4.1, 0.018, 0.06], x: 0, z: 0, lift: 0.08, color },
    { size: [0.055, 0.018, 3.2], x: 2, z: 0, lift: 0.08, color },
    { size: [0.055, 0.018, 3.2], x: -2, z: 0, lift: 0.08, color },
    { size: [4.1, 0.018, 0.06], x: 0, z: -1.6, lift: 0.08, color },
    { size: [4.1, 0.018, 0.06], x: 0, z: 1.6, lift: 0.08, color },
    { size: [1.9, 0.26, 0.5], x: 0, z: -2.05, color: '#78674e' },
  ])
}

function workshop(room: Content, type: RoomType) {
  const palette = { clinic: '#abbfcc', studio: '#695772', school: '#74987b', study: '#886443' }
  const tone = palette[type as keyof typeof palette]
  furnishing(room, [
    { size: [2.7, 1.42, 0.14], x: 0, z: -2.32, color: tone, lift: 0.69 },
    { size: [1.55, 0.67, 0.78], x: -1.4, z: -0.68, color: '#b7a795' },
    { size: [0.56, 1.14, 0.55], x: 1.6, z: -0.85, color: tone },
    { size: [0.36, 0.3, 0.38], x: 1.6, z: -0.85, lift: 1.15, color: '#d8d1bc' },
  ])
}

const contents: Record<RoomType, (room: Content) => void> = {
  eta: (room) => ritual(room, 'eta'),
  market: (room) => counter(room, ['#835d46', '#b6c488']),
  magic: (room) => counter(room, ['#385b67', '#72c9c4']),
  casino: (room) => stands(room, 'casino'),
  tavern: (room) => tableRoom(room, '#684034'),
  table: (room) => tableRoom(room, '#a66f4d'),
  gym: court,
  castle: (room) => ritual(room, 'castle'),
  treasury: (room) => ritual(room, 'treasury'),
  study: (room) => workshop(room, 'study'),
  clinic: (room) => workshop(room, 'clinic'),
  studio: (room) => workshop(room, 'studio'),
  school: (room) => workshop(room, 'school'),
  video: (room) => stands(room, 'video'),
  club: (room) => tableRoom(room, '#765284'),
  guild: (room) => tableRoom(room, '#5c6551'),
}

export function furnishInterior(space: Space, name: string, entry: string) {
  const type = entry === '108' ? 'club' : (types[name] ?? 'study')
  contents[type]({ space, at: { x: 0, z: 0 } })
}

export function interiorFurniture(name: string, entry: string) {
  const fixtures: Furniture[] = []
  const type = entry === '108' ? 'club' : (types[name] ?? 'study')
  contents[type]({ at: { x: 0, z: 0 }, collect: (item) => fixtures.push(item) })
  return fixtures
}

export function buildRoom(room: Room) {
  const type = room.entry === '108' ? 'club' : (types[room.name] ?? 'study')
  const { space, width, depth, at } = room
  const wall =
    type === 'eta' ? '#dee5dd' : ['castle', 'treasury'].includes(type) ? '#95735e' : '#bca389'
  const floor = type === 'gym' ? '#ac8059' : type === 'eta' ? '#858f8b' : '#8b7662'
  const opening = 1.95
  const frontWing = (width - opening) / 2
  furnishing(room, [
    { size: [width, 0.07, depth], x: 0, z: 0, color: floor, blocks: false },
    { size: [width, 2.85, 0.22], x: 0, z: -depth / 2, color: wall },
    { size: [0.22, 2.85, depth], x: width / 2, z: 0, color: wall },
    { size: [0.22, 2.85, depth], x: -width / 2, z: 0, color: wall },
    { size: [frontWing, 2.5, 0.22], x: -(width + opening) / 4, z: depth / 2, color: wall },
    { size: [frontWing, 2.5, 0.22], x: (width + opening) / 4, z: depth / 2, color: wall },
    { size: [width, 0.12, depth], x: 0, z: 0, lift: 2.85, color: '#b7a792', blocks: false },
    { size: [width, 0.37, 0.22], x: 0, z: depth / 2, lift: 2.5, color: wall, blocks: false },
    { size: [opening, 0.08, 0.34], x: 0, z: depth / 2, color: '#deb47e', blocks: false },
  ])
  contents[type](room)
  const sign = guideSign({ label: room.name, arrow: '↑', width: 1.8 })
  sign.position.set(at.x + 1.45, 0, at.z + depth / 2 + 0.38)
  space.root.add(sign)
}
