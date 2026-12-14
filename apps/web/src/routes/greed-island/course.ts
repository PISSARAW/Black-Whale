export const calendarContests = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'october',
  'november',
  'december',
] as const

export type CalendarContest = (typeof calendarContests)[number]

export function isCalendarContest(value: unknown): value is CalendarContest {
  return calendarContests.some((contest) => contest === value)
}

export type PlayableContest = CalendarContest | 'september'

export const waypoints = {
  reception: 0,
  town: 65,
  square: 80,
  forest: 96,
  badlands: 120,
  masadoraGate: 150,
  masadora: 168,
} as const

export function islandPlace(distance: number) {
  if (distance >= waypoints.masadoraGate) return 'Masadora'
  if (distance >= waypoints.badlands) return 'Passage rocheux'
  if (distance >= waypoints.forest) return 'Forêt'
  if (distance > waypoints.square) return 'Route de Masadora'
  if (distance === waypoints.square) return 'Place du tournoi'
  if (distance >= waypoints.town - 7) return 'Antokiba'
  return distance >= 12 ? 'Plaine du départ' : 'Accueil d’Eta'
}

export const gestures = ['Pierre', 'Feuille', 'Ciseaux'] as const
export type Gesture = (typeof gestures)[number]

const beats: Record<Gesture, Gesture> = {
  Pierre: 'Ciseaux',
  Feuille: 'Pierre',
  Ciseaux: 'Feuille',
}

export const opponents: { name: string; gesture: Gesture; tell: string }[] = [
  { name: 'Un concurrent', gesture: 'Pierre', tell: 'Son poing reste fermé.' },
  { name: 'Une habituée', gesture: 'Feuille', tell: 'Tous ses doigts se déplient.' },
  {
    name: 'Gon',
    gesture: 'Ciseaux',
    tell: 'Il regarde ta main droite. Deux doigts se détachent de son poing.',
  },
]

export function result(player: Gesture, opponent: Gesture) {
  if (player === opponent) return 'draw'
  return beats[player] === opponent ? 'win' : 'loss'
}
