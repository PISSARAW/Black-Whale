import { convert, type Book } from '../book'
import { recordQuestPrize } from './progress'

export const signs = ['Pierre', 'Feuille', 'Ciseaux'] as const
export type Sign = (typeof signs)[number]

const rivals = [
  {
    name: 'Le porteur',
    opening: ['Pierre', 'Ciseaux', 'Pierre'],
    cue: 'Il ferme souvent le poing, mais plie parfois deux doigts.',
  },
  {
    name: 'La relieuse',
    opening: ['Feuille', 'Feuille', 'Pierre'],
    cue: 'Elle ouvre souvent la main. Après deux feuilles, elle serre le poing.',
  },
  {
    name: 'Le finaliste',
    opening: ['Ciseaux', 'Pierre', 'Feuille'],
    cue: 'Ses deux doigts se tendent, puis son poing se ferme, puis sa paume s’ouvre.',
  },
] satisfies { name: string; opening: Sign[]; cue: string }[]

export function newTournament() {
  return { rival: 0, player: 0, opponent: 0, turn: 0, won: false, lost: false }
}
export type Tournament = ReturnType<typeof newTournament>

export function opponentOf(match: Tournament) {
  return rivals[match.rival]
}

export function compareSigns(move: Sign, other: Sign) {
  return (signs.indexOf(move) - signs.indexOf(other) + 3) % 3
}

export function playSeptemberRound(match: Tournament, move: Sign) {
  const rival = opponentOf(match)
  if (match.won || match.lost || !rival) return ''
  const shown = rival.opening[match.turn % rival.opening.length]!
  const score = compareSigns(move, shown)
  match.turn++
  if (score === 0) return `${rival.name} joue ${shown}. Égalité.`
  if (score === 1) match.player++
  else match.opponent++
  if (match.opponent === 2) {
    match.lost = true
    return `${rival.name} joue ${shown} et remporte le duel.`
  }
  if (match.player < 2)
    return `${rival.name} joue ${shown}. ${score === 1 ? 'Tu gagnes la manche.' : 'Manche perdue.'}`
  if (match.rival === rivals.length - 1) {
    match.won = true
    return 'Tu remportes le tournoi de septembre.'
  }
  match.rival++
  match.turn = match.player = match.opponent = 0
  return `${rival.name} joue ${shown}. Tu passes au duel suivant.`
}

export function claimSeptemberPrize(book: Book, match: Tournament, now: number) {
  if (book.outside || !match.won || match.lost) return ''
  if (book.quests['083']?.rewardKey) return 'Le prix du tournoi a déjà été converti.'
  if (!convert(book, '083', now)) return 'Le prix ne peut pas se convertir pour le moment.'
  recordQuestPrize(book, '083', { kind: 'contest', key: book.pending.at(-1)!.key })
  return '083 · Épée de vérité. Range la carte dans les 60 secondes.'
}
