import { json } from '@sveltejs/kit'
import type { RequestHandler } from './$types'
import {
  answerCompetition,
  competitionView,
  maxRoomPlayers,
  updateCollection,
  type Room,
} from '$lib/cards/competition'
import { leaveRazor, moveRazor, newRazor, razorView, wonRazor } from '$lib/cards/roomRazor'
import { newEntry } from '$lib/cards/quiz'

const rooms = new Map<string, Room>()
const roomLifetime = 6 * 60 * 60_000

export const POST: RequestHandler = async ({ request }) => {
  const body: unknown = await request.json().catch(() => undefined)
  if (!body || typeof body !== 'object' || !('action' in body))
    return json({ message: 'Requête invalide.' }, { status: 400 })
  const { action, code, player, name, cards, index, option, move, revision, value, target } =
    body as Record<string, unknown>
  const now = Date.now()
  for (const [key, room] of rooms) {
    if (now - room.touched > roomLifetime) rooms.delete(key)
  }
  if (
    typeof action !== 'string' ||
    !['create', 'join', 'status', 'answer', 'leave', 'razor'].includes(action)
  )
    return json({ message: 'Action inconnue.' }, { status: 400 })
  let key = typeof code === 'string' ? code : ''
  let identity = typeof player === 'string' ? player : ''
  if (action === 'create' || action === 'join') {
    const display = typeof name === 'string' ? name.trim().slice(0, 24) : ''
    if (!display) return json({ message: 'Saisis un nom de joueur.' }, { status: 400 })
    if (action === 'create') {
      if (rooms.size >= 500) return json({ message: 'Les salons sont complets.' }, { status: 503 })
      do {
        key = crypto.randomUUID().slice(0, 8).toUpperCase()
      } while (rooms.has(key))
      rooms.set(key, { players: new Map(), touched: now })
    }
    const room = rooms.get(key)
    if (!room) return json({ message: 'Salon introuvable.' }, { status: 404 })
    if (room.startsAt !== undefined && now >= room.startsAt)
      return json({ message: 'Le quiz de ce salon a déjà commencé.' }, { status: 409 })
    if (room.players.size >= maxRoomPlayers)
      return json({ message: 'Ce salon est complet.' }, { status: 409 })
    identity = crypto.randomUUID()
    room.players.set(identity, { name: display, cards: 0, entry: newEntry() })
  }
  const room = rooms.get(key)
  const member = room?.players.get(identity)
  if (!room || !member) return json({ message: 'Salon ou joueur introuvable.' }, { status: 404 })
  if (action === 'leave') {
    const razorCleared = wonRazor(room.razor, identity)
    if (room.razor) leaveRazor(room.razor, identity, now)
    if (room.startsAt === undefined) room.players.delete(identity)
    if (!room.players.size) rooms.delete(key)
    return json({ razorCleared })
  }
  if (action === 'razor') {
    room.touched = now
    const round = (room.razor ??= newRazor(now))
    if (
      move !== 'status' &&
      !moveRazor(round, identity, member.name, { move, revision, value, target }, now)
    )
      return json(
        {
          message: 'Cette action est indisponible. Le terrain a été actualisé.',
          round: razorView(round, identity, now),
        },
        { status: 409 },
      )
    return json({ round: razorView(round, identity, now) })
  }
  if (
    action === 'answer' &&
    (typeof index !== 'number' ||
      typeof option !== 'number' ||
      !answerCompetition(room, identity, index, option, now))
  )
    return json({ message: 'Cette réponse est hors délai ou déjà enregistrée.' }, { status: 409 })
  room.touched = now
  if (typeof cards === 'number') {
    updateCollection(room, identity, cards, now)
    if (room.startsAt === undefined) {
      for (const [other, member] of room.players) {
        if (member.cards === 99) updateCollection(room, other, member.cards, now)
      }
    }
  }
  return json(competitionView(room, key, identity, now))
}
