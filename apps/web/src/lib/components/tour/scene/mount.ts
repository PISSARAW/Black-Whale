import { NEAR_PLANE, VIEW_DISTANCE } from '@black-whale/scene-kit/tour/sceneOptics'
import { setStepsAuraQuiet, setStepsMuffled } from '$lib/audio/steps'
import { createSceneRuntime, disposeSceneRuntime } from '$lib/tour/TourRenderer'
import type { SceneBridge, SceneHost } from './host'
import { startScene } from './session'

export interface SceneMount {
  bridge: SceneBridge
  readonly canvas: HTMLCanvasElement | null
  readonly container: HTMLDivElement | null
}

async function start(mount: SceneMount, disposed: () => boolean) {
  const { bridge } = mount
  function unavailable(): undefined {
    if (!disposed()) bridge.bindings.unavailable = true
  }
  const THREE = await import('three').catch(() => null)
  if (!THREE) return unavailable()
  const { canvas, container } = mount
  if (disposed() || !canvas || !container) return
  const coarse = window.matchMedia?.('(hover: none) and (pointer: coarse)').matches ?? false
  const runtime = await createSceneRuntime(THREE, canvas, {
    coarse,
    fov: bridge.comfort.fov,
    nearPlane: NEAR_PLANE,
    viewDistance: VIEW_DISTANCE,
    quality: bridge.comfort.quality,
  }).catch(() => null)
  if (!runtime) return unavailable()
  if (disposed()) {
    disposeSceneRuntime(runtime)
    return
  }
  const host: SceneHost = {
    get comfort() {
      return bridge.comfort
    },
    get reducedMotion() {
      return bridge.reducedMotion
    },
    get hatsuVariants() {
      return bridge.hatsuVariants
    },
    get effectiveNen() {
      return bridge.effectiveNen
    },
    get shownNen() {
      return bridge.shownNen
    },
    get sight() {
      return bridge.sight
    },
    get shuTraces() {
      return bridge.shuTraces
    },
    get stick() {
      return bridge.stick
    },
    get disposed() {
      return disposed()
    },
    options: bridge.options,
    bindings: bridge.bindings,
    hud: bridge.hud,
    walk: bridge.walk,
    joystick: bridge.joystick,
    passage: bridge.passage,
    useNen: bridge.useNen,
    toggleTen: bridge.toggleTen,
    hatsuBlockedByMode: bridge.hatsuBlockedByMode,
    canvas,
    container,
    THREE,
    runtime,
  }
  // The mount owns WebGL even when session construction fails before it
  // can hand back a cleanup callback.
  try {
    const disconnect = startScene(host)
    return () => {
      try {
        disconnect()
      } finally {
        disposeSceneRuntime(runtime)
      }
    }
  } catch (error) {
    disposeSceneRuntime(runtime)
    throw error
  }
}

export function mountScene(mount: SceneMount) {
  let disposed = false
  let cleanup: (() => void) | undefined
  void start(mount, () => disposed)
    .then((stop) => {
      if (disposed) stop?.()
      else cleanup = stop
    })
    .catch((error: unknown) => {
      if (disposed) return
      console.error('Unable to initialise the tour scene.', error)
      mount.bridge.bindings.unavailable = true
    })
  return () => {
    if (disposed) return
    disposed = true
    setStepsAuraQuiet(false)
    setStepsMuffled(false)
    cleanup?.()
  }
}
