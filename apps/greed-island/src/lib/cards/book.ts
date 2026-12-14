import { startField, type FieldState } from './effects/state'
import { cardsByNumber, titleOf } from './catalogue'
import type { QuestProgress } from './quests/progress'
import type { Placement } from './effects/stage'
import type { RivalLife } from './rivalCircuit'

export type Copy = {
  key: number
  id: string
  original?: string
  corrupt?: boolean
  rivalPocket?: 'specified' | 'free'
}
export type Pending = Copy & { expires: number; placement?: Placement }
export type Material = Copy & {
  expired?: boolean
  used?: boolean
  uses?: number
  started?: number
  startedOffset?: number
  placement?: Placement
}
export type Book = {
  serial: number
  quests: Record<string, QuestProgress>
  shopPurchases: Record<string, number>
  field: FieldState
  specified: Copy[]
  free: Copy[]
  pending: Pending[]
  material: Material[]
  jenny: number
  visited: string[]
  met: string[]
  flags: string[]
  tracked: string[]
  watched: string[]
  fortresses: number[]
  protectedKeys: number[]
  guards: { curtain: boolean; holy: number; eye: boolean }
  rivals: Record<string, Copy[]>
  rivalLife?: RivalLife
  rivalMoves: Record<string, string>
  contact?: { rival: string; until: number }
  hex?: { rival: string; id: string; due: number }
  luck?: 'star' | 'skull'
  streak: number
  equipped: string[]
  exportKeys: number[]
  carry: Material[]
  outside: boolean
  meal?: { remaining: number; end: number }
}

export const freeCapacity = 45
export const storageTime = 60_000

export function createBook(): Book {
  return {
    serial: 0,
    quests: {},
    shopPurchases: {},
    field: startField(),
    specified: [],
    free: [],
    pending: [],
    material: [],
    jenny: 0,
    visited: [],
    met: [],
    flags: [],
    tracked: [],
    watched: [],
    fortresses: [],
    protectedKeys: [],
    guards: { curtain: false, holy: 0, eye: false },
    rivals: {},
    rivalMoves: {},
    streak: 0,
    equipped: [],
    exportKeys: [],
    carry: [],
    outside: false,
  }
}

export function owned(book: Book) {
  return [...book.specified, ...book.free]
}

export function count(book: Book, id: string) {
  const cash = id === '607' ? Math.floor(book.jenny / 10_000) : 0
  return (
    cash +
    [...owned(book), ...book.pending, ...Object.values(book.rivals).flat()].filter(
      (copy) => copy.id === id && copy.original !== '1020',
    ).length
  )
}

export function belowLimit(book: Book, id: string) {
  const card = cardsByNumber.get(id)
  return Boolean(card && count(book, id) < card.limit)
}

export function allocate(book: Book, id: string): Copy {
  return { key: ++book.serial, id }
}

export function convert(book: Book, id: string, now: number) {
  if (!belowLimit(book, id) || book.pending.length >= freeCapacity) return false
  book.pending.push({ ...allocate(book, id), expires: now + storageTime })
  return true
}

export function removeCopy(book: Book, key: number) {
  book.protectedKeys = book.protectedKeys.filter((protectedKey) => protectedKey !== key)
  book.exportKeys = book.exportKeys.filter((chosen) => chosen !== key)
  book.free = book.free.filter((copy) => copy.key !== key)
  book.specified = book.specified.filter((copy) => copy.key !== key)
}

export function expire(book: Book, now: number) {
  const reverted = book.pending.filter((copy) => copy.expires <= now)
  if (!reverted.length) return ''
  const objects = reverted.filter(({ id }) => cardsByNumber.get(id)?.category !== 'spell')
  book.material.push(
    ...objects.map(({ key, id, expires, placement }) => ({
      key,
      id,
      started: expires,
      startedOffset: book.field.offset,
      expired: true,
      placement,
    })),
  )
  book.pending = book.pending.filter((copy) => copy.expires > now)
  const names = reverted.map(({ id }) => titleOf(id)).join(', ')
  return `Temps écoulé · ${names}`
}

export function cashSlots(jenny: number) {
  let remaining = jenny
  let slots = 0
  for (const value of [10_000, 5_000, 2_000, 1_000, 500, 100, 50, 20, 10, 5, 1]) {
    slots += Math.floor(remaining / value)
    remaining %= value
  }
  return slots
}

export function freeUsed(book: Book) {
  return book.free.length + cashSlots(book.jenny)
}

export function changeBalance(book: Book, amount: number, cardDelta = 0) {
  const balance = book.jenny + amount
  if (balance < 0 || cashSlots(balance) + book.free.length + cardDelta > freeCapacity) return false
  book.jenny = balance
  return true
}

export function putCopy(book: Book, copy: Copy, pocket: 'specified' | 'free') {
  if (pocket === 'free' && freeUsed(book) < freeCapacity) {
    book.free.push(copy)
    return true
  }
  const available =
    cardsByNumber.get(copy.id)?.category === 'specified' &&
    !book.specified.some(({ id }) => copy.id === id)
  if (pocket !== 'specified' || !available) return false
  book.specified.push(copy)
  return true
}

export function storePending(book: Book, key: number, pocket: 'specified' | 'free') {
  expire(book, Date.now())
  const pending = book.pending.find((copy) => copy.key === key)
  if (!pending) return 'Le délai de rangement est écoulé.'
  const { id, original } = pending
  if (!putCopy(book, { key, id, original }, pocket)) return 'Cette poche est indisponible.'
  book.pending = book.pending.filter((copy) => copy.key !== key)
  return `${titleOf(id)} est dans le classeur.`
}

export function moveCopy(book: Book, copy: Copy, pocket: 'specified' | 'free') {
  if (!putCopy(book, { ...copy }, pocket)) return 'Cette poche est indisponible.'
  book.protectedKeys = book.protectedKeys.filter((key) => key !== copy.key)
  const other = pocket === 'specified' ? 'free' : 'specified'
  book[other] = book[other].filter(({ key }) => key !== copy.key)
  return `${titleOf(copy.id)} a changé de poche.`
}

export function cardPage(id: string) {
  return Number(id) === 0 ? 11 : Math.ceil(Number(id) / 9)
}

export function gain(book: Book, copy: Copy) {
  const card = cardsByNumber.get(copy.id)
  if (!card || card.category === 'spell' || copy.original === '1020') {
    return 'Gain ne peut pas matérialiser cette carte.'
  }
  removeCopy(book, copy.key)
  book.material.push({
    key: copy.key,
    id: copy.id,
    started: Date.now(),
    startedOffset: book.field.offset,
  })
  return `Gain · ${card.name}. ${card.effect}`
}

export function completeSet(book: Book) {
  return (
    book.specified.filter(({ id, original }) => id !== '000' && original !== '1020').length === 99
  )
}
