import { describe, expect, it } from 'vitest'
import { catalogue, empty, featured, members, references, relatives, results } from './indexer'

const lib = catalogue(true)
const find = (query: string) => results(lib, { ...empty, query })[0]
describe('Sources shared catalogue', () => {
  it('indexes real spaces and structures exactly once', () => {
    expect(lib.rows).toHaveLength(lib.ship.blueprint.spaces.length + lib.ship.structures.length)
    expect(lib.byId.size).toBe(lib.rows.length)
    for (const id of featured) expect(lib.byId.has(id)).toBe(true)
  })
  it('keeps chapter references separate from room IDs and measurements', () => {
    expect(references('Ch. 358, 363 and 369–371. Ch. 371 again. Room 1014 is 300 m away.')).toEqual(
      [358, 363, 369, 370, 371],
    )
    expect(references('Room 349. Ch. 1014.')).toEqual([])
    expect(find('D’où vient la chambre 1014 ?').refs).toEqual([349, 363])
    expect(find('Quel chapitre montre la chambre funéraire ?').id).toBe(featured[0])
    expect(find('Cercueil 4').title).toBe('Cercueil 4')
  })
  it('traces an object to its parent, related rooms and chapter index', () => {
    const room = lib.byId.get(featured[0])!
    const item = members(lib, room)[0]
    expect(item.item?.spaceId).toBe(room.id)
    expect(relatives(lib, item)).toContain(room)
    expect(lib.byChapter.get(371)).toContain(item)
    expect(
      results(lib, { ...empty, chapter: 371, kind: 'item' }, { [item.id]: { note: 'check' } }),
    ).toEqual([item])
    expect(
      results(lib, { ...empty, chapter: 371, kind: 'room' }, { [item.id]: { note: 'check' } }),
    ).toEqual([])
  })
  it('finds the apartment rooms and their physical deck in both languages', () => {
    const apartment = lib.byId.get(featured[2])!
    const rooms = members(lib, apartment)
    expect(rooms.length).toBeGreaterThan(1)
    expect(rooms.every((r) => r.deck === apartment.deck)).toBe(true)
    expect(rooms.every((r) => relatives(lib, r).includes(apartment))).toBe(true)
    const english = catalogue(false)
    expect(results(english, { ...empty, query: 'Which chapters show room 1014?' })[0].id).toBe(
      apartment.id,
    )
    expect(english.byId.get(apartment.id)!.source).toBe(apartment.room.source)
  })
})
