import { describe, expect, it, vi } from 'vitest'
import { isRoom, rooms, spot } from './rooms'
import { screenMarker } from './scene/markers'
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
  it('keeps projected room labels clear of the mobile title without dropping their anchors', () => {
    // At the entry camera on a 390 × 664 phone, the 380 px canvas projects Cinema at y = 81.25.
    const viewport = { width: 390, height: 380 }
    const cinema = { x: 0, y: 1 - (2 * 81.25) / viewport.height, z: 0.99 }
    expect(screenMarker('cinema', cinema, viewport)).toEqual({
      id: 'cinema',
      x: 195,
      y: 96,
      visible: true,
    })
    const large = screenMarker('cinema', cinema, { width: 780, height: 760 })
    expect(large).toMatchObject({ x: 390, visible: true })
    expect(large.y).toBeCloseTo(162.5)
    for (const outside of [{ y: 1 }, { y: -0.8 }, { x: -1.1 }, { z: 1.1 }, { z: -1.1 }]) {
      expect(screenMarker('cinema', { ...cinema, ...outside }, viewport).visible).toBe(false)
    }
  })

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
