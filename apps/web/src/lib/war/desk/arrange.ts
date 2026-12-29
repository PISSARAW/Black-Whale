import type { File, Point } from './model'
import type { Investigation } from './journal.svelte'
const poses = [
  [128, 156],
  [864, 156],
  [131, 500],
  [867, 500],
]
export function cuttings(file: File, suspects = false) {
  return (suspects ? file.suspects : file.people).map((person, i) => {
    const [x, y] = poses[i]
    return { ...person, x, y, width: 174, height: 128 }
  })
}
export type Cutting = ReturnType<typeof cuttings>[number]
export function clampPoint(card: Cutting, x: number, y: number): Point {
  const half = card.width / 2 + 6
  return {
    x: Math.min(1000 - half, Math.max(half, x)),
    y: Math.min(700 - card.height, Math.max(52, y)),
  }
}
export function threads(desk: Investigation, cards: Cutting[]) {
  const ids = new Set(cards.map((c) => c.id))
  return desk.work.wires.flatMap((wire) => {
    const [a, b] = wire.split(':')
    return ids.has(a) && ids.has(b) ? [{ a, b }] : []
  })
}
