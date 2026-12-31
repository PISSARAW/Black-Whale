import * as T from 'three'
import { box, corridor, interior, type Build } from './tourArchitecture'
import { visitor } from './tourGallery'
import { besideArenaStair, makeSet } from '../../src/lib/scenery/arena/set'
import type { Point } from '../../src/lib/scenery/arena/types'

export type BroadcastFrame = { picture: string; caption: string }

export function makeBroadcast(archive = false, members = false) {
  const panel = document.createElement('canvas')
  panel.width = 640
  panel.height = 360
  const context = panel.getContext('2d')!
  const texture = new T.CanvasTexture(panel)
  texture.colorSpace = T.SRGBColorSpace
  let pictures: { image: HTMLImageElement; caption: string }[] = []

  async function load(frames: BroadcastFrame[]) {
    pictures = await Promise.all(
      frames.map(async ({ picture, caption }) => {
        const image = new Image()
        image.src = picture
        await image.decode()
        return { image, caption }
      }),
    )
  }

  function frame(t: number) {
    const value = pictures[Math.round(t * (pictures.length - 1))]
    context.fillStyle = '#222227'
    context.fillRect(0, 0, 640, 360)
    if (!value) {
      texture.needsUpdate = true
      return ''
    }
    const { image } = value
    const bars = Math.round(image.height * 0.058)
    context.drawImage(image, 0, bars, image.width, image.height - bars * 2, 0, 0, 640, 360)
    if (archive) {
      context.fillStyle = 'rgba(23,22,25,.92)'
      context.fillRect(0, 0, 640, 35)
      context.fillRect(0, 324, 640, 36)
      context.font = '600 19px Arial'
      context.fillStyle = '#ece6db'
      context.fillText('HEAVENS ARENA  /  ARCHIVE', 18, 24)
      context.fillRect(31, 341, 574, 2)
      context.fillStyle = '#bcb1c4'
      context.fillRect(31, 337, 333 + t * 116, 7)
    } else if (members) {
      context.fillStyle = 'rgba(27,25,30,.82)'
      context.fillRect(7, 7, 177, 28)
      context.font = '600 19px Arial'
      context.fillStyle = '#eee8e0'
      context.fillText('ACCÈS MEMBRES', 16, 27)
    }
    texture.needsUpdate = true
    return value.caption
  }
  return { texture, load, frame }
}

export function panel(
  set: Build,
  t: T.Texture,
  options: { at: Point; width: number; frame: boolean },
) {
  const { at, width, frame } = options
  const [x, y, z] = at
  const height = (width * 9) / 16
  if (frame)
    box(set, [width + 0.11, height + 0.11, 0.12], { at: [x, y, z - 0.067], color: 0x29272b })
  const screen = new T.Mesh(new T.PlaneGeometry(width, height), new T.MeshBasicMaterial({ map: t }))
  screen.position.set(...at)
  set.root.add(screen)
  if (frame)
    box(set, [0.035, 0.021, 0.015], {
      at: [x + width * 0.46, y - height * 0.526, z - 0.002],
      color: 0x909a90,
    })
}

function viewer(set: Build, options: Parameters<typeof visitor>[1]) {
  const actor = visitor(set, options)
  const i = options.variant ?? 0
  set.move.push((t) => {
    actor.rig.head.rotation.y = Math.sin(t * 2.7 + i) * 0.078
    actor.rig.head.rotation.x = -0.07 + Math.sin(t * 1.9 + i) * 0.055
    actor.rig.torso.rotation.x = Math.sin(t * 1.8 + i) * 0.026
  })
  return actor
}

export function streetBroadcast(set: Build, texture: T.Texture, anonymous = true) {
  box(set, [23, 0.13, 12], { at: [0, -0.077, 0.08], color: 0x383639 })
  for (let n = -5; n <= 5; n++)
    box(set, [0.013, 0.003, 8], { at: [n * 1.41, -0.009, 0.8], color: 0x252427 })
  box(set, [23, 0.19, 0.28], { at: [0, 0.01, -5.3], color: 0x474549 })
  panel(set, texture, { at: [2.64, 2.62, -1.54], width: 3.18, frame: true })
  for (const x of [1.26, 4.02])
    box(set, [0.15, 2.58, 0.22], { at: [x, 1.29, -1.68], color: 0x27282b })
  if (!anonymous) return
  viewer(set, { at: [1.02, 0, 1.09], turn: 2.59, variant: 3 })
  viewer(set, { at: [2.1, 0, 0.66], turn: 2.94, variant: 1, woman: true })
  viewer(set, { at: [3.34, 0, 0.39], turn: 3.48, variant: 2 })
}

function livingRoom(set: Build, tint: { wall: number; couch: number; sofaX: number }) {
  const { sofaX } = tint
  box(set, [7.8, 0.12, 7.6], { at: [0, -0.071, -1.0], color: 0x4d4848 })
  for (let i = 0; i < 12; i++)
    box(set, [0.007, 0.003, 7.55], { at: [-3.4 + i * 0.62, -0.008, -1.0], color: 0x3c393b })
  box(set, [7.8, 3.8, 0.14], { at: [0, 1.88, -4.12], color: tint.wall })
  box(set, [0.14, 3.8, 7.65], { at: [-3.84, 1.88, -1.0], color: 0x3e3a3b })
  box(set, [0.14, 3.8, 7.65], { at: [3.84, 1.88, -1.0], color: 0x454145 })
  box(set, [7.8, 0.13, 0.048], { at: [0, 0.065, -4.034], color: 0x4a4647 })
  box(set, [3.2, 0.045, 2.36], { at: [0.05, 0.012, -0.19], color: 0x6a6265 })
  box(set, [2.42, 0.23, 0.96], { at: [sofaX, 0.23, 0.63], color: tint.couch })
  box(set, [2.42, 0.51, 0.23], { at: [sofaX, 0.54, 0.99], color: tint.couch })
  for (const d of [-1.17, 1.17])
    box(set, [0.23, 0.33, 0.79], { at: [sofaX + d, 0.44, 0.6], color: tint.couch })
  for (const d of [-0.56, 0.56])
    box(set, [1.09, 0.127, 0.64], { at: [sofaX + d, 0.382, 0.51], color: 0x59535a })
  for (const d of [-0.9, 0.9])
    for (const z of [0.32, 0.94])
      box(set, [0.075, 0.13, 0.075], { at: [sofaX + d, 0.065, z], color: 0x333139 })
  box(set, [2.0, 0.48, 0.43], { at: [0.06, 0.27, -3.39], color: 0x3c393d })
  box(set, [1.16, 0.059, 0.67], { at: [sofaX, 0.37, -0.63], color: 0x5b5352 })
  for (const d of [-0.49, 0.49])
    box(set, [0.06, 0.337, 0.5], { at: [sofaX + d, 0.173, -0.64], color: 0x433e41 })
  box(set, [0.1, 0.1, 0.1], { at: [sofaX - 0.27, 0.45, -0.66], color: 0xa7a0a1 })
  box(set, [0.16, 0.035, 0.086], { at: [sofaX + 0.38, 0.42, -0.57], color: 0x2d2b30 })
}

function windowAndLamp(set: Build, lampX: number) {
  box(set, [1.47, 1.76, 0.08], { at: [2.43, 1.84, -4.015], color: 0x3b4149 })
  box(set, [1.28, 1.59, 0.07], { at: [2.43, 1.85, -3.971], color: 0x555960 })
  for (const x of [1.73, 2.43, 3.12])
    box(set, [0.039, 1.73, 0.029], { at: [x, 1.84, -3.923], color: 0x7d777a })
  box(set, [1.42, 0.048, 0.03], { at: [2.43, 2.08, -3.922], color: 0x7b7679 })
  for (let n = 0; n < 6; n++) {
    const x = 1.89 + n * 0.2
    const h = 0.31 + (n % 3) * 0.1
    box(set, [0.16, h, 0.045], { at: [x, 1.09 + h / 2, -3.92], color: n % 2 ? 0x474853 : 0x34363e })
    box(set, [0.041, 0.039, 0.004], { at: [x, 1.2 + (n % 3) * 0.065, -3.895], color: 0x8c8580 })
  }
  box(set, [0.044, 1.35, 0.044], { at: [lampX, 0.67, -2.36], color: 0x525058 })
  box(set, [0.34, 0.04, 0.32], { at: [lampX, 0.03, -2.36], color: 0x4b484c })
  const head = new T.Mesh(
    new T.CylinderGeometry(0.131, 0.23, 0.27, 20),
    new T.MeshBasicMaterial({ color: 0xb1a5a0 }),
  )
  head.position.set(lampX, 1.45, -2.36)
  set.root.add(head)
}

export function homeBroadcast(set: Build, texture: T.Texture, variant: number) {
  const side = variant === 1 ? 1 : -1
  livingRoom(
    set,
    variant === 1
      ? { wall: 0x6c6566, couch: 0x515254, sofaX: -0.94 }
      : { wall: 0x55525b, couch: 0x514b53, sofaX: 0.94 },
  )
  windowAndLamp(set, variant === 1 ? -2.25 : 3.18)
  panel(set, texture, { at: [0.07, 1.1, -3.13], width: 1.88, frame: true })
  box(set, [0.58, 0.068, 0.25], { at: [0.07, 0.541, -3.3], color: 0x343135 })
  viewer(set, {
    at: [1.05 * side, 0, -0.7],
    turn: Math.PI + 0.41 * side,
    variant: variant + 2,
    woman: variant === 2,
  })
}

export function hallBroadcast(set: Build, texture: T.Texture, anonymous = true) {
  interior(set, 8)
  box(set, [3.78, 3.03, 0.22], { at: [1.54, 1.51, -3.5], color: 0x515156 })
  box(set, [1.88, 0.74, 0.36], { at: [-2.4, 0.37, -3.8], color: 0x626264 })
  box(set, [1.88, 0.094, 0.46], { at: [-2.4, 0.768, -3.8], color: 0x747476 })
  panel(set, texture, { at: [0.61, 1.78, -3.28], width: 2.4, frame: true })
  if (!anonymous) return
  viewer(set, { at: [-0.71, 0, -0.29], turn: 2.74, variant: 3 })
  viewer(set, { at: [1.78, 0, -1.18], turn: 3.48, variant: 2 })
}

export function ringGallery(set: Build, chapter: number) {
  set.root.add(makeSet(chapter, besideArenaStair).root)
}

export function arenaWitnesses(set: Build) {
  const positions = [-2.3, -1.38, -0.46, 0.46, 1.38, 2.3]
  const deck = makeSet(
    352,
    (position) =>
      besideArenaStair(position) ||
      (position.tier === 4 && Math.abs(position.x) < 3.04 && position.z < 0),
  )
  set.root.add(deck.root)
  for (const [i, x] of positions.entries()) {
    const z = -Math.sqrt(12.66 ** 2 - x ** 2)
    viewer(set, {
      at: [x, 3.72, z],
      turn: Math.atan2(-x, -z),
      variant: i,
      woman: i === 2 || i === 5,
    })
  }
}

export function hallwayWitnesses(set: Build) {
  corridor(set, 'passage')
  viewer(set, { at: [-1.03, 0, -1.76], turn: 3.0, variant: 1 })
  viewer(set, { at: [-2.03, 0, -2.61], turn: 3.19, variant: 4, woman: true })
}
