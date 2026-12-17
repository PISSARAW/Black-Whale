import { describe, expect, it } from 'vitest'
import { bracket, curatedChronology, formatVoyageTime, hasVoyageTime } from '@black-whale/domain'
import { loadCatalogue } from '../src/catalogue.js'

const events = curatedChronology(loadCatalogue().events)
const times = bracket(events.map((event) => ({ ...event, onVoyage: hasVoyageTime(event) })))
const key = (chapter: number, sequence: number) => chapter + '.' + sequence
const order = events.map((event) => key(event.chapter, event.sequence))

function label(id: string) {
  return formatVoyageTime(times[order.indexOf(id)]!)
}

describe('French volumes 34–38, in voyage order', () => {
  it('keeps printed times distinct from the events they help date', () => {
    expect(label('359.3')).toBe('Day 1 · Sunday · 12:15-12:30')
    expect(label('369.1')).toBe('Day 2 · Monday · 06:00')
    expect(label('374.2')).toBe('Day 3 · Tuesday · 01:27')
    expect(label('374.1')).toBe('Day 3 · Tuesday · 01:30')
    expect(order.indexOf('374.2')).toBeLessThan(order.indexOf('374.1'))
  })

  it('places the footage after Luini escapes and before the 10:00 cutaway', () => {
    expect(order.filter((id) => /^(379|380)\./.test(id))).toEqual([
      '379.1',
      '379.2',
      '380.1',
      '380.2',
      '380.3',
      '380.4',
    ])
    expect(label('380.3')).toBe('Day 4 · Wednesday · 10:00')
  })

  it('dates the drill and banquet, keeping both accounts of the shot together', () => {
    expect(label('385.0')).toBe('Day 8 · Sunday · 19:35')
    expect(label('382.3')).toBe('Day 8 · Sunday · 20:00')
    expect(label('382.2')).toBe('≈ Day 8')
    const start = order.indexOf('385.0')
    expect(order.slice(start, start + 9)).toEqual([
      '385.0',
      '382.3',
      '383.0',
      '385.1',
      '387.1',
      '383.1',
      '383.2',
      '383.3',
      '386.1',
    ])
    for (const id of order.slice(start + 2, start + 8)) expect(label(id)).toBe('Day 8 · Sunday')
    expect(label('386.1')).toBe('≈ Day 9')
  })

  it('reserves the floor confirmation for chapter 400', () => {
    const titles = events.filter((e) => e.chapter >= 398 && e.chapter <= 400).map((e) => e.title)
    expect(titles).toEqual([
      expect.stringContaining('carries a transmitter'),
      expect.stringContaining('hides the transmitter'),
      expect.stringContaining('Tier 2'),
    ])
  })

  it('keeps every interval feasible and every declared label consistent with the compiler', () => {
    events.forEach((event, index) => {
      const time = times[index]
      if (!time) return
      if (time.latest !== null) expect(time.latest, event.id).toBeGreaterThanOrEqual(time.earliest)
      if (event.occurredAtLabel)
        expect(formatVoyageTime(time), event.id).toBe(event.occurredAtLabel)
    })
  })
})

describe('Chapters 401–420, in voyage order', () => {
  it('places the flashback and the morning class before the procession', () => {
    const milestones = ['412.2', '403.1', '404.1', '404.2', '411.1', '411.3', '406.2', '407.0']
    expect(order.filter((id) => milestones.includes(id))).toEqual(milestones)
    expect(label('412.2')).toBe('≈ Day 10')
    expect(label('407.0')).toBe('Day 12 · Thursday · 13:00')
  })

  it('separates the message, proclamation and later reactions', () => {
    const milestones = ['415.1', '414.1', '418.1', '413.4', '409.1', '410.1', '415.6', '410.3']
    expect(order.filter((id) => milestones.includes(id))).toEqual(milestones)
    expect(label('415.1')).toBe('≈ Day 12 · 13:50')
    expect(label('413.4')).toBe('≈ Day 12 · 14:15')
    expect(label('415.6')).toBe('≈ Day 12 · 14:35')
    expect(label('410.3')).toBe('≈ Day 12 · 14:55')
  })
})

it('keeps voyage bounds feasible at every spoiler limit through chapter 420', () => {
  for (let limit = 359; limit <= 420; limit++) {
    const visible = curatedChronology(events.filter((event) => event.chapter <= limit))
    const bounds = bracket(visible.map((event) => ({ ...event, onVoyage: hasVoyageTime(event) })))
    for (const time of bounds) {
      if (time && time.latest !== null)
        expect(time.earliest, 'chapter ' + limit).toBeLessThanOrEqual(time.latest)
    }
  }
})
