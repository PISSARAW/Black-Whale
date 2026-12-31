import {
  antokiba,
  aiai,
  bunzen,
  dorias,
  lakeOverlook,
  limeiro,
  masadora,
  port,
  rockyArea,
  rubicuta,
  shiso,
  soufrabi,
} from '@black-whale/island-kit/geography'
import { activeCondition, gameTime, moment } from './effects/state'
import { offset } from '@black-whale/island-kit/placeLayout'
import { distance, walkable, type Point } from '../terrain'
import type { Book } from './book'
import { urbanWardAt } from '../urbanLayout'
import { outerGroundAt } from '../outerCityWorld'
import { advanceRivalAgenda, streetThief, visibleRivalAgenda } from './rivalAgenda'
import { quests } from './quests/catalogue'
import { roamingRivals } from './rivalCircuit'
import { banditRivalAnchor } from '../banditTraffic'
import { rockyRivalAnchor } from '../rockyCamp'

export const portTown = { id: '19', name: 'Port de sortie', point: port }
export const banditVillage = {
  id: '15',
  name: 'Village des faux bandits',
  point: banditRivalAnchor,
}
export const rockyCamp = { id: '16', name: 'Traversée rocheuse', point: rockyRivalAnchor }
export const smallLake = { id: '17', name: 'Petit lac de Masadora', point: lakeOverlook }

export const cities = [
  { id: '12', name: 'Antokiba', board: 'antokiba', point: antokiba },
  { id: '13', name: 'Rubicuta', board: 'rubicuta', point: rubicuta },
  { id: '18', name: 'Masadora', board: 'masadora', point: masadora },
  { id: '20', name: 'Bunzen', board: 'bunzen', point: bunzen },
  { id: '21', name: 'Dorias', board: 'dorias', point: dorias },
  { id: '22', name: 'Soufrabi', board: 'soufrabi', point: soufrabi },
  { id: '23', name: 'Aiai', board: 'aiai', point: aiai },
  { id: '24', name: 'Limeiro', board: 'limeiro', point: limeiro },
]

export const exchangeRivals = [
  { id: 'tsz', name: 'Tsezguerra', city: '18', inventory: ['065', '080'] },
  { id: 'barry', name: 'Barry', city: '18', inventory: ['042', '053'] },
  { id: 'rod', name: 'Rodriot', city: '18', inventory: ['024', '029'] },
  { id: 'kess', name: 'Kess', city: '18', inventory: ['085', '085'] },
]
export const exchangeSite = '62'

export function exchangeOpponent(id: string) {
  return exchangeRivals.some((rival) => rival.id === id)
}

export const participants = [
  { id: 'lat', name: 'Latarza', city: '12', inventory: ['1001', '1009', '1027', '21449'] },
  { id: 'mot', name: 'Motaricke', city: '18', inventory: ['1007', '1032', '607', '039'] },
  { id: 'gor', name: 'Goreinu', city: '22', inventory: ['1019', '1039', '1040', '052'] },
  { id: 'his', name: 'Hisoka', city: '23', inventory: ['003', '1217', '1039'] },
  { id: streetThief, name: 'Concurrent d’Antokiba', city: '12', inventory: ['1006'] },
  ...exchangeRivals,
  ...roamingRivals,
  { id: 'mael', name: 'Maël', city: '20', inventory: ['1006', '1007', '21449'] },
  { id: 'alix', name: 'Alix', city: '24', inventory: ['1006', '1003', '15979'] },
  { id: 'noe', name: 'Noé', city: portTown.id, inventory: ['1006', '1007', '15980'] },
  { id: 'lise', name: 'Lise', city: banditVillage.id, inventory: ['1003', '1007', '21449'] },
  { id: 'nils', name: 'Nils', city: rockyCamp.id, inventory: ['1003', '1007', '21449'] },
  { id: 'iris', name: 'Iris', city: smallLake.id, inventory: ['1006', '1007', '15979'] },
  { id: 'remi', name: 'Rémi', city: smallLake.id, inventory: ['1003', '1009', '21449'] },
]

export const finds: Record<string, string> = {
  ...Object.fromEntries(quests.map(({ id, steps }) => [id, steps[0].site])),
  '001': '94',
  '002': '68',
  '004': '96',
  '005': '97',
  '006': '48',
  '008': '99',
  '009': '100',
  '017': '50',
  '043': '57',
  '046': '60',
  '053': '59',
  '055': '101',
  '056': '102',
  '057': '103',
  '058': '104',
  '059': '105',
  '061': '106',
  '062': '107',
  '063': '108',
  '075': '15',
  '083': '33',
  '084': '33',
  '102': '50',
  '110': '84',
  '1217': '34',
  '21449': '16',
  '266': '54',
  '000': '85',
}

export function visit(book: Book, city: string | undefined) {
  if (!city) return
  advanceRivalAgenda(book, city)
  if (book.visited.includes(city)) return
  book.visited.push(city)
  const place = cities.find(({ id }) => id === city)
  if (place)
    moment(
      book.field,
      { date: gameTime(book.field, Date.now()), city, label: `Première visite · ${place.name}` },
      book.equipped.includes('090'),
    )
}

export function closestCity(point: Point) {
  const town = outerGroundAt(point)?.city.town ?? urbanWardAt(point)?.town
  return (
    cities.find((city) => city.id === town) ??
    cities.find((city) => distance(city.point, point) < 8)
  )
}

export function safeArrival(point: Point, bridgeOpen: boolean) {
  if (walkable(point, bridgeOpen)) return point
  for (const radius of [2, 4, 7, 10]) {
    const spots = [
      offset(point, 0, radius),
      offset(point, 0, -radius),
      offset(point, radius, 0),
      offset(point, -radius, 0),
    ]
    const available = spots.find((spot) => walkable(spot, bridgeOpen))
    if (available) return available
  }
  return shiso
}

export const randomLandings = [shiso, rockyArea, ...cities.map(({ point }) => point)]

export const materialPlaces: Record<string, string> = {
  '001': '93',
  '002': '95',
  '004': '96',
  '005': '97',
  '006': '98',
  '008': '99',
  '009': '100',
  '055': '101',
  '056': '102',
  '057': '103',
  '058': '104',
  '059': '105',
  '061': '106',
  '062': '107',
  '063': '108',
}

export function availableParticipant(book: Book, id: string, now: number) {
  return (
    visibleRivalAgenda(book, id) &&
    !book.field.fields[`lien-coupé:${id}`] &&
    !activeCondition(book.field, `grief:${id}`, gameTime(book.field, now)) &&
    !book.field.fields.isolement
  )
}
