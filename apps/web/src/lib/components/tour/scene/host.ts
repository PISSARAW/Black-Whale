import type { NenTechniqueAction, NenTechniqueState } from '@black-whale/nen-engine'
import type { Comfort } from '$lib/tour/comfort'
import type { JumpArrival } from '$lib/tour/StairNavigator'
import type { ShuTrace } from '$lib/tour/shuTrace'
import type { Passage } from '$lib/tour/passage.svelte'
import type { NenBodyZone } from '$lib/nen/controls'
import type { createSceneRuntime } from '$lib/tour/TourRenderer'
import type { auraSightOf } from '@black-whale/scene-kit/tour/auraSight'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import type { visitWalk } from '$lib/tour/visitWalk.svelte'
import type { tourStick } from '../tourStick.svelte'
import type { SceneBindings, sceneOptions } from './options'

export function createSceneHud() {
  return {
    interactWithNen: null as (() => void) | null,
    hatsuWheelOpen: false,
    hatsuVariantIndex: 0,
    selectedNenZone: 'hands' as NenBodyZone,
    selectedEnRadius: 8,
    lastHatsuVariant: 0,
    grimmelStatus: 'idle' as 'idle' | 'aim' | 'draw' | 'flight' | 'impact',
    ready: false,
    gangwayOccupied: false,
    jump: null as ((spaceId: string, arrival?: JumpArrival) => void) | null,
    sitDown: null as ((at: Vec2, facing: number) => void) | null,
    take: null as (() => void) | null,
    toggle: null as (() => boolean) | null,
    castNow: null as ((hand?: 'first' | 'second' | 'third') => void) | null,
    hatsuNow: null as ((hand: 'first' | 'second' | 'third') => void) | null,
    relens: null as ((settings: Comfort) => void) | null,
  }
}

export interface SceneBridge {
  options: ReturnType<typeof sceneOptions>
  bindings: SceneBindings
  hud: ReturnType<typeof createSceneHud>
  readonly walk: ReturnType<typeof visitWalk>
  readonly passage: Passage
  readonly joystick: ReturnType<typeof tourStick>
  readonly stick: Vec2 | null
  readonly comfort: Comfort
  readonly reducedMotion: boolean
  readonly hatsuVariants: string[]
  readonly effectiveNen: NenTechniqueState
  readonly shownNen: NenTechniqueState | null
  readonly sight: ReturnType<typeof auraSightOf>
  readonly shuTraces: ShuTrace[]
  hatsuBlockedByMode(): boolean
  useNen(action: NenTechniqueAction): void
  toggleTen(): void
}

export interface SceneHost extends SceneBridge {
  readonly canvas: HTMLCanvasElement
  readonly container: HTMLDivElement
  readonly THREE: typeof import('three')
  readonly runtime: Awaited<ReturnType<typeof createSceneRuntime>>
  readonly disposed: boolean
}
