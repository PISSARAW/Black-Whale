import * as THREE from 'three'
import type { Actor } from '../../src/lib/scenery/princes/shots'
import { buildConcertLandscape } from '../../src/lib/tour/concertLandscape'
import { concertLandscapeHeight } from '../../src/lib/tour/concertLandscapeWalk'
import { ease, face, performer } from './cast'
import { frame, v, type Coverage } from './escapeCamera'
import { restrictedActing } from './escapeListenerCoverage'
import { arc, walk } from './passage'
import { bookHand, wineGlass } from './shots/banquetActingStage'

const meadow = { origin: [0, 0] as const, floor: 0, stageRise: 1.1 }
const listeners = {
  benjamin: [{ id: 'prince-benjamin', position: [1.12, 0, -8], heading: Math.PI - 0.29 }],
  camilla: [{ id: 'prince-camilla', position: [-1.02, 0, -8], heading: Math.PI + 0.16 }],
  nasubi: [
    { id: 'nasubi-hui-guo-rou', position: [0.72, 0, -8], heading: Math.PI + 0.42, pose: 'seated' },
  ],
  tyson: [{ id: 'prince-tyson', position: [-0.72, 0, -8], heading: Math.PI - 0.14 }],
  guard: [
    { id: 'royal-army-guard', position: [-1.34, 0, -7.65], heading: Math.PI + 0.1 },
    { id: 'royal-army-guard', position: [1.14, 0, -5.74], heading: Math.PI - 0.49 },
  ],
  audience: [
    { id: 'prince-tyson', position: [-1.58, 0, -7.11], heading: Math.PI + 0.19, pose: 'seated' },
    { id: 'prince-zhanglei', position: [0.26, 0, -5.92], heading: Math.PI - 0.18, pose: 'seated' },
    { id: 'queen-seiko', position: [1.76, 0, -7.24], heading: Math.PI - 0.52, pose: 'seated' },
  ],
} satisfies Record<string, Actor[]>

export type ConcertListener = keyof typeof listeners

function meadowListener(mark: Actor) {
  const [x, , z] = mark.position
  const actor = performer({ ...mark, position: [x, concertLandscapeHeight(meadow, [x, z]), z] })
  actor.update(0)
  return actor
}

function listen(actor: ReturnType<typeof performer>, t: number, index: number) {
  actor.update(4.5 + t * 0.34 + index * 1.52)
  actor.rig.figure.rotation.z += 0.022 * Math.sin(t * 0.79 + index)
  actor.rig.arms[0].rotation.x -= 0.09 + 0.055 * Math.sin(t * 0.47 + index)
  actor.rig.arms[1].rotation.x -= 0.04 + 0.057 * Math.sin(t * 0.61 - index)
  actor.head.rotation.x -= 0.08 + 0.05 * Math.sin(t * 1.08 + index)
  actor.head.rotation.y += 0.17 * Math.sin(t * 0.62 + index * 1.7)
  face(actor, { t, look: 0.35 * Math.sin(t * 0.49), details: { brow: 0.29, mouthPress: 0.08 } })
}

function stoneSeat(scene: THREE.Scene, actor: ReturnType<typeof performer>) {
  const hips = actor.rig.legs[0]!.getWorldPosition(v())
  const { x, y, z } = actor.root.position
  const height = Math.max(0.24, hips.y - y - 0.09)
  const stone = new THREE.Mesh(
    new THREE.DodecahedronGeometry(1, 0),
    new THREE.MeshStandardMaterial({ color: 0x777f67, roughness: 1 }),
  )
  stone.scale.set(0.48, 0.58 * height, 0.38)
  stone.position.set(x, y + 0.46 * height, z + 0.12)
  scene.add(stone)
}

function kingListens(
  actor: ReturnType<typeof performer>,
  t: number,
  glass: ReturnType<typeof wineGlass>,
) {
  listen(actor, t, 0)
  const reach = ease(5.02, 5.81, t)
  const lift = arc(t, [5.48, 6.04, 6.61, 7.68])
  const cup = actor.root.localToWorld(
    v(-0.44 + 0.23 * lift, 0.49 + 0.79 * lift, 0.25 + 0.16 * lift),
  )
  glass.root.position.copy(cup)
  glass.root.visible = t > 3.1
  glass.root.rotation.x = 0.11 * lift
  actor.head.rotation.x += 0.1 * lift
  bookHand(actor, 0, { at: cup.clone().add(v(0.031, 0.055, -0.013)), amount: reach * 0.94 })
}

function guardsAt(t: number, actors: ReturnType<typeof performer>[]) {
  actors.forEach((actor, index) => {
    listen(actor, t, index)
    const [x, , z] = listeners.guard[index]!.position
    const lags = index * 0.46
    const falters = ease(27.47 + lags, 28.88 + lags, t)
    actor.root.position.set(x, concertLandscapeHeight(meadow, [x, z]), z - 0.68 * falters)
    walk(actor, 0.68 * falters, arc(t, [27.34 + lags, 27.58 + lags, 28.73 + lags, 29.14 + lags]))
    actor.rig.figure.rotation.x += 0.32 * falters
    actor.rig.figure.position.y -= 0.21 * falters
    actor.rig.knees[0]!.rotation.x += 0.45 * falters
    actor.head.rotation.x += 0.24 * falters
  })
}

export function concertAudienceVision(id: ConcertListener): Coverage {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0xe4eadd)
  scene.fog = new THREE.FogExp2(0xe2e8d7, 0.004)
  const landscape = buildConcertLandscape(THREE, meadow)
  const actors = listeners[id].map(meadowListener)
  const air = landscape.getObjectByName('concert-airborne-petals') as THREE.InstancedMesh<
    THREE.BufferGeometry,
    THREE.ShaderMaterial
  >
  scene.add(
    landscape,
    new THREE.HemisphereLight(0xfff4df, 0x849475, 1.24),
    ...actors.map(({ root }) => root),
  )
  listeners[id].forEach((mark, i) => {
    if ('pose' in mark && mark.pose === 'seated') stoneSeat(scene, actors[i]!)
  })
  const glass = id === 'nasubi' ? wineGlass() : undefined
  if (glass) {
    const plinth = new THREE.Mesh(
      new THREE.DodecahedronGeometry(1, 0),
      new THREE.MeshStandardMaterial({ color: 0x77816b, roughness: 1 }),
    )
    plinth.scale.set(0.24, 0.255, 0.23)
    plinth.position.copy(actors[0]!.root.localToWorld(v(-0.44, 0.265, 0.25)))
    scene.add(plinth, glass.root)
  }
  const group = actors.length > 1
  return (t, camera) => {
    air.material.uniforms.uTime!.value = t
    if (id === 'benjamin' || id === 'camilla') restrictedActing(actors[0]!, t)
    else if (glass) kingListens(actors[0]!, t, glass)
    else if (id === 'guard') guardsAt(t, actors)
    else actors.forEach((actor, index) => listen(actor, t, index))
    const drift = 0.17 * Math.sin(t * 0.41)
    const x = group ? -0.13 : actors[0]!.root.position.x
    frame(camera, {
      at: [x + drift + (glass ? -1.2 : 0), 1.48, group ? -11.62 : -10.94],
      look: [x - 0.23 * drift, group || glass ? 0.88 : 1.2, -7.31],
      fov: group ? 52 : 46,
    })
    return scene
  }
}
