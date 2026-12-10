import type { Book } from '../book'
import type { ObjectContext } from '../objects'
import { participants } from '../locations'
import { visiblePlayers } from '../spellContext'

export function nearbyParticipants(context: ObjectContext) {
  return visiblePlayers(context).filter(({ id }) => context.book.met.includes(id))
}

export function preference(book: Book, interest: string) {
  const profiles: Record<string, string> = {
    Stratège: 'gor',
    Explorateur: 'mot',
    Combattant: 'his',
  }
  return participants.find(
    ({ id }) => id === profiles[interest] && !book.field.fields[`lien-coupé:${id}`],
  )
}

export function findTradeProduct(product: string) {
  return product === 'Paquet de sorts de Masadora'
}

export const knownInput = {
  label: 'Joueur',
  options: participants.map(({ id, name }) => ({ label: name, value: id })),
}
