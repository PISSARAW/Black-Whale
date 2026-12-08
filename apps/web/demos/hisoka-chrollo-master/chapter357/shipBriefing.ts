import * as T from 'three'
import type { Component } from 'svelte'
import { sectionImage, svgImage } from './shipScreen'
import { paintedPlane, paintedTexture } from './setDecor'
import type { Cast357 } from './cast'

const decks = [
  { key: 'tier-1', letter: 'A', group: 1, start: 2.4 },
  { key: 'tier-1-b', letter: 'B', group: 1, start: 4.2 },
  { key: 'tier-1-c', letter: 'C', group: 1, start: 6.08 },
  { key: 'tier-2', letter: '', group: 2, start: 7.96 },
  { key: 'tier-3', letter: 'A', group: 3, start: 10.0 },
  { key: 'tier-3-b', letter: 'B', group: 3, start: 11.86 },
  { key: 'tier-3-c', letter: 'C', group: 3, start: 13.71 },
  { key: 'tier-4', letter: 'A', group: 4, start: 15.57 },
  { key: 'tier-4-b', letter: 'B', group: 4, start: 17.44 },
  { key: 'tier-5', letter: 'A', group: 5, start: 19.43 },
  { key: 'tier-5-b', letter: 'B', group: 5, start: 21.48 },
] as const

// These are the deck SVG components registered by /ship.
const assets = import.meta.glob<Component>('/src/lib/assets/maps/tier-*.svelte', {
  import: 'default',
})

const bands = [
  [148.7, 201],
  [252.56, 276.66],
  [317.39, 356.18],
  [404.14, 432.09],
  [466.79, 508],
]
type Deck = (typeof decks)[number]

function referenceSection(c: CanvasRenderingContext2D, section: HTMLImageElement, tier: number) {
  const x = 29,
    y = 242,
    w = 367,
    h = (w * section.height) / section.width
  const [top, bottom] = bands[tier - 1]
  c.fillStyle = '#192c39'
  c.fillRect(x - 14, y - 20, w + 28, h + 40)
  c.drawImage(section, x, y, w, h)
  const line = y + ((top - 44) * h) / 496
  const span = ((bottom - top) * h) / 496
  c.fillStyle = 'rgba(243,204,120,.25)'
  c.fillRect(x + 4, line, w - 8, span)
  c.strokeStyle = '#f0ce7d'
  c.lineWidth = 1.5
  c.strokeRect(x + 4, line, w - 8, span)
}

function deckTexture(deck: Deck, section: HTMLImageElement, image: HTMLImageElement) {
  return paintedTexture([1920, 980], (c) => {
    c.fillStyle = '#101a27'
    c.fillRect(0, 0, 1920, 980)
    c.fillStyle = '#142332'
    c.fillRect(0, 0, 422, 980)
    c.fillStyle = '#e7cc88'
    c.font = '600 25px system-ui'
    c.fillText('BLACK WHALE 01', 32, 77)
    c.fillStyle = '#f3efe3'
    c.font = '600 48px system-ui'
    c.fillText(`TIER ${deck.group}${deck.letter ? `-${deck.letter}` : ''}`, 32, 147)
    referenceSection(c, section, deck.group)

    c.fillStyle = '#59707e'
    c.fillRect(421, 48, 1, 884)
    c.drawImage(image, 448, 60, 1440, 864)
  })
}

export async function makeShipBriefing(aspect: number) {
  const camera = new T.OrthographicCamera(-aspect, aspect, 1, -1, 0.1, 10)
  camera.position.z = 3
  const scene = new T.Scene()
  const section = await sectionImage(true)
  const images = await Promise.all(
    decks.map(async ({ key }) => {
      const load = assets[`/src/lib/assets/maps/${key}.svelte`]
      if (!load) throw new Error(`Plan /ship manquant : ${key}`)
      const asset = await load()
      return svgImage(asset, { viewBox: '0 0 1000 600', width: 1700, height: 1020 })
    }),
  )
  const textures = decks.map((deck, i) => deckTexture(deck, section, images[i]))
  const board = paintedPlane([aspect * 2, 2], [0, 0, 0], textures[0])
  scene.add(board)
  return {
    scene,
    camera,
    at(seconds: number) {
      const i = decks.findLastIndex((deck) => seconds >= deck.start)
      if (i < 0 || seconds >= 23.67) return false
      board.material.map = textures[i]
      return true
    },
  }
}

export async function makeShipLayers(root: T.Group) {
  const sections = await Promise.all(
    [1, 2, 3, 4, 5].map(async (tier) => {
      const component = await assets[`/src/lib/assets/maps/tier-${tier}.svelte`]()
      const image = await svgImage(component, { viewBox: '0 0 1000 600', width: 1000, height: 600 })
      const map = paintedTexture([1024, 640], (c) => {
        c.fillStyle = 'rgba(15,27,42,.73)'
        c.fillRect(0, 0, 1024, 640)
        c.strokeStyle = '#d5bc8c'
        c.lineWidth = 7
        c.strokeRect(4, 4, 1016, 632)
        c.drawImage(image, 12, 25)
        c.fillStyle = '#ffde9a'
        c.font = '600 25px system-ui'
        c.fillText(`TIER ${tier}`, 27, 38)
      })
      const layer = paintedPlane([1.62, 0.93], [2.36, 1.66, -1.99], map)
      layer.material.transparent = true
      layer.material.depthWrite = false
      layer.material.side = T.DoubleSide
      layer.renderOrder = 10 + tier
      root.add(layer)
      return layer
    }),
  )
  const ease = T.MathUtils.smoothstep
  return ({ actors, camera, t }: { actors: Cast357[]; camera: T.PerspectiveCamera; t: number }) => {
    const phone = actors.find((a) => a.cue.role === 'chrollo')?.receiver
    const end = phone?.getWorldPosition(new T.Vector3()) ?? new T.Vector3(2.78, 1.66, 0.08)
    sections.forEach((plane, i) => {
      const branch = ease(t, 0.06 + i * 0.029, 0.54 + i * 0.029)
      const fold = ease(t, 0.63 + i * 0.032, 0.95 + i * 0.009)
      const spread = new T.Vector3(2.12 + i * 0.11, 1.22 + i * 0.238, -1.64 + i * 0.27)
      plane.position.set(2.36, 1.66, -1.99).lerp(spread, branch).lerp(end, fold)
      plane.rotation.set(-0.11 - 0.53 * branch, 0.15 + branch * 0.55, 0.08 * (i - 2) * branch)
      plane.quaternion.slerp(camera.quaternion, fold)
      plane.scale.setScalar(T.MathUtils.lerp(1, 0.035, fold))
      plane.material.opacity =
        0.83 * ease(t, 0.035 + i * 0.04, 0.22 + i * 0.04) * (1 - ease(t, 0.86, 0.995))
      plane.visible = plane.material.opacity > 0.001
    })
  }
}

export async function makeShipAccess(address: string) {
  const section = await sectionImage(true)
  const map = paintedTexture([1536, 736], (c) => {
    c.fillStyle = '#111f31'
    c.fillRect(0, 0, 1536, 736)
    c.strokeStyle = '#b79863'
    c.lineWidth = 7
    c.strokeRect(17, 17, 1502, 702)
    c.fillStyle = '#25394b'
    c.fillRect(34, 45, 1468, 142)
    c.fillStyle = '#fff0cc'
    c.font = '600 76px system-ui'
    c.fillText(address, 80, 142, 1372)
    c.drawImage(section, 87, 211, 1132, 447)
  })
  return paintedPlane([1.98, 0.95], [2.36, 1.66, -2.018], map)
}
