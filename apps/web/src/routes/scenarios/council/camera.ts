import * as T from 'three'
import type { BoardState } from './board'

export type Pane = { x: number; y: number; w: number; h: number; reference: boolean }

export function panes(width: number, height: number, split: boolean): Pane[] {
  if (!split) return [{ x: 0, y: 0, w: width, h: height, reference: false }]
  const across = width >= 650
  const w = across ? Math.floor(width / 2) : width,
    h = across ? height : Math.floor(height / 2)
  return [
    { x: 0, y: 0, w, h, reference: true },
    { x: width - w, y: height - h, w, h, reference: false },
  ]
}

export function orbit() {
  const camera = new T.PerspectiveCamera(46, 1, 0.04, 110)
  const keys = new Set<string>()
  const target = new T.Vector3()
  const tracked = new T.Vector3()
  const center = new T.Vector3()
  const subject = new T.Vector3()
  const origin = { yaw: 0, tilt: 0, zoom: 1 }
  let requested = { ...origin }
  const current = { ...origin }
  let lastFocus = ''
  let auto = 0
  tracked.y = 0.64
  function rotate(x: number, y: number) {
    requested.yaw -= x * 0.006
    requested.tilt = T.MathUtils.clamp(requested.tilt + y * 0.005, -0.19, 0.87)
  }
  function scale(factor: number) {
    requested.zoom = T.MathUtils.clamp(requested.zoom / factor, 0.79, 2.1)
  }
  function reset() {
    requested = { ...origin }
  }
  function step(input: { delta: number; blend: number; state: BoardState }, spot?: T.Vector3) {
    const { state, delta, blend } = input
    const focus = state.focus || state.follow
    if (lastFocus !== focus) {
      lastFocus = focus
      reset()
    }
    const speed = delta * 176
    if (keys.size)
      rotate(
        (+keys.has('left') - +keys.has('right')) * speed,
        (+keys.has('up') - +keys.has('down')) * speed,
      )
    center.set(0, 0.64, 0)
    if (spot) center.lerp(subject.set(spot.x, 1.09, spot.z), state.focus ? 1 : 0.53)
    tracked.lerp(center, blend)
    let moving = tracked.distanceToSquared(center) > 0.00001
    const tracking = state.focus ? 1 : state.follow ? 0.49 : 0
    auto += (tracking - auto) * blend
    if (Math.abs(tracking - auto) > 0.001) moving = true
    return advance(blend) || moving
  }
  function advance(blend: number) {
    let moving = false
    for (const k of ['yaw', 'tilt', 'zoom'] as const) {
      current[k] += (requested[k] - current[k]) * blend
      if (Math.abs(current[k] - requested[k]) > 0.0001) moving = true
      else current[k] = requested[k]
    }
    return moving
  }
  function pose(pane: Pane, state: BoardState) {
    const { w, h } = pane
    const narrow = w < 740
    const aspect = w / h
    const framing = T.MathUtils.clamp((1.33 - aspect) * 1.8, 0, 1)
    const panel = state.split || state.bare || narrow ? 0 : Math.min(186, w * 0.134)
    const aim = panel * (1 - 1.83 * (state.follow ? 0 : auto))
    const basePitch = 0.288 + 0.155 * framing
    const tilt = T.MathUtils.clamp(basePitch + current.tilt - 0.13 * auto, 0.11, 1.36)
    const framingWidth = panel ? 12.35 : state.split ? 8.9 : 9.18
    const radius = Math.max(7.55, framingWidth / aspect)
    const range = Math.min(8.15, radius)
    const distance = (range * (1 - auto * 0.48)) / current.zoom
    camera.fov = T.MathUtils.radToDeg(2 * Math.atan((0.4245 * radius) / range))
    const heading = current.yaw - tracked.x * 0.27
    target.copy(tracked)
    const flat = Math.cos(tilt) * distance
    camera.position
      .set(flat * Math.sin(heading), distance * Math.sin(tilt), flat * Math.cos(heading))
      .add(target)
    camera.lookAt(target)
    camera.setViewOffset(w, h, -aim, 0, w, h)
    camera.updateMatrixWorld()
    return camera
  }
  return { keys, pose, step, scale, rotate, reset, camera, zoom: () => current.zoom }
}
