import { error, json, type RequestEvent } from '@sveltejs/kit'
import { concurrent } from '$lib/games/server/coalesce'
import { rateLimit } from '$lib/server/rateLimit'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { identity, type Identity, type Input } from '$lib/games/server/common'
import { book, record, rarity } from '$lib/games/server/awards'
import { customize } from '$lib/games/server/cards'
import { signal, stream } from '$lib/games/server/radio'
import { pulse } from '$lib/games/server/activity'
import { backup, save } from '$lib/games/server/backup'
import { contact, privacy, makeRoom, leave, dashboard } from '$lib/games/server/social'
import { chat, invite, answer, offer, claim } from '$lib/games/server/messages'
import { boards, reviews, rate, report } from '$lib/games/server/reviews'

const distribution = concurrent(rarity)
const publicBoards = concurrent((limit) => boards({ limit }))
const options = { headers: { 'cache-control': 'private, no-store', vary: 'Cookie' } }
export async function GET({ url, cookies, getClientAddress, request }: RequestEvent) {
  if (!rateLimit('games-read:' + getClientAddress(), 300, 60000).allowed) error(429)
  const query = url.searchParams
  const scope = query.get('scope')
  const user = await identity(cookies)
  const viewer = user ?? { limit: readSpoilerLimit(cookies) ?? null }
  if (scope === 'rarity') return json(await distribution(viewer.limit), options)
  if (scope === 'boards')
    return json(await (user ? boards(user) : publicBoards(viewer.limit)), options)
  if (scope === 'reviews') return json(await reviews(viewer, query.get('game')), options)
  if (!user || user.id !== query.get('id')) error(401)
  return personal(user, scope, request)
}
async function personal(user: Identity, scope: string | null, request: Request) {
  if (scope === 'events') return stream(user.code, request)
  if (scope === 'book') return json(await book(user), options)
  if (scope === 'backup') return json(await backup(user), options)
  if (scope === 'dashboard') return json(await dashboard(user), options)
  error(400)
}

async function parse(request: Request): Promise<Input> {
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') error(415)
  const raw = await request.text()
  if (Buffer.byteLength(raw) > 440000) error(413)
  try {
    const body = JSON.parse(raw)
    if (body && typeof body.action === 'string') return body
  } catch {
    error(400)
  }
  error(400)
}
const actions = {
  customize,
  record,
  pulse,
  save,
  request: contact,
  remove: contact,
  accept: contact,
  block: contact,
  privacy,
  makeRoom,
  leave,
  thread: chat,
  post: chat,
  invite,
  offer,
  claim,
  join: answer,
  decline: answer,
  rate,
  unrate: rate,
  report,
}
type Action = keyof typeof actions
const limits: Partial<Record<Action, number>> = {
  record: 20,
  customize: 10,
  request: 12,
  invite: 8,
  offer: 8,
  claim: 15,
  report: 15,
  post: 40,
  rate: 15,
  makeRoom: 8,
}
export async function POST({ request, url, cookies, getClientAddress }: RequestEvent) {
  if (request.headers.get('origin') !== url.origin) error(403)
  if (!rateLimit('games-write:' + getClientAddress(), 200, 60000).allowed) error(429)
  const input = await parse(request)
  const action = input.action as Action
  if (!Object.hasOwn(actions, action)) error(400)
  const user = await identity(cookies, action === 'pulse' ? input.id : undefined)
  if (!user || user.id !== input.id) error(401)
  if (!rateLimit('games:' + action + ':' + user.code, limits[action] ?? 90, 60000).allowed)
    error(429)
  const result = await actions[action](user, input, cookies)
  await signal(user.code, input).catch(() => undefined)
  return json(result, options)
}
