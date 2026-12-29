import type { Point } from '../model'
import type { RecordNode } from '../atlas/graph'
export const tools = ['move', 'select', 'note', 'text', 'pen', 'box', 'ellipse', 'arrow'] as const
export type Tool = (typeof tools)[number]
export const inks = ['#253754', '#1b63c7', '#168262', '#b5454a', '#784fa2', '#b37314']
export const fills = ['#e6ecf5', '#ddebff', '#d7f0e2', '#f9dedd', '#ecdefa', '#fff0ad']
export type Piece = Point & {
  id: string
  kind: Exclude<Tool, 'move' | 'select'> | 'image' | 'file' | 'source'
  w: number
  h: number
  color: number
  text: string
  group?: string
  locked?: boolean
  points?: Point[]
  media?: string
  ref?: string
  caption?: string
}
export type Drawing = { name: string; chapter: number; items: Piece[] }
export type Role = 'owner' | 'editor' | 'viewer'
export type Peer = { slot: number; role: Role; selection?: string }
export type Access = { room: string; key: string; role: Role; editor?: string; viewer?: string }
export type Snapshot = {
  id: string
  updated: number
  doc: Drawing
  access?: Access
  base?: Drawing
  rev?: number
}
export const uid = () => crypto.randomUUID()
export function blank(name: string, chapter: number): Snapshot {
  return { id: uid(), updated: Date.now(), doc: { name, chapter, items: [] } }
}
export function piece(kind: Piece['kind'], point: Point, options: Partial<Piece> = {}): Piece {
  return {
    kind,
    id: uid(),
    ...point,
    w: 190,
    h: 117,
    text: '',
    color: kind === 'note' ? 5 : 1,
    ...options,
  }
}
const colors = { person: 1, group: 4, fact: 5, scene: 0, place: 2, ability: 3 }
function between(previous: Piece, next: Piece) {
  const sign = Math.sign(next.x - previous.x)
  if (!sign)
    return piece('arrow', { x: next.x + next.w / 2, y: next.y - 54 }, { w: 0, h: 46, color: 0 })
  const x = sign > 0 ? next.x - 56 : next.x + next.w + 56
  return piece('arrow', { x, y: next.y + next.h / 2 }, { w: sign * 48, h: 0, color: 0 })
}
export function evidence(nodes: RecordNode[], center: Point, columns = 1) {
  const cols = Math.max(1, Math.min(columns, nodes.length))
  const rows = Math.ceil(nodes.length / cols)
  const items: Piece[] = []
  for (const [i, n] of nodes.entries()) {
    const row = Math.floor(i / cols)
    const col = row % 2 ? cols - 1 - (i % cols) : i % cols
    const x = center.x + (col - (cols - 1) / 2) * 312 - 124
    const y = center.y + (row - (rows - 1) / 2) * 202 - 70
    const text = (n.name + (n.via ? '\n' + n.via : '')).slice(0, 1999)
    const caption = [
      nodes.length > 1 ? String(i + 1).padStart(2, '0') : '',
      n.chapter ? 'Ch. ' + n.chapter : '',
    ]
      .filter(Boolean)
      .join(' · ')
    const card = piece(
      'source',
      { x, y },
      { ref: n.id, caption, text, w: 248, h: 140, color: colors[n.kind] },
    )
    if (i) items.push(between(items[items.length - 1], card))
    items.push(card)
  }
  return items
}
export function bounds(items: Piece[]) {
  const x = Math.min(...items.map((i) => Math.min(i.x, i.x + i.w)))
  const y = Math.min(...items.map((i) => Math.min(i.y, i.y + i.h)))
  const right = Math.max(...items.map((i) => Math.max(i.x, i.x + i.w)))
  const bottom = Math.max(...items.map((i) => Math.max(i.y, i.y + i.h)))
  return { x, y, w: right - x, h: bottom - y }
}
export function freehand(points: Point[], color: number) {
  const minX = Math.min(...points.map((p) => p.x)),
    minY = Math.min(...points.map((p) => p.y))
  const w = Math.max(1, ...points.map((p) => p.x - minX)),
    h = Math.max(1, ...points.map((p) => p.y - minY))
  return piece(
    'pen',
    { x: minX, y: minY },
    { w, h, color, points: points.map((p) => ({ x: (p.x - minX) / w, y: (p.y - minY) / h })) },
  )
}
export function hasCaption(item: Piece) {
  return item.caption !== undefined && item.h >= 76 && item.w >= 165
}
function lineCapacity(item: Piece) {
  const inset = hasCaption(item) ? 40 : 12
  return Math.max(1, Math.floor((item.h - inset) / (item.kind === 'text' ? 25 : 19)))
}
export function lines(item: Piece) {
  const limit = Math.max(2, Math.floor((item.w - 24) / (item.kind === 'text' ? 12 : 8.4)))
  const all: string[] = []
  for (const p of item.text.split('\n')) {
    let line = ''
    for (let word of p.split(' ')) {
      if (line && line.length + word.length + 1 > limit) {
        all.push(line)
        line = ''
      }
      while (word.length > limit) {
        all.push(word.slice(0, limit))
        word = word.slice(limit)
      }
      line += (line ? ' ' : '') + word
    }
    all.push(line)
  }
  const count = lineCapacity(item)
  const clipped = all.slice(0, count)
  if (all.length > count) clipped[count - 1] = clipped[count - 1].slice(0, -1) + '…'
  return clipped
}
const kinds = new Set(['note', 'text', 'pen', 'box', 'ellipse', 'arrow', 'image', 'file', 'source'])
const coordinate = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) < 1e6
const point = (p: Point) => p && coordinate(p.x) && coordinate(p.y)
function validMedia(i: Piece) {
  if (i.kind === 'image')
    return /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(i.media ?? '')
  if (i.kind === 'file')
    return /^data:(application\/pdf|text\/plain);base64,[A-Za-z0-9+/]+=*$/.test(i.media ?? '')
  return i.media === undefined
}
function validStyle(i: Piece) {
  if (!Number.isInteger(i.color) || !inks[i.color]) return false
  if (i.group !== undefined && typeof i.group !== 'string') return false
  if (i.locked !== undefined && typeof i.locked !== 'boolean') return false
  if (!validRef(i.ref)) return false
  return validText(i)
}
function validText(i: Piece) {
  if (i.caption !== undefined && (typeof i.caption !== 'string' || i.caption.length > 64))
    return false
  return typeof i.text === 'string' && i.text.length <= 2000
}
function validRef(ref?: string) {
  return ref === undefined || (typeof ref === 'string' && /^([pfenlk]):[\w.-]+$/.test(ref))
}
function shape(i: Piece) {
  if (!point(i) || !coordinate(i.w) || !coordinate(i.h) || !kinds.has(i.kind)) return false
  return i.kind === 'arrow' || (i.w > 0 && i.h > 0)
}
function validStroke(i: Piece) {
  if (i.kind !== 'pen') return i.points === undefined
  return (
    Array.isArray(i.points) &&
    i.points.length > 0 &&
    i.points.length <= 2000 &&
    i.points.every(point)
  )
}
function validPiece(i: Piece) {
  if (!shape(i) || typeof i.id !== 'string' || !/^[-a-zA-Z0-9]{1,60}$/.test(i.id)) return false
  return validStyle(i) && validMedia(i) && validStroke(i)
}
export function validDocument(d: Drawing) {
  if (!d || typeof d.name !== 'string' || d.name.length > 96 || !Number.isSafeInteger(d.chapter))
    return false
  if (!Array.isArray(d.items) || d.items.length > 600 || !d.items.every(validPiece)) return false
  return new Set(d.items.map((i) => i.id)).size === d.items.length
}
// Merge only locally changed objects; an unrelated edit from another reader survives a rebase.
export function merge(base: Drawing, local: Drawing, remote: Drawing): Drawing {
  const before = new Map(base.items.map((i) => [i.id, i]))
  const mine = new Map(local.items.map((i) => [i.id, i]))
  const next = new Map(remote.items.map((i) => [i.id, i]))
  for (const id of before.keys()) if (!mine.has(id)) next.delete(id)
  for (const i of mine.values())
    if (JSON.stringify(before.get(i.id)) !== JSON.stringify(i)) next.set(i.id, i)
  const order = (d: Drawing) =>
    d.items
      .filter((i) => before.has(i.id) && mine.has(i.id))
      .map((i) => i.id)
      .join(',')
  const changed = order(base) !== order(local)
  const ids = changed ? new Set([...mine.keys(), ...next.keys()]) : new Set(next.keys())
  const items = [...ids].flatMap((id) => (next.has(id) ? [next.get(id)!] : []))
  return {
    name: base.name === local.name ? remote.name : local.name,
    chapter: remote.chapter,
    items,
  }
}
