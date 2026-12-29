import { describe, expect, it, vi } from 'vitest'
import { isRoom, rooms, spot } from './rooms'
import { message } from './posts.server'

vi.mock('$lib/server/db', () => ({ prisma: {} }))

function form(fields: Record<string, string> = {}) {
  const values = new FormData()
  for (const [k, v] of Object.entries({
    room: 'cinema',
    chapter: '390',
    body: '  Rencontre au cinéma  ',
    ...fields,
  }))
    values.set(k, v)
  return values
}

describe('community lounge', () => {
  it('places each destination inside the walkable area and outside other triggers', () => {
    const positions = rooms.map((r) => spot(r.id))
    for (const [i, p] of positions.entries()) {
      expect(Math.hypot(p.x, p.z)).toBeLessThan(7.92)
      for (const q of positions.slice(i + 1))
        expect(Math.hypot(p.x - q.x, p.z - q.z)).toBeGreaterThan(3.28)
    }
    expect(isRoom('constructor')).toBe(false)
    expect(isRoom('forum')).toBe(true)
  })
  it('preserves the chapter boundary and takes the meeting time in UTC', () => {
    const date = new Date(Date.now() + 86400000)
    expect(message(form({ startsAt: date.toISOString() }), 390)).toEqual({
      room: 'cinema',
      chapter: 390,
      body: 'Rencontre au cinéma',
      startsAt: date,
    })
    expect(() => message(form(), 380)).toThrow(expect.objectContaining({ status: 409 }))
  })
  it.each<Record<string, string>>([
    { body: '   ' },
    { body: 'a'.repeat(1001) },
    { body: 'a\u202Eb' },
    { room: 'unknown' },
    { startsAt: 'invalid' },
    { startsAt: '2000-01-01' },
    { startsAt: new Date(Date.now() + 367 * 86400000).toISOString() },
  ])('rejects invalid posts %#', (fields) => {
    expect(() => message(form(fields), 390)).toThrow(expect.objectContaining({ status: 400 }))
  })
})
