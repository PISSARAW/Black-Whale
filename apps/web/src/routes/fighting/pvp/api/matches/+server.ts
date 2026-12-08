import { clashBody, clashThrottle, createClashLobby } from '$lib/server/clashPvpHttp'
import { fightReadingLimit } from '$lib/server/fight-reading-limit'
import type { RequestHandler } from './$types'

export const POST: RequestHandler = async ({ request, getClientAddress, cookies }) =>
  clashThrottle(`create:${getClientAddress()}`, 12) ??
  createClashLobby(
    await clashBody(request),
    request.headers.get('x-clash-profile') ?? '',
    await fightReadingLimit(cookies),
  )
