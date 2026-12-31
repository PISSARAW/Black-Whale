import * as THREE from 'three'
import { floorOf, theShip } from '../../src/lib/tour/blueprint'
import { EMPTY_WORLD } from '../../src/lib/tour/cast/worldPieces'
import { createDeckMaterials } from '../../src/lib/tour/deckMaterials'
import { qualityProfile } from '../../src/lib/tour/quality'
import { TierView, type BuiltTierView } from '../../src/lib/tour/TierView'
import { setHumanExpression } from '@black-whale/scene-kit/tour/expressions/expressionPlayer'
import { buildActor, buildBeast } from '../kakin-princes/cast'
import type { Point } from '../../src/lib/scenery/princes/shots'
import { cuts, type Cut } from './shots'
import { overlay } from './titles'

const width = 1440
const height = 810
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setSize(width, height)
renderer.setClearColor(0x151316)
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.16
const output = document.createElement('canvas')
output.width = width
output.height = height
document.body.append(output)
const ctx = output.getContext('2d', { alpha: false })!
const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(42, width / height, 0.055, 55)
const ship = theShip()
const deck = new TierView(
  THREE,
  createDeckMaterials(THREE, qualityProfile({ tier: 'low', coarse: false })),
)
const hemi = new THREE.HemisphereLight(0xf6e6d3, 0x77778e, 1.06)
const key = new THREE.DirectionalLight(0xffdcc0, 1.75)
const fill = new THREE.DirectionalLight(0xaac9e7, 0.8)
scene.add(hemi, key, fill, key.target, fill.target)

let activeIndex = -1
let active: ReturnType<typeof stage> | undefined
let built: BuiltTierView | undefined
let tierId: string | undefined

function showRooms(view: BuiltTierView, cut: Cut) {
  for (const room of view.rooms) {
    const visible = room.spaceId === cut.space || room.spaceId === cut.adjoining
    room.mesh.visible = visible
    room.edges.visible = false
    room.seams.visible = visible
    room.patterns.visible = visible
    room.fittings.visible = visible
    if (room.details) room.details.visible = visible
    if (room.doors) room.doors.visible = visible
    if (room.panes) room.panes.visible = visible
  }
  if (view.lampAir) view.lampAir.visible = false
}

function stage(cut: Cut) {
  const space = ship.spaces.get(cut.space!)
  if (!space) throw new Error(`Unknown film location ${cut.space}`)
  const tier = ship.plans.get(space.tierId)!.tier
  const floor = floorOf(space, tier)
  if (tierId !== tier.id || !built) {
    if (built) {
      scene.remove(built.root)
      deck.dispose(built)
    }
    built = deck.build({ ship, world: EMPTY_WORLD, tierId: tier.id, reveal: false, dustScale: 0 })
    tierId = tier.id
    scene.add(built.root)
  }
  showRooms(built, cut)
  const actors = (cut.actors ?? []).map((actor) => {
    const model = buildActor(actor, space.id, floor)
    if (actor.id === 'prince-tserriednich') {
      setHumanExpression(model.root, { id: 'paupieres/fermees', fade: 0 })
    }
    return model
  })
  const guardians = (cut.guardians ?? []).map((beast) => buildBeast(beast, space.id, floor))
  const group = new THREE.Group()
  group.add(...[...actors, ...guardians].map((actor) => actor.root))
  scene.add(group)
  return { actors, guardians, group, floor }
}

const point = ([x, y, z]: Point, floor: number) => new THREE.Vector3(x, y + floor, z)

function composeCamera(cut: Cut, progress: number, floor: number) {
  const from = point(cut.camera!, floor)
  const target = point(cut.target!, floor)
  from.addScaledVector(point(cut.slide ?? [0, 0, 0], 0), progress)
  camera.position.copy(from)
  camera.lookAt(target)
  camera.fov = cut.fov ?? 42
  camera.updateProjectionMatrix()
  key.position.copy(from).add(new THREE.Vector3(-1.8, 2.85, 0.8))
  fill.position.copy(target).add(new THREE.Vector3(1.8, 1.8, -1.6))
  key.target.position.copy(target)
  fill.target.position.copy(target)
  key.color.setHex(cut.tone === 'cold' ? 0xe2e8f6 : 0xffddbe)
  fill.color.setHex(cut.tone === 'red' ? 0xdd8260 : 0x9fbde4)
}

function draw(index: number, progress: number, subtitle: boolean) {
  const cut = cuts[index]
  if (cut.space) {
    if (index !== activeIndex || !active) {
      if (active) scene.remove(active.group)
      active = stage(cut)
      activeIndex = index
    }
    const seconds = progress * cut.duration
    if (index === 1) {
      setHumanExpression(active.actors[0].root, {
        id: 'bouche/entrouverte',
        intensity: subtitle ? 0.24 + Math.max(0, Math.sin(seconds * 25)) * 0.55 : 0,
        fade: 0,
      })
    }
    for (const actor of [...active.actors, ...active.guardians]) actor.update(seconds)
    composeCamera(cut, progress, active.floor)
    renderer.render(scene, camera)
    ctx.filter =
      cut.tone === 'cold' ? 'saturate(.73) contrast(1.07)' : 'saturate(.83) contrast(1.06)'
    ctx.drawImage(renderer.domElement, 0, 0)
    ctx.filter = 'none'
  }
  overlay(ctx, cut, subtitle)
}

Object.assign(window, {
  martialLawFilm: {
    cues: cuts.map(({ duration, line, voice }) => ({ duration, line, voice })),
    capture(index: number, progress: number, subtitle: boolean) {
      draw(index, progress, subtitle)
      return output.toDataURL('image/jpeg', 0.9).split(',')[1]
    },
  },
})

draw(0, 0, false)
