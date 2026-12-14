import { changeBalance, freeCapacity, removeCopy, storageTime, type Book, type Copy } from './book'
import { cardsByNumber, titleOf } from './catalogue'
import { distance, type Point } from '../terrain'
import { availableParticipant } from './locations'
import { rivalWalkPose } from './rivalWalking'
import { presentRival } from './effects/spellManifestations'
import { startRivalTheft } from './spellAttacks'
import type { CardStage } from './effects/stage'
import { meet } from './activities'
import { currentActorPosition } from './effects/actorPositions'

export function besideRoadRival(
  book: Book,
  id: string,
  presence: { position: Point; now?: number },
) {
  const { position, now = Date.now() } = presence
  const rival = rivalWalkPose(book, id, now)?.point
  return Boolean(
    !book.outside &&
    rival &&
    availableParticipant(book, id, now) &&
    distance(position, currentActorPosition(book, id, rival)) < 3,
  )
}

export function sellToNara(book: Book, position: Point, key: number) {
  if (!besideRoadRival(book, 'nara', { position }))
    return 'Approche-toi de Nara pour conclure la vente.'
  const item = book.free.find((copy) => copy.key === key)
  const stack = book.rivals.nara
  const bill = stack?.find(({ id }) => id === '607')
  if (!item || !bill || !roadGoods(item)) return 'Cette offre a expiré.'
  if (!changeBalance(book, 10_000, -1)) return 'Libère une poche pour recevoir le billet.'
  removeCopy(book, item.key)
  book.rivals.nara = stack
    .filter(({ key }) => key !== bill.key)
    .concat({ ...item, rivalPocket: 'free' })
  return `Nara achète ${titleOf(item.id)} pour 10 000 J.`
}

export function roadGoods(copy: Copy) {
  const card = cardsByNumber.get(copy.id)
  return card?.category === 'free' && card.limit >= 12 && !['607', '25008', '711'].includes(copy.id)
}

export function barterWithSoren(
  book: Book,
  position: Point,
  exchange: { give: number; take: number },
) {
  if (!besideRoadRival(book, 'soren', { position }))
    return 'Approche-toi de Soren pour conclure l’échange.'
  const item = book.free.find(({ key }) => key === exchange.give)
  const stack = book.rivals.soren ?? []
  const offer = stack.find(({ key }) => key === exchange.take)
  if (!item || !offer || item.id === offer.id || !roadGoods(item) || !roadGoods(offer))
    return 'Cette offre a expiré.'
  removeCopy(book, item.key)
  book.free.push({ key: offer.key, id: offer.id, original: offer.original, corrupt: offer.corrupt })
  book.rivals.soren = stack
    .filter(({ key }) => key !== offer.key)
    .concat({ ...item, rivalPocket: 'free' })
  return `Soren échange ${titleOf(offer.id)} contre ${titleOf(item.id)}.`
}

export function joinNara(book: Book, position: Point) {
  if (!besideRoadRival(book, 'nara', { position })) return 'Approche-toi de Nara.'
  const stack = book.rivals.nara
  const spell = stack?.find(({ id }) => id === '1027')
  if (!spell || book.field.fields['alliance:nara'])
    return 'Nara n’a plus de sort à mettre en commun.'
  if (book.pending.length >= freeCapacity) return 'Range d’abord une carte en main.'
  meet(book, 'nara')
  book.field.fields['alliance:nara'] = 'Pistage partagé'
  book.rivals.nara = stack.filter(({ key }) => key !== spell.key)
  const { key, id, original, corrupt } = spell
  book.pending.push({ key, id, original, corrupt, expires: Date.now() + storageTime })
  return 'Nara t’invite à mettre vos renseignements en commun. Elle te confie Pistage.'
}

type RoadScene = { book: Book; position: Point; stage?: CardStage; now: number }

export function settleRoadAttack(scene: RoadScene) {
  const { book, position, now } = scene
  const life = book.rivalLife
  if (life?.phase !== 'walk' || book.hex || !besideRoadRival(book, 'soren', { position, now }))
    return ''
  const leg = String(life.round)
  const stack = book.rivals.soren ?? []
  if (stack.length >= freeCapacity) return ''
  if (
    book.field.fields['rival:embuscade'] === leg ||
    !book.free.some((copy) => !book.protectedKeys.includes(copy.key))
  )
    return ''
  const spell = stack.find(({ id }) => id === '1006')
  if (!spell) return ''
  book.field.fields['rival:embuscade'] = leg
  book.rivals.soren = stack.filter(({ key }) => key !== spell.key)
  meet(book, 'soren')
  return presentRival(scene, { id: spell.id, rival: 'soren' }, () =>
    startRivalTheft(book, { id: '1006', rival: 'soren' }, now),
  )
}
