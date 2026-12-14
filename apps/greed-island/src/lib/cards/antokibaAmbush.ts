import { distance, type Point } from '../terrain'
import { meet } from './activities'
import { owned, storageTime, type Book } from './book'
import { ambushField, ambushStage, streetThief } from './rivalAgenda'
import { startRivalTheft } from './spellAttacks'
import { presentRival } from './effects/spellManifestations'
import { participantPosition } from './effects/worldActors'
import type { CardStage } from './effects/stage'

type Scene = { book: Book; position: Point; stage?: CardStage }
const prizeField = 'antokiba:prix'

export function contestSword(book: Book) {
  const key = Number(book.field.fields[prizeField]) || book.quests['083']?.rewardKey
  const candidates = owned(book).filter(({ id, original }) => id === '083' && original !== '1020')
  return key ? candidates.find((card) => card.key === key) : candidates[0]
}

export function startAntokibaWatch(book: Book) {
  const sword = contestSword(book)
  if (!sword || ambushStage(book)) return ''
  if (book.rivalMoves.mot) return 'Motaricke est occupé ailleurs sur l’île.'
  book.field.fields[prizeField] = String(sword.key)
  book.field.fields[ambushField] = 'guet'
  meet(book, 'mot')
  meet(book, streetThief)
  return 'Motaricke et un autre concurrent surveillent le prix du concours.'
}

export function castAtAntokiba(scene: Scene) {
  const progress = ambushStage(scene.book)
  if (progress === 'guet') return incoming(scene, { id: '1007', rival: 'mot', next: '1006' })
  if (progress === '1006') return incoming(scene, { id: '1006', rival: streetThief, next: 'fin' })
  return ''
}

type Theft = { id: '1006' | '1007'; rival: string; next: string }

function incoming(scene: Scene, { id, rival, next }: Theft) {
  const { book, position } = scene
  const point = participantPosition(book, rival)
  if (!point || distance(position, point) > 3) return 'Approche-toi du concurrent sur la place.'
  if (book.hex) return 'Attends la résolution du sort en cours.'
  const cards = book.rivals[rival] ?? []
  const spell = cards.find((card) => card.id === id)
  book.field.fields[ambushField] = next
  if (!spell) return 'Le concurrent renonce. Il ne possède plus ce sort.'
  book.rivals[rival] = cards.filter(({ key }) => key !== spell.key)
  return presentRival(scene, { id, rival }, () => startRivalTheft(book, { rival, id }, Date.now()))
}

export function stolenSword(book: Book) {
  const key = Number(book.field.fields[prizeField]) || book.quests['083']?.rewardKey
  for (const id of ['mot', streetThief]) {
    const copy = book.rivals[id]?.find((card) => card.key === key)
    if (copy) return { id, copy }
  }
}

export function recoverSword({ book, position }: Scene) {
  const stolen = stolenSword(book)
  if (!stolen || book.hex) return ''
  const point = participantPosition(book, stolen.id)
  if (!point || distance(position, point) > 3) return 'Approche-toi du joueur qui tient l’épée.'
  if (book.pending.length >= 45) return 'Range d’abord une carte en main.'
  const { key, id, original, corrupt } = stolen.copy
  book.rivals[stolen.id] = book.rivals[stolen.id].filter((card) => card.key !== key)
  book.pending.push({ key, id, original, corrupt, expires: Date.now() + storageTime })
  return 'Le concurrent te rend l’Épée de vérité. Range le même exemplaire.'
}
