import * as THREE from 'three'
import { floorOf, theShip } from '../../src/lib/tour/blueprint'
import { EMPTY_WORLD } from '../../src/lib/tour/cast/worldPieces'
import { createDeckMaterials } from '../../src/lib/tour/deckMaterials'
import { MANGA_OBSERVATION_DECK_VIEWS } from '../../src/lib/tour/mangaObservationDeckViews'
import { OBSERVATION_DECK } from '../../src/lib/tour/observationDeckView'
import { qualityProfile } from '../../src/lib/tour/quality'
import { TierView } from '../../src/lib/tour/TierView'
import type { Structure } from '@black-whale/scene-kit/tour/types'
import { ease, performer } from './cast'

export const observationStart = 2.25
export const stationStart = 3.83
const tierId = 'tier-3'

function sky(pane: Structure) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 256
  const paint = canvas.getContext('2d')!
  const gradient = paint.createLinearGradient(0, 0, 0, canvas.height)
  gradient.addColorStop(0, '#7a93ae')
  gradient.addColorStop(0.86, '#d5dbe0')
  gradient.addColorStop(0.88, '#829ca9')
  gradient.addColorStop(1, '#667f91')
  paint.fillStyle = gradient
  paint.fillRect(0, 0, canvas.width, canvas.height)
  for (let i = 0; i < 8; i++) {
    paint.save()
    paint.translate((i * 137 + 77) % 1024, 161 + 57 * Math.cos(i * 2.4) ** 2)
    paint.scale(2.5 + 0.8 * Math.sin(i), 0.15)
    const veil = paint.createRadialGradient(0, 0, 0, 0, 0, 74)
    veil.addColorStop(0, 'rgba(255,249,235,.75)')
    veil.addColorStop(1, 'rgba(255,249,235,0)')
    paint.fillStyle = veil
    paint.fillRect(-74, -74, 148, 148)
    paint.restore()
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  const view = new THREE.Mesh(
    new THREE.PlaneGeometry(pane.size[1], pane.height),
    new THREE.MeshBasicMaterial({ map: texture }),
  )
  view.rotation.y = Math.PI / 2
  view.position.set(pane.at[0] + pane.size[0] / 2 - 0.003, pane.base + pane.height / 2, pane.at[1])
  return view
}

function stage() {
  const ship = theShip()
  const room = ship.spaces.get(OBSERVATION_DECK)!
  const plan = ship.plans.get(tierId)!
  const view = new TierView(
    THREE,
    createDeckMaterials(THREE, qualityProfile({ tier: 'low', coarse: false })),
  )
  const built = view.build({ ship, world: EMPTY_WORLD, tierId, reveal: false, dustScale: 0 })
  for (const part of built.rooms) {
    const visible = part.spaceId === OBSERVATION_DECK
    for (const layer of [part.mesh, part.seams, part.patterns, part.fittings]) {
      if (layer) layer.visible = visible
    }
    part.edges.visible = false
    if (part.panes) part.panes.visible = false
  }
  if (built.lampAir) built.lampAir.visible = false
  built.root.position.y = -floorOf(room, plan.tier)
  const pane = plan.structures.find(
    ({ spaceId, kind }) => spaceId === OBSERVATION_DECK && kind === 'window',
  )!
  const stage = new THREE.Group()
  stage.add(built.root, sky(pane))
  return stage
}

export function observationDeck(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x859aa7)
  const light = new THREE.HemisphereLight(0xe1eaf3, 0x626775, 1.25)
  const window = new THREE.DirectionalLight(0xe3eff9, 1.1)
  window.position.set(-8, 3, 2)
  const confrontation = MANGA_OBSERVATION_DECK_VIEWS[0]
  const cast =
    confrontation?.staging?.map(({ characterId, at, heading }) =>
      performer({
        id: characterId,
        position: [at[0], 0, at[1]],
        heading,
      }),
    ) ?? []
  scene.add(stage(), light, window, ...cast.map(({ root }) => root))
  return (t: number) => {
    cast.forEach((actor, index) => actor.update(t + 0.7 * index))
    const track = ease(observationStart, stationStart, t)
    camera.up.set(0, 1, 0)
    camera.position.set(-143.1 - 0.32 * track, 2.1, 1.08 - 0.22 * track)
    camera.lookAt(-150.9, 1.9, -6.7)
    camera.fov = 40
    camera.updateProjectionMatrix()
    renderer.render(scene, camera)
  }
}
