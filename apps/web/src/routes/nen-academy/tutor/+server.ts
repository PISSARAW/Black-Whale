import { json, error, type RequestHandler } from '@sveltejs/kit'
import { rateLimit } from '$lib/server/rateLimit'
import { curriculum } from '../course.server'
import { recommend } from './guide.server'
function validIndex(i: number, n: number) {
  return Number.isInteger(i) && i >= 0 && i < n
}
export const POST: RequestHandler = async (event) => {
  if (event.request.headers.get('origin') !== event.url.origin) error(403)
  if (!rateLimit('nen-tutor:' + event.getClientAddress(), 8, 60000).allowed) error(429)
  const input = await event.request.json().catch(() => null)
  if (typeof input?.query !== 'string' || input.query.length > 240) error(400)
  const { lessons } = curriculum(input.fr === true, 0)
  const roles = ['Instructor', 'Examiner', 'Analyst', 'Coach', 'Designer']
  const role = roles[input.role]
  if (typeof role !== 'string') error(400)
  const query = input.query.trim()
  const pick = await recommend(JSON.stringify({ role, query, lessons })).catch(() => null)
  const valid = pick ? validIndex(pick.index, lessons.length) : false
  const words = query
    .toLowerCase()
    .split(/[^\p{L}]+/u)
    .filter((w: string) => w.length >= 2)
  const scores = lessons.map(
    (l) => words.filter((w: string) => (l.title + ' ' + l.body).toLowerCase().includes(w)).length,
  )
  const best = Math.max(...scores)
  const fallback = best ? scores.indexOf(best) : [0, 4, 8, 6, 9][input.role]
  return json(valid ? pick : { index: fallback, source: 'Index' }, {
    headers: { 'cache-control': 'private, no-store' },
  })
}
