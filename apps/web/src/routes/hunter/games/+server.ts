import { error, json, type RequestEvent } from '@sveltejs/kit'
import { rateLimit } from '$lib/server/rateLimit'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { identity, type Input } from '$lib/games/server/common'
import { pulse } from '$lib/games/server/activity'
import { backup, save } from '$lib/games/server/backup'
import { contact, privacy, makeRoom, leave, dashboard } from '$lib/games/server/social'
import { chat, invite, answer } from '$lib/games/server/messages'
import { boards, reviews, rate, report } from '$lib/games/server/reviews'

const options = { headers: { 'cache-control': 'private, no-store', vary: 'Cookie' } }
export async function GET({ url, cookies, getClientAddress }: RequestEvent) {
  if (!rateLimit('games-read:' + getClientAddress(), 300, 60000).allowed) error(429)
  const query = url.searchParams
  const scope = query.get('scope')
  const user = await identity(cookies)
  const viewer = user ?? { limit: readSpoilerLimit(cookies) ?? null }
  if (scope === 'boards') return json(await boards(viewer), options)
  if (scope === 'reviews') return json(await reviews(viewer, query.get('game')), options)
  if (!user || user.id !== query.get('id')) error(401)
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
  join: answer,
  decline: answer,
  rate,
  unrate: rate,
  report,
}
type Action = keyof typeof actions
const limits: Partial<Record<Action, number>> = {
  request: 12,
  invite: 8,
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
  return json(await actions[action](user, input, cookies), options)
}
