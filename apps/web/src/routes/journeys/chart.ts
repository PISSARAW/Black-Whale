import { previewTitle } from './narrative'
import type { Stage } from './journeyReader'
import type { Polygon, Vec2 } from '@black-whale/scene-kit/tour/types'

export function box(points: Polygon) {
  const x = points.map((p) => p[0]),
    z = points.map((p) => p[1])
  const left = Math.min(...x),
    right = Math.max(...x),
    top = Math.min(...z),
    bottom = Math.max(...z)
  return { x: (left + right) / 2, z: (top + bottom) / 2, w: right - left, h: bottom - top }
}
export function camera(layer: Stage['chart']['room'], at: Vec2, full: boolean) {
  const area = box([...layer.drawing.hull, ...layer.shape])
  const room = box(layer.shape)
  const size = full ? area : room
  const sceneWidth = Math.max(size.w, size.h * 1.72, 0.1)
  const scale = full ? 438 / sceneWidth : Math.min(325 / sceneWidth, 30)
  const x = full ? area.x : 0.6 * at[0] + 0.4 * room.x
  const y = full ? area.z : 0.6 * at[1] + 0.4 * room.z
  return { x, y, scale }
}

export function marker(scene: Stage, deck: boolean) {
  const other = scene.chart.deck
  return deck && other
    ? { layer: other, at: other.at }
    : { layer: scene.chart.room, at: scene.lens.at }
}
export function pinPositions(scenes: Stage[], current: Stage, deck: boolean) {
  const here = marker(current, deck)
  const rest: [number, number][] = []
  const index = scenes.indexOf(current)
  return scenes.flatMap((s, step) => {
    const point = marker(s, deck)
    if (s === current || s.masked || point.layer.drawing.id !== here.layer.drawing.id) return []
    const [x, y] = point.at
    if (rest.some(([ox, oy]) => ox === x && oy === y)) return []
    rest.push([x, y])
    return [{ x, y, step, title: step > index ? previewTitle(s) : s.title }]
  })
}
