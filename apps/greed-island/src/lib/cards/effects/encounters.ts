import { belowLimit, changeBalance, owned, type Book } from '../book'
import { randomFrom, reward } from '../activities'
import { day, gameTime, moment, resource } from './state'
import { cities } from '../locations'
import type { SpellContext } from '../spellContext'

export const monsters = [
  {
    id: '527',
    name: 'Géant cyclope',
    clue: 'Les cyclopes défendent leur territoire en groupe. Le corps résiste aux coups ordinaires, mais l’œil reste vulnérable.',
    response: 'Viser son œil',
    alternatives: ['Viser ses pieds', 'Crier pour le faire fuir'],
  },
  {
    id: '585',
    name: 'Cheval à bulles',
    clue: 'Ses bulles blanches éclatent au contact de l’aura et les rouges au contact de ce qui en est dépourvu.',
    response: 'Alterner Ten et Zetsu selon la couleur',
    alternatives: ['Suivre le bruit sans regarder', 'Frapper les premières bulles'],
  },
  {
    id: '598',
    name: 'Chef de la meute',
    clue: 'Les loups de la meute reviennent tant que le chef tient.',
    response: 'Identifier et vaincre le chef',
    alternatives: ['Vaincre seulement les loups subalternes', 'Ignorer la meute'],
  },
  {
    id: '673',
    name: 'Marimotchi',
    clue: 'La boule rebondit et accélère après chaque impact.',
    response: 'L’intercepter à la fin du rebond',
    alternatives: ['Lui courir derrière', 'Frapper au milieu du rebond'],
  },
  {
    id: '697',
    name: 'Lézard mélanine',
    clue: 'Les taches masquent un grain de beauté sensible sur le dos.',
    response: 'Trouver et presser le grain de beauté',
    alternatives: ['Presser une tache au hasard', 'Viser son ventre'],
  },
  {
    id: '711',
    name: 'Rat télécommande',
    clue: 'Un fil d’aura relie l’armure au rat caché. Surpris, le véritable rat perd connaissance.',
    response: 'Suivre le fil au Gyô et surprendre le rat',
    alternatives: ['Poursuivre le leurre', 'Attendre qu’il t’attaque'],
  },
]

const ranks = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'Valet', 'Dame', 'Roi', 'As']
export function dealHands() {
  const deck = ranks.flatMap((rank, index) =>
    ['♠', '♥', '♦', '♣'].map((suit) => ({ rank, suit, value: index + 2 })),
  )
  const drawn = Array.from(
    { length: 10 },
    () => deck.splice(Math.floor(Math.random() * deck.length), 1)[0],
  )
  return [drawn.slice(0, 5), drawn.slice(5)]
}

type Hand = ReturnType<typeof dealHands>[number]
export function pokerScore(hand: Hand) {
  const values = hand.map(({ value }) => value).sort((a, b) => b - a)
  const groups = [...new Set(values)].map((value) => ({
    value,
    count: values.filter((card) => card === value).length,
  }))
  groups.sort((a, b) => b.count - a.count || b.value - a.value)
  const flush = hand.every(({ suit }) => suit === hand[0].suit)
  const lowAce = values.join(',') === '14,5,4,3,2'
  const straight = lowAce || (groups.length === 5 && values[0] - values[4] === 4)
  const pattern = groups.map(({ count }) => count).join('')
  const combinations: Record<string, number> = { '41': 7, '32': 6, '311': 3, '221': 2, '2111': 1 }
  const score = flush && straight ? 8 : flush ? 5 : straight ? 4 : (combinations[pattern] ?? 0)
  return [
    score,
    ...(straight ? [lowAce ? 5 : values[0]] : groups.map(({ value }) => value)),
  ].reduce((sum, value, index) => sum + value * 16 ** (5 - index), 0)
}

export function resolvePoker(book: Book, now: number, hands: ReturnType<typeof dealHands>) {
  if (pokerScore(hands[0]) <= pokerScore(hands[1]))
    return 'Le roi du casino garde le prix. Tu peux demander une nouvelle donne.'
  if (!belowLimit(book, '043')) return 'Le prix du roi du casino est au plafond.'
  if (owned(book).some(({ id }) => id === '043')) return 'Tu détiens déjà le prix du roi du casino.'
  return reward(book, '043', now)
}

export function catchFish(book: Book, now: number, site: string) {
  const key = `pêche:${site}`
  const current = gameTime(book.field, now)
  if (Number(book.field.fields[key]) + day > current) return 'Les poissons reviennent le lendemain.'
  book.field.fields[key] = String(current)
  resource(book.field, 'fish', 1)
  moment(
    book.field,
    { date: current, label: 'Un poisson vivant a été pêché.' },
    book.equipped.includes('090'),
  )
  return 'Un poisson vivant rejoint ta réserve.'
}

export function sellResource(book: Book, metal: 'gold' | 'silver' | 'pearl') {
  const amounts = { gold: 500, silver: 1000, pearl: 1 }
  const unit = amounts[metal]
  if (!resource(book.field, metal, -unit)) return 'La réserve est insuffisante.'
  if (!changeBalance(book, 10_000)) {
    resource(book.field, metal, unit)
    return 'Libère une poche pour recevoir le billet.'
  }
  return 'Le comptoir remet un billet de 10 000 J, au tarif de cette expédition.'
}

export function keepMoving(context: Omit<SpellContext, 'copy' | 'target' | 'detail'>) {
  const { book, city, site, now } = context
  const field = book.field
  const date = Number(field.fields['errance-depuis'])
  if (!date) return ''
  const current = gameTime(field, now)
  const place = city ?? site ?? 'prairie'
  if (place !== field.fields['errance-lieu']) {
    field.fields['errance-lieu'] = place
    field.fields['errance-depuis'] = String(current)
    return ''
  }
  if (current - date < 7 * day || book.outside) return ''
  const destination = randomFrom(cities.filter(({ id }) => id !== place))!
  field.fields['errance-depuis'] = String(current)
  context.travel(destination.point)
  return `Le Rubis errant t’empêche de rester ici. Tu repars vers ${destination.name}.`
}
