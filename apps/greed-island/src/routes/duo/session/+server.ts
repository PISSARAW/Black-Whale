import { createHash } from 'node:crypto'
import { json } from '@sveltejs/kit'
import type { RequestHandler } from './$types'
import { actOnDuo, addDuoPlayer, advanceDuo, duoView, newDuo } from '$lib/server/duoGame'
import { withDuoRoom } from '$lib/server/duoStorage'
import type { DuoSlot } from '$lib/cards/duo'

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[4][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
const roomCode = /^[0-9A-F]{10}$/
const failure = (message: string, status: number) => json({ message }, { status })

export const POST: RequestHandler = async ({ request }) => {
  const input: unknown = await request.json().catch(() => undefined)
  if (!input || typeof input !== 'object' || Array.isArray(input))
    return failure('Requête invalide.', 400)
  const payload = input as Record<string, unknown>
  const { action, key, op } = payload
  if (
    typeof action !== 'string' ||
    (action !== 'sync' && (typeof op !== 'string' || !uuid.test(op)))
  )
    return failure('Action invalide.', 400)
  const entryMode = () => {
    const creating = action === 'create'
    const entering = creating || action === 'join'
    return { creating, entering }
  }
  const { creating, entering } = entryMode()
  const roomIdentifier = () => {
    const code = creating
      ? createHash('sha256')
          .update(op as string)
          .digest('hex')
          .slice(0, 10)
          .toUpperCase()
      : typeof payload.code === 'string'
        ? payload.code.trim().toUpperCase()
        : ''
    return code
  }
  const code = roomIdentifier()
  if (!roomCode.test(code)) return failure('Code de salon invalide.', 400)
  try {
    return await withDuoRoom(code, async (existing, save) => {
      const now = Date.now()
      const game = existing ?? (creating ? newDuo() : undefined)
      if (!game) return failure('Salon introuvable.', 404)
      const enterRoom = async () => {
        const name = typeof payload.name === 'string' ? payload.name.trim().slice(0, 24) : ''
        if (!name) return failure('Saisis ton nom de joueur.', 400)
        let player = game.players.find((person) => person.entry === op)
        if (!player) {
          if (game.players.length >= 2 || (creating && existing))
            return failure('Ce salon est complet.', 409)
          player = addDuoPlayer(game, name, { entry: op as string, now })
        }
        player.seen = now
        advanceDuo(game, now)
        await save(game)
        const slot = game.players.indexOf(player) as DuoSlot
        return json({ member: { code, key: player.key }, view: duoView(game, code, { slot, now }) })
      }
      if (entering) return enterRoom()
      const resumeSession = async () => {
        const slot =
          typeof key === 'string' && uuid.test(key)
            ? game.players.findIndex((person) => person.key === key)
            : -1
        if (slot !== 0 && slot !== 1) return failure('Clé de reprise invalide.', 403)
        const receipts = game.players[slot].receipts
        const previous = receipts.find((receipt) => receipt.id === op)
        const message = previous ? previous.message : actOnDuo(game, slot, { payload, now })
        if (!previous && action !== 'sync' && typeof op === 'string') {
          game.players[slot].receipts = [...receipts.slice(-31), { id: op, message }]
        }
        await save(game)
        return json({ view: duoView(game, code, { slot, now }), message })
      }
      return resumeSession()
    })
  } catch (error) {
    console.error('Greed Island · sauvegarde du salon à deux', error)
    return failure('Le classeur partagé est indisponible. Réessaie dans un instant.', 503)
  }
}
