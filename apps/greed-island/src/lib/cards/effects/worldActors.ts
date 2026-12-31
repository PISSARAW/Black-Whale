import type { Book } from '../book'
import { titleOf } from '../catalogue'
import {
  availableParticipant,
  banditVillage,
  cities,
  exchangeOpponent,
  exchangeRivals,
  exchangeSite,
  participants,
  portTown,
  rockyCamp,
  smallLake,
} from '../locations'
import { lakeRivalAnchor } from '../../lakeTraffic'
import { agendaPoint, rivalCity } from '../rivalAgenda'
import { isRivalImposed } from '../spellContext'
import { shiso } from '@black-whale/island-kit/geography'
import { worldSites } from '@black-whale/island-kit/worldPassages'
import { offset } from '@black-whale/island-kit/placeLayout'
import { portRivalAnchor } from '../../portTraffic'
import { walkable, type Point } from '../../terrain'
import { monsters } from './encounters'
import { creatureTrialAnchor, creatureTrialProps } from './creatureTrials'
import { currentActorPosition } from './actorPositions'
import { radioRatActors } from './radioRat'
import { rivalEncounterProps } from '../rivalLife'
import { rivalWalkPose } from '../rivalWalking'
import { genthruField } from '../../genthruField'
import type { FieldProp } from './state'

function actorPoint(point: Point) {
  const preferred = offset(point, 2.4, 1.65)
  return walkable(preferred, true) ? preferred : point
}

function participantAnchor(book: Book, id: string) {
  if (book.rivalMoves[id] === 'start') return actorPoint(shiso)
  const walking = rivalWalkPose(book, id)
  if (walking) return walking.point
  const fixed = agendaPoint(book, id)
  if (fixed) return fixed
  const person = participants.find((candidate) => candidate.id === id)
  const cityId = rivalCity(book, id, person?.city)
  if (cityId === portTown.id) return portRivalAnchor
  if (cityId === smallLake.id) return lakeRivalAnchor(id)
  const local = [banditVillage, rockyCamp].find(({ id }) => id === cityId)
  if (local) return local.point
  const city = cities.find((candidate) => candidate.id === cityId)
  return city && actorPoint(worldSites.get(city.id) ?? city.point)
}

export function participantPosition(book: Book, id: string) {
  const anchor = participantAnchor(book, id)
  return anchor && currentActorPosition(book, id, anchor)
}

function watchedPages(book: Book, id: string) {
  if (!book.watched.includes(id)) return
  const cards = (book.rivals[id] ?? []).filter(isRivalImposed)
  return cards.length
    ? cards.map(({ id }) => `${id} · ${titleOf(id)}`).join(' / ')
    : 'Poches imposées vides'
}

function participantsOnIsland(book: Book): FieldProp[] {
  if (book.field.fields.isolement) return []
  return participants.flatMap((person, index) => {
    if (exchangeOpponent(person.id) && !book.rivalMoves[person.id]) return []
    const point = participantAnchor(book, person.id)
    if (!point || !availableParticipant(book, person.id, Date.now())) return []
    return [
      {
        key: -520 - index,
        id: person.id,
        actor: person.id,
        name: person.name,
        form: 'person',
        size: 1.04,
        point,
        inscription: watchedPages(book, person.id),
        display: book.tracked.includes(person.id)
          ? 'tracked'
          : book.watched.includes(person.id)
            ? 'watched'
            : undefined,
      },
    ]
  })
}

function wildCreatures(book: Book): FieldProp[] {
  return monsters.flatMap((monster, index) => {
    if (monster.id === '711' || book.pending.some(({ id }) => id === monster.id)) return []
    const anchor = worldSites.get(monster.id === '598' ? '53' : '16')
    if (!anchor) return []
    const point = offset(anchor, 2.25 + (index % 2) * 2.35, -1.5 + Math.floor(index / 2) * 2.45)
    return [
      {
        key: -550 - index,
        id: monster.id,
        wild: true,
        name: monster.name,
        form: 'creature',
        size: monster.id === '527' ? 1.56 : 1,
        point: creatureTrialAnchor(monster.id, anchor) ?? (walkable(point, true) ? point : anchor),
      },
    ]
  })
}

const rocks = [
  { id: '21449', size: 0.48, shift: [-1.6, 1.8] },
  { id: '25003', size: 1.05, shift: [-2.8, 3.2] },
  { id: '25008', size: 2.43, shift: [-0.8, 3.9] },
] as const

function carriedRocks(book: Book) {
  return new Set(
    [...book.pending, ...book.free, ...book.material.filter(({ used }) => !used)].map(
      ({ id }) => id,
    ),
  )
}

function rockPoint(approach: Point, candidate: Point) {
  const alternatives = [
    candidate,
    offset(approach, 2.7, 0.6),
    offset(approach, 2.7, -2.7),
    offset(approach, -2.7, -2.7),
    offset(approach, 4.1, 0.6),
  ]
  return alternatives.find((point) => walkable(point, true))
}

function rocksOnIsland(book: Book): FieldProp[] {
  const approach = worldSites.get('16')
  if (!approach) return []
  const carried = carriedRocks(book)
  return rocks.flatMap(({ id, size, shift }, index) => {
    if (carried.has(id)) return []
    const candidate = offset(approach, shift[0], shift[1])
    const point = rockPoint(approach, candidate)
    if (!point) return []
    return [
      { key: -575 - index, id, point, size, form: 'rock', name: titleOf(id), station: 'gather' },
    ]
  })
}

export function worldActors(book: Book) {
  const creatures = wildCreatures(book)
  return [
    ...participantsOnIsland(book),
    ...creatures,
    ...creatureTrialProps(book, creatures),
    ...radioRatActors(book),
    ...rocksOnIsland(book),
    ...genthruField(book),
    ...rivalEncounterProps(book),
  ]
}

export function exchangeActors(book: Book, sector: string): FieldProp[] {
  if (sector !== exchangeSite || book.field.fields.isolement) return []
  return exchangeRivals.flatMap((person, index) => {
    if (book.rivalMoves[person.id] || book.field.fields[`lien-coupé:${person.id}`]) return []
    return [
      {
        key: -610 - index,
        id: person.id,
        actor: person.id,
        form: 'person',
        name: person.name,
        size: 1.04,
        point: { x: (index - 1.5) * 1.6, y: 1.8 },
        inscription: watchedPages(book, person.id),
      },
    ]
  })
}
