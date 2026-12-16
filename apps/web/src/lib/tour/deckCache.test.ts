import { describe, it, expect, vi } from 'vitest'
import { DeckCache, intactDeck } from './deckCache'
import { stairNeighbours } from './stairLandingWarmup'
import { theShip } from './blueprint'
describe('progressive deck residency', () => {
  it('shares the limit between original, reveal and altered views and releases each once', () => {
    const release = vi.fn()
    const pool = new DeckCache<{ key: string }>('low', release)
    const read = (key: string) => pool.read(key, () => ({ key }))
    const old = read(intactDeck('a'))
    const reveal = read('a::::::::reveal')
    const changed = read('b::empty')
    read('c')
    expect(read(intactDeck('a'))).toBe(old)
    read('d')
    read('e')
    pool.sweep((deck) => deck === reveal)
    expect(release).toHaveBeenCalledTimes(1)
    expect(release).toHaveBeenCalledWith(changed)
    expect(pool.size).toBe(5)
    pool.sweep((deck) => deck === reveal)
    expect(pool.size).toBe(4)
    expect(pool.peek(intactDeck('a'))).toBe(old)
    pool.dispose()
    pool.dispose()
    expect(release).toHaveBeenCalledTimes(6)
    expect(new Set(release.mock.calls.map(([deck]) => deck)).size).toBe(6)
  })
  it('keeps camera and warmup views until they are relinquished', () => {
    const release = vi.fn()
    const pool = new DeckCache('high', release)
    for (let i = 0; i < 8; i++) pool.read(String(i), () => ({}))
    pool.sweep(() => true)
    expect(release).not.toHaveBeenCalled()
    pool.sweep(() => false)
    expect(pool.size).toBe(7)
    expect(pool.peek('0')).toBeUndefined()
  })
  it('selects the other end of the actual stair only at close range', () => {
    const ship = theShip()
    const room = 'tier-1-c-aft-passage'
    const link = ship.links.find((l) => l.kind === 'stair' && (l.from === room || l.to === room))!
    const nearest = stairNeighbours(ship)
    const start = link.from === room ? link.at : (link.atTo ?? link.at)
    expect(nearest(room, [9999, 9999])).toBeUndefined()
    expect(nearest(room, start)?.space.tierId).toBe('tier-1-b')
  })
})
