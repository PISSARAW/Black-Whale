import { describe, expect, it } from 'vitest'
import { camera, cluster, changes, project } from './chart'
import type { Marker, Snapshot } from './model'

function marker(id: string, x: number, locationId = 'room'): Marker {
  return {
    id,
    label: id,
    x,
    y: 300,
    tier: 'tier-1',
    owner: undefined,
    state: 'confirmed',
    locationId,
    locationLabel: locationId,
    isObserver: false,
  }
}
const snapshot = (markers: Marker[]): Snapshot => ({ markers, tier: 'tier-1', effects: [] })
describe('laboratory map', () => {
  it.each([
    [320, 440],
    [390, 590],
    [768, 640],
    [1440, 800],
  ])('fits the entire plan at %i px', (width, height) => {
    const view = camera({ width, height }, { x: 0, y: 0 }, 1)
    expect(view.x).toBeGreaterThanOrEqual(0)
    expect(view.y).toBeGreaterThanOrEqual(0)
    const end = project({ x: 1000, y: 600 }, view)
    expect(end.x).toBeLessThanOrEqual(width)
    expect(end.y).toBeLessThanOrEqual(height)
  })
  it('keeps every passenger reachable in a dense room and unpacks at high zoom', () => {
    const layer = [marker('b', 484), marker('a', 500), marker('c', 660)]
    const view = { x: 0, y: 0, scale: 0.39 }
    const packed = cluster(layer, view, ['a'])
    expect(packed.map((g) => g.members.map((m) => m.id))).toEqual([['a', 'b'], ['c']])
    expect(cluster(layer, { ...view, scale: 4 }, ['a'])).toHaveLength(3)
  })
  it('separates the two selected people without moving their stored coordinates', () => {
    const layer = [marker('a', 500), marker('b', 505)]
    const packed = cluster(layer, { x: 0, y: 0, scale: 0.39 }, ['a', 'b'])
    expect(packed).toHaveLength(2)
    expect(Math.abs(packed[0].x - packed[1].x)).toBeGreaterThanOrEqual(44)
    expect(layer[0].x).toBe(500)
  })
  it('compares locations, ignoring small layout changes, and retains effect multiplicity', () => {
    const before = snapshot([marker('one', 490), marker('two', 625)])
    const after = snapshot([marker('one', 495), marker('two', 625, 'new')])
    const effect = {
      source: 'one',
      targets: ['two'],
      kind: 'ELASTIC_BINDING',
      abilityId: 'bungee-gum',
      state: 'ACTIVE',
    } as const
    before.effects.push({ ...effect, targets: ['two'] })
    after.effects.push(...before.effects, ...before.effects)
    const diff = changes(before, after)
    expect(diff.moves.map((m) => m.id)).toEqual(['two'])
    expect(diff.effects).toHaveLength(1)
    expect(diff.lost).toHaveLength(0)
  })
})
