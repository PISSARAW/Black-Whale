import { walkInput, type walkStep } from '$lib/tour/navigation'
import type { Scene, PerspectiveCamera } from 'three'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'

export interface SceneFrame {
  scene: Scene
  camera: PerspectiveCamera
  canvas: HTMLCanvasElement
  ground: number
}

export interface SceneDrive {
  stage?: (view: SceneFrame) => void
  onRender?: (camera: PerspectiveCamera, canvas: HTMLCanvasElement) => void
  fov: number
  sensitivity: number
  steady: boolean
  stride: typeof walkStep
  filterStick: (stick: Vec2 | null) => Vec2 | null
  onStick: (stick: Vec2 | null) => void
}

export function sceneWalk(pressed: Record<string, boolean>, stick: Vec2 | null, duel: boolean) {
  const holding = (...codes: string[]) => codes.some((code) => pressed[code] === true)
  return walkInput(
    {
      forward: holding('KeyW', 'KeyZ', 'ArrowUp'),
      back: holding('KeyS', 'ArrowDown'),
      left: holding('KeyA', 'KeyQ') || (duel && holding('ArrowLeft')),
      right: holding('KeyD') || (duel && holding('ArrowRight')),
      sprint: holding('ShiftLeft', 'ShiftRight'),
    },
    stick,
  )
}

export function viewValue(preference: number, override: number | undefined, reduced: boolean) {
  if (override === undefined) return preference
  return reduced ? Math.min(preference, override) : override
}

// Accumulate sub-step drags, including slow changes of direction.
export function horizontalLook() {
  let remainder = 0
  return (turn: number, locked: boolean, step: number) => {
    if (locked || step <= 0) {
      remainder = 0
      return locked ? 0 : turn
    }
    remainder += turn
    const snapped = Math.trunc(remainder / step) * step
    remainder -= snapped
    return snapped
  }
}
