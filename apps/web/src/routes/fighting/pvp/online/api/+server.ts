import { fightReadingLimit } from '$lib/server/fight-reading-limit'
import { competitionHttp } from '$lib/server/competition/http'
import { clashCompetition } from '$lib/server/competition/runtime'
import type { RequestHandler } from './$types'
const handle: RequestHandler = async ({ request, getClientAddress, cookies }) =>
  competitionHttp(request, {
    service: clashCompetition,
    ip: getClientAddress(),
    fighters: (await fightReadingLimit(cookies)).fighters,
  })
export const GET = handle
export const POST = handle
