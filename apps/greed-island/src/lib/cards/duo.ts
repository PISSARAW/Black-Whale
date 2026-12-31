import { shiso } from '@black-whale/island-kit/geography'
import { visitDestination } from '@black-whale/island-kit/worldPassages'
import type { Point } from '../terrain'
import type { Book } from './book'

export const duoStops = {
  shiso,
  antokiba: visitDestination('34')!,
  counter: visitDestination('39')!,
  masadora: visitDestination('50')!,
}

export const duoNames = {
  shiso: 'Shiso',
  antokiba: 'Antokiba · Caveau de Riquewihr',
  counter: 'Antokiba · Comptoir',
  masadora: 'Masadora · Boutique de sorts',
}

export type DuoStop = keyof typeof duoStops
export type DuoMember = { code: string; key: string }
export type DuoSlot = 0 | 1
export const duoCharacters = ['gon-freecss', 'biscuit-krueger'] as const
export const duoSpellPack = ['1006', '1003', '1004'] as const
export const duoRange = 4
export const duoPresence = 12_000

export type DuoOffer = {
  id: string
  from: DuoSlot
  give: { key: number; id: string }
  back?: { key: number; id: string }
  due: number
}

export type DuoAttack = { id: string; from: DuoSlot; due: number }
export type DuoEvent = { id: number; text: string }
export type DuoView = {
  code: string
  slot: DuoSlot
  name: string
  position: Point
  book: Book
  milestone: number
  stop?: DuoStop
  peer?: { name: string; position: Point; online: boolean; heading: number; milestone: number }
  nearby: boolean
  offer?: DuoOffer
  attack?: DuoAttack
  log: DuoEvent[]
  now: number
}

export type DuoCommand =
  | { action: 'sync'; position?: Point; heading?: number }
  | { action: 'meal' | 'bite' | 'fork' | 'sell' | 'pack' | 'steal' }
  | { action: 'store' | 'offer' | 'reply'; card: number; offer?: string }
  | { action: 'accept' | 'decline'; offer: string }
  | { action: 'defend'; attack: string; spell: '1003' | '1004' }

export type DuoResponse = { view: DuoView; member?: DuoMember; message?: string }
