import * as THREE from 'three'
import { buildEmittedFist, REMOTE_PUNCH_COLOUR } from '@black-whale/scene-kit/tour/emittedFistModel'
import {
  remotePunchRise,
  REMOTE_PUNCH_RISE_FRAMES,
  REMOTE_PUNCH_VISIBLE_FRAMES,
} from '@black-whale/clash/remotePunchTiming'
import { aspect } from '@black-whale/island-kit/geography'
import type { NenCast } from '../nenHatsu'
import { fistEmergesAt, floorStrikeAt, recoilDuration, type CyclopsRecoil } from '../remotePunch'
import { worldPoint } from './terrainSurface'

const combatEmergence = 0.46 - REMOTE_PUNCH_RISE_FRAMES / 60
const traceSegments = 16
// Vite deduplicates Three, but the apps can resolve different declaration patches.
const buildIslandFist = buildEmittedFist as unknown as (
  engine: typeof THREE,
  material: THREE.Material,
) => THREE.Group

export function makeRemotePunchView(scene: THREE.Scene) {
  const material = new THREE.MeshBasicMaterial({
    color: REMOTE_PUNCH_COLOUR,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    toneMapped: false,
  })
  const fist = buildIslandFist(THREE, material)
  fist.name = 'remote-punch-fist'
  const entry = new THREE.Mesh(new THREE.RingGeometry(0.35, 0.43, 36), material.clone())
  const exit = entry.clone()
  entry.rotation.x = exit.rotation.x = -Math.PI / 2
  exit.name = 'remote-punch-exit'
  const points = new THREE.Float32BufferAttribute(new Float32Array((traceSegments + 1) * 3), 3)
  const path = new THREE.Line(
    new THREE.BufferGeometry().setAttribute('position', points),
    new THREE.LineBasicMaterial({ color: REMOTE_PUNCH_COLOUR, transparent: true, opacity: 0.66 }),
  )
  path.frustumCulled = false
  path.name = 'remote-punch-transmission'
  scene.add(path, entry, exit, fist)

  function transmission(cast: NenCast, progress: number) {
    for (let i = 0; i <= traceSegments; i++) {
      const fraction = (progress * i) / traceSegments
      const point = worldPoint({
        x: cast.origin.x + (cast.target.x - cast.origin.x) * fraction,
        y: cast.origin.y + (cast.target.y - cast.origin.y) * fraction,
      })
      points.setXYZ(i, point.x, point.y + 0.07, point.z)
    }
    points.needsUpdate = true
  }

  function showFist(cast: NenCast, frames: number, reduced: boolean) {
    const rise = reduced ? 1 : remotePunchRise(frames)
    fist.visible = true
    fist.position.copy(worldPoint(cast.target)).y += -0.93 + 1.4 * rise
    fist.rotation.y = Math.atan2(
      cast.target.x - cast.origin.x,
      (cast.target.y - cast.origin.y) / aspect,
    )
    fist.scale.set(1, Math.max(0.08, rise), 1)
  }

  return (cast: NenCast | undefined, reduced: boolean) => {
    fist.visible = path.visible = entry.visible = exit.visible = false
    if (cast?.hatsu.kind !== 'strike' || cast.elapsed < floorStrikeAt) return
    const emerges = cast.combat ? combatEmergence : fistEmergesAt
    const frames = (cast.elapsed - emerges) * 60
    if (frames >= REMOTE_PUNCH_VISIBLE_FRAMES) return
    const target = worldPoint(cast.target)
    exit.position.copy(target).y += 0.08
    exit.visible = true
    exit.scale.setScalar(frames < 0 || reduced ? 0.75 : 0.75 + 0.68 * remotePunchRise(frames))
    if (frames < 0) {
      if (reduced) return
      entry.position.copy(worldPoint(cast.origin)).y += 0.08
      path.visible = entry.visible = true
      transmission(cast, (cast.elapsed - floorStrikeAt) / (emerges - floorStrikeAt))
      return
    }
    showFist(cast, frames, reduced)
  }
}

export function poseCyclopsRecoil(mesh: THREE.Object3D, recoil?: CyclopsRecoil) {
  mesh.rotation.x = mesh.rotation.z = 0
  if (!recoil) return
  const lean = 0.42 * Math.sin(Math.PI * Math.min(1, recoil.age / recoilDuration) ** 0.64)
  const direction = recoil.yaw - mesh.rotation.y
  mesh.rotation.x = lean * Math.cos(direction)
  mesh.rotation.z = -lean * Math.sin(direction)
}
