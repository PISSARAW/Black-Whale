import * as THREE from 'three'
import type { CardCue } from '../cards/effects/stage'
import type { MaterialMotion, MaterialPresentation } from '../cards/effects/materialPresentation'
import { disposeMeshes } from '@black-whale/island-kit/three/disposeMeshes'
import { gestureFor } from './materialGestures'
import { builders, type Frame } from './materialAnimations'

const durations: Partial<Record<MaterialMotion, number>> = {
  egg: 3000,
  machine: 2400,
}

function newEffect(
  scene: THREE.Scene,
  input: { cue: CardCue; event: MaterialPresentation },
  frame: Frame,
) {
  const { cue, event } = input
  const root = new THREE.Group()
  root.name = `Effet de carte ${cue.id} · ${event.action}`
  root.position.copy(frame.project(cue.from.point))
  scene.add(root)
  const id = event.card ?? cue.id ?? ''
  const shot = { root, cue, event, id }
  const tick = gestureFor(id, shot) ?? builders[event.motion](shot)
  return { cue, root, tick }
}

function sceneProgress(cue: CardCue, item: MaterialPresentation, frame: Frame) {
  if (cue.from.sector !== frame.sector) return
  const duration = durations[item.motion] ?? 2100
  const elapsed = frame.now - cue.at
  if (elapsed < duration) return THREE.MathUtils.clamp(elapsed / duration, 0, 1)
}

export function createMaterialWorld(scene: THREE.Scene) {
  let active: ReturnType<typeof newEffect> | undefined

  function clear() {
    if (!active) return
    scene.remove(active.root)
    disposeMeshes(active.root)
    active = undefined
  }

  return (cue: CardCue | undefined, frame: Frame) => {
    if (!cue?.item) return clear()
    const progress = sceneProgress(cue, cue.item, frame)
    if (progress === undefined) return clear()
    if (active?.cue !== cue) {
      clear()
      active = newEffect(scene, { cue, event: cue.item }, frame)
    }
    active.tick(progress, frame)
  }
}
