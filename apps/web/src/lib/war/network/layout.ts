import type { Position, Size } from './geometry'
import type { Point, Edge } from './model'
import type { Atlas } from './atlas.svelte'

export type Piece = Position & { height: number; radius: number; turn: number; group: boolean }
export type Frame = Size & { pan: Point; scale: number; center: number; entries: Piece[] }

function stature(id: string) {
  if (id === 'prince-woble' || id === 'oito-nephew-fake-woble') return 0.5
  if (id === 'melody') return 0.8
  if (id === 'prince-benjamin' || id === 'bill') return 1.08
  return 1
}
function pieceHeight(size: Size, dense: boolean) {
  const mobile = size.width < 580
  const narrow = dense && size.width < 760
  return Math.min(
    size.height * (narrow ? 0.087 : mobile ? 0.112 : dense ? 0.133 : 0.17),
    size.width * (mobile ? 0.175 : 0.113),
    158,
  )
}
export function sculpt(atlas: Atlas, node: Position, size: Size): Piece {
  const group = !!atlas.people.get(node.id)?.group
  const unit = pieceHeight(size, atlas.depth || atlas.mode === 'path')
  const factor = node.level === 0 ? 1.44 : node.level === 2 ? 0.66 : 1
  const turn = -Math.tanh((node.x / size.width) * 5) * 0.49
  const height = Math.max(35, unit) * factor
  const radius = height * (node.level === 0 ? 0.266 : 0.273)
  return { ...node, group, turn, height: height * (group ? 0.85 : stature(node.id)), radius }
}

export function faceOff(atlas: Atlas, edge: Edge, size: Size): Frame {
  const { width, height } = size
  const h = Math.min(height * 0.63, width * 0.22)
  const entries = [edge.a, edge.b].map((id, i) => {
    const side = i * 2 - 1
    const group = !!atlas.people.get(id)?.group
    return {
      id,
      x: side * width * 0.25,
      y: 0,
      turn: -side * 0.52,
      group,
      level: 1,
      radius: h * 0.26,
      height: h * (group ? 0.85 : stature(id)),
    }
  })
  return { width, height, entries, scale: 1, center: height * 0.255, pan: { x: 0, y: 0 } }
}
