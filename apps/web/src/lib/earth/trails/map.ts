import { frame } from '../sync/frame'
import type { Moment } from '../history/chronicle.server'
import type { Atlas } from '../types'
import type { Viewer } from '../viewer'
import type { Trail } from './types'
export function focus(
  viewer: Viewer,
  atlas: Atlas,
  selection: { route: Trail; step: number; scene?: Moment },
) {
  const { route, step } = selection
  const pin = atlas.pins.find((p) => p.id === route.stops[step]!.id)
  if (!pin) return
  const snapshot =
    selection.scene && route.stops[step]!.kind === 'stop'
      ? frame(atlas, selection.scene)
      : undefined
  if (snapshot?.target && snapshot.overlay?.route) {
    viewer.choose(null)
    viewer.show()
    viewer.synchronize(snapshot)
    viewer.flyTo(snapshot.target, 12)
    return
  }
  viewer.synchronize()
  viewer.choose(pin)
  viewer.show(
    pin.survey?.precision === 'unknown'
      ? undefined
      : { at: pin.at, hours: 0, rough: false, time: 0 },
  )
}
export function ticker(
  node: HTMLElement,
  state: { running: boolean; step: number; next: () => void },
) {
  let timer: number
  function update(value: typeof state) {
    clearTimeout(timer)
    if (value.running)
      timer = window.setTimeout(() => {
        if (node.isConnected) value.next()
      }, 7500)
  }
  update(state)
  return {
    update,
    destroy() {
      clearTimeout(timer)
    },
  }
}
