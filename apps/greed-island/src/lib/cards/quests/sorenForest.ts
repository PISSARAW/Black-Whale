import {
  createNenTechniqueState,
  nenDefenceFactor,
  transitionNen,
  type NenTechniqueAction,
} from '../../../../../../packages/nen-engine/src/techniques'
import { nextBiscuitLesson } from '../../biscuitTraining'
import { allocate, belowLimit, owned, putCopy, removeCopy, type Book } from '../book'
import { titleOf } from '../catalogue'
import { questsById } from './catalogue'

export const forestCard = '001'
const forest = questsById.get(forestCard)!
const garden = forest.steps.at(-1)!.site
const prizeField = 'soren:forêt:exemplaire'
const duelField = 'soren:forêt:duel'
const reserve = 70
const tradeCards = ['527', '585', '673', '697', '711']

export function forestLead(book: Book) {
  // The Soufrabi Emission lesson belongs later in the story. The common course ends at Transformation.
  if (book.outside || nextBiscuitLesson(book, 'biscuit-krueger')) return
  const progress = book.quests[forestCard]
  const material = book.material.filter(({ expired, used }) => !expired && !used)
  if (
    progress?.rewardKey ||
    [...owned(book), ...book.pending, ...material].some(
      ({ id, original }) => id === forestCard && original !== '1020',
    )
  )
    return
  return forest.steps[progress?.index ?? 0]?.site
}

export function forestChallengeAt(book: Book, site: string) {
  return (
    site === garden &&
    forestLead(book) === site &&
    book.quests[forestCard]?.index === forest.steps.length - 1
  )
}

function sorenPockets(book: Book) {
  return book.rivals.soren ?? []
}

export function forestStake(book: Book) {
  const key = Number(book.field.fields[prizeField])
  return sorenPockets(book).find(
    (copy) => copy.id === forestCard && copy.original !== '1020' && copy.key === key,
  )
}

export function forestTradeOffers(book: Book) {
  const pockets = sorenPockets(book)
  return book.free.filter(
    ({ id, original }) =>
      tradeCards.includes(id) &&
      original !== '1020' &&
      !pockets.some((copy) => copy.id === id && copy.original !== '1020'),
  )
}

export function meetSorenAtGarden(book: Book, site: string) {
  if (!forestChallengeAt(book, site)) return ''
  if (forestStake(book)) return 'Soren tient toujours la Parcelle de forêt dans son classeur.'
  if (book.field.fields[prizeField])
    return 'Soren ne détient plus cet exemplaire. Suis sa trace ou cherche un autre exemplaire de la 001.'
  const pockets = sorenPockets(book)
  const held = pockets.find(({ id, original }) => id === forestCard && original !== '1020')
  if (!held && !belowLimit(book, forestCard)) {
    return 'Le plafond de la 001 est atteint. Il faut retrouver un exemplaire déjà en circulation.'
  }
  const prize = held ?? { ...allocate(book, forestCard), rivalPocket: 'specified' as const }
  if (!held) book.rivals.soren = [...pockets, prize]
  book.field.fields[prizeField] = String(prize.key)
  if (!book.met.includes('soren')) book.met.push('soren')
  return held
    ? 'Soren te montre un exemplaire authentique de la 001 dans son classeur.'
    : 'Soren t’a devancé au seuil et a rangé la 001. Il accepte de la céder contre une créature utile, ou de la mettre en jeu dans un duel.'
}

function takeForestStake(book: Book, site: string, offeredKey?: number) {
  if (!forestChallengeAt(book, site)) return ''
  const prize = forestStake(book)
  if (!prize) return 'La carte ne se trouve plus dans le classeur de Soren.'
  const offered =
    offeredKey === undefined
      ? undefined
      : forestTradeOffers(book).find(({ key }) => key === offeredKey)
  if (offeredKey !== undefined && !offered)
    return 'Choisis une carte de créature que Soren recherche dans tes poches libres.'
  const { key, id, original, corrupt } = prize
  const copy = { key, id, original, corrupt }
  const specifiedOccupied = book.specified.some(({ id }) => id === forestCard)
  if (specifiedOccupied) {
    return 'Libère la poche imposée 001 avant de prendre la carte de Soren.'
  }
  if (!putCopy(book, copy, 'specified')) return 'La poche imposée 001 est indisponible.'
  const pockets = sorenPockets(book).filter((card) => card.key !== key)
  if (offered) {
    removeCopy(book, offered.key)
    pockets.push({ ...offered, rivalPocket: 'free' })
  }
  book.rivals.soren = pockets
  book.quests[forestCard] = { index: forest.steps.length, rewardKey: key }
  delete book.field.fields[duelField]
  return offered
    ? `Marché conclu. Soren prend ${titleOf(offered.id)}. Son exemplaire de la 001 est dans ta poche imposée.`
    : 'Soren honore le pari. Son exemplaire de la 001 est dans ta poche imposée.'
}

export function barterForestStake(book: Book, site: string, key: number) {
  return takeForestStake(book, site, key)
}

export const sorenExchanges = [
  'Soren masque son premier assaut derrière une feinte. Garde assez d’aura sur le poing et le tronc.',
  'Soren concentre son prochain coup sur ton bras droit. Déplace l’aura au moment de la parade.',
  'Soren ramène sa garde trop tard. Tu as une ouverture pour riposter avec le poing droit.',
] as const

export function forestDuel(book: Book) {
  const saved = book.field.fields[duelField]
  if (!saved) return
  const [exchange, aura] = saved.split(':').map(Number)
  if (
    Number.isInteger(exchange) &&
    exchange >= 0 &&
    exchange <= sorenExchanges.length &&
    Number.isInteger(aura) &&
    aura >= 0 &&
    aura <= reserve
  )
    return { exchange, aura }
}

export function startForestDuel(book: Book, site: string) {
  if (!forestChallengeAt(book, site) || !forestStake(book) || forestDuel(book)) return ''
  book.field.fields[duelField] = `0:${reserve}`
  return 'Soren accepte un duel au premier coup net. Il s’engage à céder la 001 si tu l’emportes.'
}

export const forestMoves = { ken: 28, ryu: 12, ko: 20 } as const
export type ForestMove = keyof typeof forestMoves

export function playForestExchange(
  book: Book,
  site: string,
  { move, share }: { move: ForestMove; share: number },
) {
  if (!forestChallengeAt(book, site) || !forestStake(book)) return ''
  const duel = forestDuel(book)
  if (!duel || duel.exchange >= sorenExchanges.length) return ''
  const cost = forestMoves[move]
  if (!Number.isFinite(cost) || !Number.isInteger(share) || share < 0 || share > 100) return ''
  if (duel.aura < cost) {
    delete book.field.fields[duelField]
    return 'Ton aura ne suffit plus. Soren garde la carte. Tu peux reprendre le duel ou revenir au troc.'
  }
  const resolveExchange = () => {
    type Zone = 'rightArm' | 'torso'
    const controls: Record<ForestMove, NenTechniqueAction<Zone>> = {
      ken: { type: 'KEN', on: true },
      ryu: { type: 'RYU', distribution: { rightArm: share, torso: 100 - share } },
      ko: { type: 'KO', zone: 'rightArm' },
    }
    const { state } = transitionNen(createNenTechniqueState<Zone>(), controls[move])
    const arm = nenDefenceFactor(state, 'rightArm')
    const torso = nenDefenceFactor(state, 'torso')
    const success =
      duel.exchange === 0
        ? Math.min(arm, torso) >= 0.9
        : duel.exchange === 1
          ? arm >= 0.88 && move !== 'ko'
          : state.ko === 'rightArm'
    if (!success) {
      delete book.field.fields[duelField]
      return duel.exchange === 2
        ? 'L’ouverture se referme. Soren garde la carte et accepte une revanche.'
        : 'Ta garde laisse passer le coup. Soren garde la carte et accepte une revanche.'
    }
    const next = duel.exchange + 1
    book.field.fields[duelField] = `${next}:${duel.aura - cost}`
    return next === sorenExchanges.length
      ? 'Ton Kô touche avant que Soren ne referme sa garde. Il te tend la 001.'
      : 'Tu tiens l’échange. Lis le prochain mouvement de Soren.'
  }
  return resolveExchange()
}

export function claimForestDuel(book: Book, site: string) {
  if (forestDuel(book)?.exchange !== sorenExchanges.length) return ''
  return takeForestStake(book, site)
}
