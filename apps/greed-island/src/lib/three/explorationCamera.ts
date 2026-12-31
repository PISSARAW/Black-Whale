import * as THREE from 'three'
import { type DuelView } from '../duel'
import { groundPoint } from '@black-whale/island-kit/geography'
import type { Footstep } from '../footsteps'
import { type IslandEffect } from '../interactionEffect'
import { type Expedition } from '../island'
import type { IslandNen } from '../islandNen'
import { structureHeight, type Point } from '../terrain'
import { type TourCharacter } from '../tourCharacters'
import { makeAdventurer } from './adventurer'
import { type CardCue } from '../cards/effects/stage'
import type { FieldProp } from '../cards/effects/state'
import { groundHeight, worldPoint } from './landscape'
import type { DuoView } from '../cards/duo'
export type Config = {
  canvas: HTMLCanvasElement
  character: TourCharacter
  peer?: { character: TourCharacter; read: () => DuoView['peer'] }
  readExpedition: () => Expedition
  readEffect: () => IslandEffect | undefined
  readCardCue?: () => CardCue | undefined
  readArtifacts?: () => FieldProp[]
  readNen: () => IslandNen
  onDuel: (view: DuelView) => void
  onHatsuInterrupted: () => void
  onHatsuImpact?: (message: string) => void
  onMove: (position: Point) => void
  onWalkEnd?: () => void
  onArtifact?: (artifact: FieldProp | undefined) => void
  onHeading: (heading: number) => void
  onFootstep: (contact: Footstep) => void
  onUnavailable: () => void
  runFrames?: (frame: (now: number, draw?: boolean) => void, scene: THREE.Scene) => void
}

export function turnToward(current: number, target: number, elapsed: number) {
  const change = Math.atan2(Math.sin(target - current), Math.cos(target - current))
  return current + change * (1 - Math.exp(-elapsed * 10))
}

export function cameraClearance(pivot: THREE.Vector3, offset: THREE.Vector3, radius: number) {
  for (let length = 0.5; length <= radius; length += 0.25) {
    const point = groundPoint(pivot.x + offset.x * length, pivot.z + offset.z * length)
    const ceiling = groundHeight(point) + structureHeight(point)
    if (pivot.y + offset.y * length < ceiling + 0.32) {
      return Math.max(0.5, length - 0.25)
    }
  }
  return radius
}

type Avatar = Awaited<ReturnType<typeof makeAdventurer>>
export function companionRenderer(
  adventurer: Avatar,
  companion: Avatar | undefined,
  peer: Config['peer'],
) {
  const peerTarget = new THREE.Vector3()
  const peerPrevious = new THREE.Vector3()

  return function drawCompanion(elapsed: number, time: number) {
    if (!companion) return
    const remote = peer?.read()
    if (!remote?.online) {
      companion.root.visible = false
      return
    }
    const root = companion.root
    peerTarget.copy(worldPoint(remote.position))
    if (peerTarget.distanceTo(adventurer.root.position) < 0.46) peerTarget.x += 0.55
    if (!root.visible) root.position.copy(peerTarget)
    root.visible = true
    peerPrevious.copy(root.position)
    root.position.lerp(peerTarget, 1 - Math.exp(-7 * elapsed))
    const speed = root.position.distanceTo(peerPrevious)
    const facing =
      speed > 0.003
        ? Math.atan2(root.position.x - peerPrevious.x, root.position.z - peerPrevious.z)
        : remote.heading
    root.rotation.y = turnToward(root.rotation.y, facing, elapsed)
    companion.animate(time, speed, elapsed)
  }
}
