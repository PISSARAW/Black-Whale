import {
  belowLimit,
  changeBalance,
  convert,
  freeCapacity,
  owned,
  removeCopy,
  type Book,
} from '../book'
import { imposed, titleOf } from '../catalogue'
import { resource } from '../effects/state'

export const tradeShops = ['39', '52']
export const customerMinimum = 50
export const regularPrice = 5_000
export const supplies = [
  { id: 'food', label: 'Une ration', price: 100 },
  { id: 'fuel', label: 'Un litre de carburant', price: 100 },
]
export const regularCards = imposed.filter(({ rank }) => rank === 'B')

export function purchaseCount(book: Book, site: string) {
  return book.shopPurchases[site] ?? 0
}

export function buySupply(book: Book, site: string, id: string) {
  const product = supplies.find((supply) => supply.id === id)
  if (book.outside || !tradeShops.includes(site) || !product) return ''
  if (!changeBalance(book, -product.price))
    return 'Il faut assez de Jenny et de place pour la monnaie rendue.'
  resource(book.field, product.id, 1)
  const previous = purchaseCount(book, site)
  book.shopPurchases[site] = Math.min(customerMinimum, previous + 1)
  return previous === customerMinimum - 1
    ? 'Le marchand te reconnaît comme habitué et te propose les cartes de rang B.'
    : `${product.label} dans tes réserves.`
}

export function buyRankB(book: Book, site: string, { id, now }: { id: string; now: number }) {
  if (book.outside || !tradeShops.includes(site)) return ''
  if (purchaseCount(book, site) < customerMinimum) return 'Il faut 50 achats dans ce même comptoir.'
  if (!regularCards.some((card) => card.id === id))
    return 'Le comptoir propose les imposées de rang B.'
  if (!belowLimit(book, id) || book.pending.length >= freeCapacity)
    return 'Conversion impossible. Vérifie le plafond et les cartes en main.'
  if (!changeBalance(book, -regularPrice))
    return 'Il faut assez de Jenny et de place pour la monnaie rendue.'
  convert(book, id, now)
  return `${id} · ${titleOf(id)}. Range la carte dans les 60 secondes.`
}

const exchangeGroup = ['001', '005', '051']

export function tradeRareCards(book: Book, receiveJade: boolean, now: number) {
  if (book.outside) return ''
  const give = receiveJade ? exchangeGroup : ['073']
  const take = receiveJade ? ['073'] : exchangeGroup
  const offered = give.map((id) =>
    owned(book).find((copy) => copy.id === id && copy.original !== '1020'),
  )
  if (offered.some((copy) => !copy))
    return `Il faut les cartes authentiques suivantes · ${give.join(', ')}.`
  if (book.pending.length + take.length > freeCapacity || take.some((id) => !belowLimit(book, id)))
    return 'Les cartes de l’échange ne peuvent pas toutes être converties.'
  for (const id of take) convert(book, id, now)
  for (const copy of offered) removeCopy(book, copy!.key)
  return `Échange conclu · ${take.map(titleOf).join(', ')}. Range les cartes en main.`
}
