import type { Book } from './cards/book'

export function clearIslandEffects(book: Book) {
  book.outside = true
  book.contact = undefined
  book.guards.eye = false
  book.hex = undefined
  book.luck = undefined
}

export function recordVillageDeparture(book: Book, id?: string) {
  if (
    id === '15' &&
    book.flags.includes('aide-village') &&
    !book.flags.includes('retour-village')
  ) {
    book.flags.push('retour-village')
  }
}

export function blocksSectorVisit(
  id: string,
  { bridgeOpen, invited, passage }: { bridgeOpen: boolean; invited: boolean; passage?: string },
) {
  return ['85', '87'].includes(id) && !bridgeOpen && !invited && passage !== id
}
