import { completeSet, owned, removeCopy, type Book } from './book'
import { cardsByNumber, titleOf } from './catalogue'

export function isRewardParcel(id: string) {
  return id === '001' || id === '002'
}

export function isRewardGalleryItem(id: string) {
  return isRewardParcel(id) || id === '084'
}

export function eligibleRewards(book: Book) {
  return owned(book).filter(
    ({ id, original }) => cardsByNumber.get(id)?.category === 'specified' && original !== '1020',
  )
}

export function toggleReward(book: Book, key: number) {
  if (book.exportKeys.includes(key)) {
    book.exportKeys = book.exportKeys.filter((chosen) => chosen !== key)
  } else if (book.exportKeys.length < 3) {
    book.exportKeys = [...book.exportKeys, key]
  }
}

export function hasCleared(book: Book) {
  return (
    book.flags.includes('souverain') ||
    (completeSet(book) &&
      book.specified.some(({ id, original }) => id === '000' && original !== '1020'))
  )
}

export function selectedRewards(book: Book) {
  return eligibleRewards(book).filter(({ key }) => book.exportKeys.includes(key))
}

export function sealCase(book: Book) {
  if (!hasCleared(book)) return false
  const chosen = selectedRewards(book)
  if (chosen.length !== 3) return false
  if (!book.flags.includes('souverain')) book.flags.push('souverain')
  book.carry = chosen.map((copy) => ({ ...copy }))
  for (const { key } of chosen) removeCopy(book, key)
  return true
}

export function openReward(book: Book, key: number) {
  const reward = book.carry.find((copy) => copy.key === key)
  if (!reward || reward.used) return ''
  if (reward.id === '1039') {
    reward.used = true
    return 'Accompagnement sur Nigg. Le sort te transporte auprès de Kaïto, comme Ging l’avait prévu.'
  }
  if (reward.original) {
    const necklace = book.carry.some(({ id, uses }) => id === '084' && uses === 1)
    if (!necklace) return 'Matérialise d’abord le Collier du Paladin.'
    reward.id = reward.original
    reward.original = undefined
    return `Le collier dissipe la transformation. ${titleOf(reward.id)} réapparaît.`
  }
  reward.uses = 1
  return `Gain · ${titleOf(reward.id)}. ${cardsByNumber.get(reward.id)?.effect ?? ''}`
}
