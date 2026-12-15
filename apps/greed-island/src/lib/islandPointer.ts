import type { FieldProp } from './cards/effects/state'
import { explorationKeys } from './explorationControls'
import type { Exploration } from './three/exploration'
import { type Point } from './terrain'
function isMapInput(event: KeyboardEvent) {
  return event.target instanceof Element && Boolean(event.target.closest('[data-map-controls]'))
}

export function hasModifier(event: KeyboardEvent) {
  return (
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    (event.shiftKey && !explorationKeys[event.key.toLowerCase()]) ||
    isMapInput(event)
  )
}
export function islandPointer(state: {
  blocked: boolean
  mouse: string
  controller: Exploration | undefined
  use?: (artifact: FieldProp) => void
  captureMouse: () => void
}) {
  let pointer: { id: number; x: number; y: number; dragged: boolean } | undefined
  let trackingPoint: Point | undefined
  function turnStart(event: PointerEvent & { currentTarget: HTMLCanvasElement }) {
    if (state.blocked || event.button !== 0 || pointer) return
    if (state.mouse === 'locked') {
      const rect = event.currentTarget.getBoundingClientRect()
      const artifact = state.controller?.pickArtifact(
        rect.left + rect.width / 2,
        rect.top + rect.height / 2,
      )
      if (artifact) state.use?.(artifact)
      return
    }
    if (state.mouse === 'tracking' && event.pointerType === 'mouse') return
    event.currentTarget.setPointerCapture(event.pointerId)
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, dragged: false }
  }

  function turnMove(event: PointerEvent) {
    if (state.mouse === 'tracking' && event.pointerType === 'mouse') {
      trackMouse(event)
      return
    }
    if (pointer?.id !== event.pointerId) return
    const dx = event.clientX - pointer.x
    const dy = event.clientY - pointer.y
    if (!pointer.dragged && Math.hypot(dx, dy) < 4) return
    pointer.dragged = true
    state.controller?.lookBy(-dx * 0.008, dy * 0.008)
    pointer.x = event.clientX
    pointer.y = event.clientY
  }

  function trackMouse(event: PointerEvent) {
    const point = { x: event.clientX, y: event.clientY }
    if (trackingPoint) {
      state.controller?.lookBy(
        (trackingPoint.x - point.x) * 0.008,
        (point.y - trackingPoint.y) * 0.008,
      )
    }
    trackingPoint = point
  }

  function resetTracking() {
    trackingPoint = undefined
  }

  function turnCancel(event: PointerEvent) {
    if (pointer?.id === event.pointerId) pointer = undefined
  }

  function turnEnd(event: PointerEvent) {
    if (pointer?.id !== event.pointerId) return
    const clicked = !pointer.dragged
    pointer = undefined
    if (!clicked) return
    const artifact = state.controller?.pickArtifact(event.clientX, event.clientY)
    if (artifact) state.use?.(artifact)
    else if (event.pointerType === 'mouse') state.captureMouse()
  }

  return {
    turnStart,
    turnMove,
    resetTracking,
    turnCancel,
    turnEnd,
    reset: () => {
      pointer = undefined
    },
  }
}
