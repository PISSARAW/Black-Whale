import { shiso, type Point } from '@black-whale/island-kit/geography'
import { distance } from '../terrain'
import type { Book, Copy } from './book'
import { cardsByNumber, catalogue, titleOf } from './catalogue'
import {
  availableParticipant,
  banditVillage,
  cities,
  exchangeOpponent,
  exchangeSite,
  finds,
  participants,
  portTown,
  randomLandings,
  rockyCamp,
  smallLake,
} from './locations'
import { lakeRivalAnchor } from '../lakeTraffic'
import { randomFrom } from './activities'
import { rivalCity } from './rivalAgenda'
import { rivalStops } from './rivalCircuit'
import { nextStop, rivalWalkPose } from './rivalWalking'

export type SpellContext = {
  character?: import('../tourCharacters').TourCharacterId
  readNen?: () => import('../islandNen').IslandNen['technique'] | undefined
  book: Book
  stage?: import('./effects/stage').CardStage
  position: Point
  city?: string
  site?: string
  inSector?: boolean
  indoors?: boolean
  now: number
  travel: (point: Point) => void
  showSite: (id: string) => void
  visitSite: (id: string) => void
  leave: () => void
  copy: Copy
  target: string
  detail: string
}

export type Choice = { id: string; name: string }

export function cityFor(book: Book, id: string) {
  const person = participants.find((item) => item.id === id)
  const city = rivalCity(book, id, person?.city)
  const place =
    city === 'start'
      ? { id: 'start', name: 'Shiso', point: shiso }
      : [portTown, banditVillage, rockyCamp, smallLake, ...cities].find((item) => item.id === city)
  if (place?.id === smallLake.id) return { ...place, point: lakeRivalAnchor(id) }
  const life = book.rivalLife
  if (place && life?.phase === 'walk') {
    const walking = rivalWalkPose(book, id)
    if (walking)
      return {
        ...place,
        name: `En route vers ${rivalStops[nextStop(life.stop)].name}`,
        point: walking.point,
      }
  }
  return place
}

export function visiblePlayers(
  context: Pick<SpellContext, 'book' | 'position' | 'city' | 'site' | 'inSector'>,
) {
  return participants.filter(({ id }) => {
    if (!availableParticipant(context.book, id, Date.now())) return false
    if (exchangeOpponent(id) && !context.book.rivalMoves[id]) return context.site === exchangeSite
    const city = cityFor(context.book, id)
    if (context.book.rivalLife?.phase === 'walk' && rivalWalkPose(context.book, id))
      return Boolean(city && distance(context.position, city.point) <= 20)
    return (
      city &&
      (context.inSector ? context.city === city.id : distance(context.position, city.point) <= 20)
    )
  })
}

export function playerOptions(context: SpellContext, close: boolean) {
  const players = close ? visiblePlayers(context) : participants
  return players.filter(({ id }) => context.book.met.includes(id) && cityFor(context.book, id))
}

export function showCopies(copies: Copy[]) {
  return copies.length ? copies.map(({ id }) => `${id} ${titleOf(id)}`).join(' · ') : 'aucune carte'
}

export function isImposed(copy: Copy) {
  return cardsByNumber.get(copy.id)?.category === 'specified'
}

export function isRivalImposed(copy: Copy) {
  return copy.rivalPocket ? copy.rivalPocket === 'specified' : isImposed(copy)
}

export function listOfCards(itemsOnly = false) {
  return catalogue
    .filter(({ category }) => category !== 'master' && (!itemsOnly || category !== 'spell'))
    .map(({ id, name }) => ({ id, name: `${id} · ${name}` }))
}

function moveRival({ book, target }: SpellContext, id: string) {
  if (id === '1014') {
    book.rivalMoves[target] = 'outside'
    book.tracked = book.tracked.filter((rival) => rival !== target)
    book.watched = book.watched.filter((rival) => rival !== target)
  } else {
    book.rivalMoves[target] = id === '1013' ? 'start' : (randomFrom(cities)?.id ?? 'start')
  }
}

export function defaultMove(context: SpellContext, id: string) {
  if (context.target !== 'self') moveRival(context, id)
  else if (id === '1014') context.leave()
  else context.travel(id === '1013' ? shiso : (randomFrom(randomLandings) ?? shiso))
  return id === '1014' ? 'Sortie de Greed Island.' : 'La cible est transportée.'
}

export function revealPlace(context: SpellContext) {
  const site = finds[context.target]
  if (!site) return undefined
  context.showSite(site)
  return `L’atlas affiche le repère associé à ${titleOf(context.target)}.`
}

export function faithStopsSpell(book: Book, id: string) {
  return book.equipped.includes('087') && ['1012', '1013', '1016', '1017'].includes(id)
}
