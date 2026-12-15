import { wonRazor, type RoomRazor } from './roomRazor'
import {
  announcementDelay,
  compareEntries,
  newEntry,
  questionDuration,
  quizQuestion,
  quizSize,
  recordAnswer,
} from './quiz'

export const maxRoomPlayers = 30
export type CompetitionView = {
  code: string
  player: string
  startsAt?: number
  endsAt?: number
  question?: { index: number; text: string; options: string[]; answered: boolean }
  ranking: { name: string; cards: number; score?: number; self: boolean }[]
  winner?: string
  won: boolean
  razorCleared: boolean
  now: number
}

type Player = { name: string; cards: number; entry: ReturnType<typeof newEntry> }
export type Room = {
  players: Map<string, Player>
  startsAt?: number
  touched: number
  razor?: RoomRazor
}

export function competitionView(
  room: Room,
  code: string,
  { player, now }: { player: string; now: number },
): CompetitionView {
  const roundTiming = () => {
    const startsAt = room.startsAt
    const endsAt = startsAt === undefined ? undefined : startsAt + quizSize * questionDuration
    const finished = endsAt !== undefined && now >= endsAt
    const index = startsAt === undefined ? -1 : Math.floor((now - startsAt) / questionDuration)
    return { startsAt, endsAt, finished, index }
  }
  const { startsAt, endsAt, finished, index } = roundTiming()
  const players = [...room.players]
  const ranked = players
    .filter(([, person]) => person.entry.answered > 0)
    .sort(([, a], [, b]) => compareEntries(a.entry, b.entry))
  const winner = finished && ranked[0]?.[1].entry.score > 0 ? ranked[0] : undefined
  const current = index >= 0 && index < quizSize ? quizQuestion(index) : undefined

  return {
    code,
    player,
    startsAt,
    endsAt,
    now,
    question: current && {
      index,
      text: current.text,
      options: current.options,
      answered: room.players.get(player)!.entry.last === index,
    },
    ranking: (finished
      ? [...ranked, ...players.filter(([, person]) => !person.entry.answered)]
      : players.sort(([, a], [, b]) => b.cards - a.cards)
    ).map(([id, person]) => ({
      name: person.name,
      cards: person.cards,
      score: finished ? person.entry.score : undefined,
      self: id === player,
    })),
    winner: winner?.[1].name,
    won: winner?.[0] === player,
    razorCleared: wonRazor(room.razor, player),
  }
}

export function updateCollection(
  room: Room,
  player: string,
  { count, now }: { count: number; now: number },
) {
  const member = room.players.get(player)
  if (!member || !Number.isInteger(count) || count < 0 || count > 99) return
  member.cards = count
  if (count === 99 && room.players.size >= 2 && room.startsAt === undefined)
    room.startsAt = now + announcementDelay
}

export function answerCompetition(
  room: Room,
  player: string,
  { index, option, now }: { index: number; option: number; now: number },
) {
  const member = room.players.get(player)
  if (
    !member ||
    room.startsAt === undefined ||
    now < room.startsAt ||
    index !== Math.floor((now - room.startsAt) / questionDuration)
  )
    return false
  return recordAnswer(member.entry, index, { option, elapsed: now - room.startsAt })
}
