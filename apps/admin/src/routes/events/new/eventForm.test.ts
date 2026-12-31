import { describe, expect, it, vi } from 'vitest'
import type { Prisma } from '@black-whale/database'
import { parseEventForm } from './eventForm'
import { createEvent, missingReference } from './events.server'

function submission(overrides: Record<string, string> = {}) {
  const values = {
    chapterId: 'chapter-1',
    sequence: '3',
    title: 'The meeting',
    summary: 'The party arrives.',
    ...overrides,
  }
  const input = new FormData()
  for (const [key, value] of Object.entries(values)) input.set(key, value)
  return parseEventForm(input)
}

function flashback() {
  const form = submission({
    temporalMode: 'flashback',
    occursBeforeEventId: 'arrival',
    occurredAtLabel: '  Earlier  ',
    characterId: 'guide',
    locationId: 'bridge',
    precision: 'EXACT_ROOM',
    certainty: 'CONFIRMED',
  })
  if ('error' in form) throw new Error(form.error)
  return form
}

function transaction() {
  const present = () => vi.fn().mockResolvedValue({ id: 'existing' })
  const narrativeEvent = {
    findUnique: present(),
    create: vi.fn().mockResolvedValue({ id: 'meeting' }),
    findMany: vi.fn().mockResolvedValue([
      { id: 'arrival', ordinal: 1 },
      { id: 'boarding', ordinal: 0 },
    ]),
    updateMany: vi.fn(),
    update: vi.fn(),
  }
  const presence = {
    findMany: vi.fn().mockResolvedValue([
      { id: 'after', fromEventId: 'arrival', fromEvent: { ordinal: 2 } },
      { id: 'before', fromEventId: 'boarding', fromEvent: { ordinal: 0 } },
    ]),
    update: vi.fn(),
    create: vi.fn(),
  }
  const tables = {
    chapter: { findUnique: present() },
    narrativeEvent,
    character: { findUnique: present() },
    location: { findUnique: present() },
    body: { findFirst: vi.fn().mockResolvedValue({ id: 'body-1' }) },
    presence,
  }
  return { db: tables as unknown as Prisma.TransactionClient, tables }
}

describe('Event creation', () => {
  it('accepts a positive sequence without requiring a movement or anchor', () => {
    expect(submission({ sequence: '1' })).toMatchObject({
      event: { sequence: 1, isFlashback: false, occurredAtLabel: null },
      consequence: null,
      occursBeforeEventId: null,
    })
  })

  it('rejects missing, fractional, malformed and out-of-range sequence numbers', () => {
    for (const sequence of ['', '0', '-1', '3.5', '12text', '2147483648']) {
      expect(submission({ sequence }), sequence).toHaveProperty('error')
    }
  })

  it('requires a chronological anchor for a flashback', () => {
    expect(submission({ temporalMode: 'flashback' })).toEqual({
      error: 'A flashback must be placed before a known event.',
    })
    expect(flashback().event.occurredAtLabel).toBe('Earlier')
  })

  it('rejects a missing reference before recording any event', async () => {
    const { db, tables } = transaction()
    tables.location.findUnique.mockResolvedValue(null)
    await expect(missingReference(db, flashback())).resolves.toBe(
      'Unknown location for the consequence.',
    )
    expect(tables.narrativeEvent.create).not.toHaveBeenCalled()
  })

  it('inserts a flashback between two events and splits the corresponding presence', async () => {
    const { db, tables } = transaction()
    const form = flashback()
    await createEvent(db, form)
    const { narrativeEvent, presence } = tables
    expect(narrativeEvent.create).toHaveBeenCalledWith({
      data: form.event,
      include: { chapter: true },
    })
    expect(narrativeEvent.updateMany).toHaveBeenCalledWith({ data: { ordinal: null } })
    expect(narrativeEvent.update.mock.calls).toEqual(
      ['boarding', 'meeting', 'arrival'].map((id, ordinal) => [
        { where: { id }, data: { ordinal } },
      ]),
    )
    expect(presence.update).toHaveBeenCalledWith({
      where: { id: 'before' },
      data: { untilEventId: 'meeting' },
    })
    expect(presence.create).toHaveBeenCalledWith({
      data: {
        entityId: 'body-1',
        entityType: 'BODY',
        fromEventId: 'meeting',
        untilEventId: 'arrival',
        locationId: 'bridge',
        precision: 'EXACT_ROOM',
        certainty: 'CONFIRMED',
      },
    })
  })
})
