import { drawSpellPack, randomFrom } from './activities'
import { allocate, freeCapacity, type Book, type Copy } from './book'
import { cardsByNumber, titleOf } from './catalogue'
import { rivalTheftCandidates } from './spellAttacks'
import { roamingRivals } from './rivalCircuit'
import { compareSigns, signs } from './quests/september'

function replaceCopy(stack: Copy[], surrendered: Copy, received: Copy) {
  return stack.filter(({ key }) => key !== surrendered.key).concat(received)
}

function unwantedObjects(book: Book, id: string, partner: string) {
  const wants = new Set(book.rivals[partner].map(({ id }) => id))
  return book.rivals[id].filter((copy) => {
    const card = cardsByNumber.get(copy.id)
    return card?.category === 'free' && card.limit >= 12 && copy.id !== '607' && !wants.has(copy.id)
  })
}

export function exchangeBetweenRivals(book: Book) {
  const [a, b] = roamingRivals
  const offered = randomFrom(unwantedObjects(book, a.id, b.id))
  const received = randomFrom(unwantedObjects(book, b.id, a.id))
  if (!offered || !received) return
  book.rivals[a.id] = replaceCopy(book.rivals[a.id], offered, received)
  book.rivals[b.id] = replaceCopy(book.rivals[b.id], received, offered)
  return `${a.name} échange ${titleOf(offered.id)} contre ${titleOf(received.id)}, une carte de ${b.name}.`
}

function takeCard(book: Book, from: string, { to, spell }: { to: string; spell: string }) {
  const target = randomFrom(rivalTheftCandidates(book.rivals[from], spell))
  if (!target) return 'Les poches visées sont vides.'
  if (book.rivals[to].length >= freeCapacity) return 'Le classeur du vainqueur est plein.'
  book.rivals[from] = book.rivals[from].filter(({ key }) => key !== target.key)
  book.rivals[to].push(target)
  return `${titleOf(target.id)} change de classeur.`
}

export function faceOffBetweenRivals(book: Book, round: number) {
  const side = (round - 1) % roamingRivals.length
  const [a, b] = [roamingRivals[side], roamingRivals[1 - side]]
  const spell = book.rivals[a.id].find(({ id }) => id === '1006' || id === '1007')
  if (!spell) return wagerAtJanken(book, a, b)
  book.rivals[a.id] = book.rivals[a.id].filter(({ key }) => key !== spell.key)
  const intro = `${a.name} lance ${titleOf(spell.id)} sur ${b.name}.`
  const reaction = book.rivals[b.id].find(({ id }) => id === '1003' || id === '1004')
  if (!reaction) return `${intro} ${takeCard(book, b.id, { to: a.id, spell: spell.id })}`
  book.rivals[b.id] = book.rivals[b.id].filter(({ key }) => key !== reaction.key)
  if (reaction.id === '1003') return `${intro} ${b.name} bloque le sort avec Mur défensif.`
  return `${intro} ${b.name} répond avec Réflexion. ${takeCard(book, a.id, { to: b.id, spell: spell.id })}`
}

function wagerAtJanken(
  book: Book,
  a: (typeof roamingRivals)[number],
  b: (typeof roamingRivals)[number],
) {
  const first = randomFrom(signs)!
  const second = randomFrom(signs)!
  const result = compareSigns(first, second)
  if (!result) return `${a.name} et ${b.name} font égalité au pierre-feuille-ciseaux.`
  const [winner, loser] = result === 1 ? [a, b] : [b, a]
  const stake = randomFrom(unwantedObjects(book, loser.id, winner.id))
  const line = `${winner.name} bat ${loser.name} au pierre-feuille-ciseaux.`
  if (!stake || book.rivals[winner.id].length >= freeCapacity) return line
  book.rivals[loser.id] = book.rivals[loser.id].filter(({ key }) => key !== stake.key)
  book.rivals[winner.id].push(stake)
  return `${line} ${titleOf(stake.id)} change de classeur.`
}

export function shopForRival(book: Book, id: string) {
  const stack = book.rivals[id]
  const note = stack.find((card) => card.id === '607')
  if (!note || stack.length > 42) return
  const pack = drawSpellPack(book)
  if (!pack) return
  book.rivals[id] = stack
    .filter(({ key }) => key !== note.key)
    .concat(pack.map((card) => allocate(book, card)))
  return pack.map(titleOf).join(', ')
}
