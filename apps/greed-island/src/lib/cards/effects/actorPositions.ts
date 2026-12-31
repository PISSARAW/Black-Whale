import type { Point } from '@black-whale/island-kit/geography'
import type { Book } from '../book'

type LivePosition = { anchor: Point; point: Point }
const islandPositions = new WeakMap<Book, Map<string, LivePosition>>()

export function publishActorPositions(book: Book, positions: Map<string, LivePosition>) {
  islandPositions.set(book, positions)
}

export function currentActorPosition(book: Book, id: string, anchor: Point) {
  const live = islandPositions.get(book)?.get(id)
  return live?.anchor.x === anchor.x && live.anchor.y === anchor.y ? live.point : anchor
}

export function forgetActorPositions(book: Book) {
  islandPositions.delete(book)
}
