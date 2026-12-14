import { seedRivalInventory } from './activities'
import type { Book } from './book'
import { gameTime, moment, type FieldProp } from './effects/state'
import { exchangeBetweenRivals, faceOffBetweenRivals, shopForRival } from './rivalEncounters'
import { rivalStops, roamingRivals, type RivalLife } from './rivalCircuit'
import { nextStop, rivalTravelTime, rivalWalkPose } from './rivalWalking'

const phaseTime = { rest: 12_000, trade: 6_000, duel: 7_000 }
const names = roamingRivals.map(({ name }) => name).join(' et ')

function record(book: Book, life: RivalLife, description?: string) {
  if (!description) return
  moment(
    book.field,
    { date: life.since, city: rivalStops[life.stop].id, label: description },
    book.equipped.includes('090'),
  )
}

function depart(life: RivalLife, time: number) {
  const duration = rivalTravelTime(life.stop)
  if (!duration) return { ...life, since: time, until: time + phaseTime.rest }
  return {
    phase: 'walk' as const,
    stop: life.stop,
    round: life.round + 1,
    since: time,
    until: time + duration,
  }
}

function arrive(book: Book, life: RivalLife, time: number) {
  const stop = nextStop(life.stop)
  const town = rivalStops[stop]
  for (const { id } of roamingRivals) {
    if (book.rivalMoves[id] === town.id) delete book.rivalMoves[id]
  }
  const present = roamingRivals.every(({ id }) => !book.rivalMoves[id])
  const next = {
    phase: 'trade' as const,
    stop,
    round: life.round,
    since: time,
    until: time + phaseTime.trade,
  }
  if (!present) return next
  record(book, next, `${names} arrivent à ${town.name}.`)
  if (town.id === '18') {
    const spells = shopForRival(book, 'nara')
    if (spells)
      record(book, next, `Nara dépense un billet à Masadora. Son paquet contient ${spells}.`)
  }
  const action = exchangeBetweenRivals(book)
  record(book, next, action)
  return { ...next, action }
}

function duel(book: Book, life: RivalLife, time: number) {
  const present = roamingRivals.every(({ id }) => !book.rivalMoves[id])
  const action = present ? faceOffBetweenRivals(book, life.round) : undefined
  const next = {
    ...life,
    phase: 'duel' as const,
    since: time,
    until: time + phaseTime.duel,
    action,
  }
  record(book, next, action)
  return next
}

export function settleRivalLife(book: Book, now: number) {
  if (book.outside) return
  const time = gameTime(book.field, now)
  const life = book.rivalLife
  if (!life) {
    for (const rival of roamingRivals) seedRivalInventory(book, rival)
    book.rivalLife = { phase: 'rest', stop: 0, round: 0, since: time, until: time + phaseTime.rest }
    return
  }
  if (time < life.until) return
  switch (life.phase) {
    case 'rest':
      book.rivalLife = depart(life, time)
      break
    case 'walk':
      book.rivalLife = arrive(book, life, time)
      break
    case 'trade':
      book.rivalLife = duel(book, life, time)
      break
    case 'duel':
      book.rivalLife = {
        ...life,
        phase: 'rest',
        since: time,
        until: time + phaseTime.rest,
        action: undefined,
      }
      break
  }
}

export function rivalEncounterProps(book: Book): FieldProp[] {
  const life = book.rivalLife
  if (!life?.action || book.field.fields.isolement) return []
  const [a, b] = roamingRivals.map(({ id }) => rivalWalkPose(book, id)?.point)
  if (!a || !b) return []
  return [
    {
      key: -633,
      point: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
      name: life.phase === 'duel' ? 'Affrontement entre rivaux' : 'Échange entre rivaux',
      form: 'card',
      size: 0.62,
      source: `rivaux:${life.phase}`,
      link: [a, b],
      inscription: life.action,
    },
  ]
}
