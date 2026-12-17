import { describe, expect, it } from 'vitest'
import {
  nearbyGroups,
  aggregateCertainty,
  groupMarkersForZoom,
  markerInitials,
} from './markerGroups'
import type { MapMarker } from './markerProjection'

function marker(id: string, locationId: string, certainty = 'CONFIRMED'): MapMarker {
  return {
    id,
    locationId,
    tierId: 'tier-3',
    x: 40,
    y: 30,
    overviewX: 50,
    overviewY: 50,
    body: id,
    consciousness: id,
    appearance: id,
    perceivedIdentity: id,
    knowledgeState: 'confirmed',
    certainty,
  }
}

describe('map marker groups', () => {
  it('uses safe, localized initials', () => {
    expect(markerInitials('Kurapika')).toBe('K')
    expect(markerInitials('Prince Benjamin')).toBe('PB')
    expect(markerInitials('Individu inconnu')).toBe('?')
  })

  it('groups a tier by room in stable order', () => {
    const groups = groupMarkersForZoom([marker('b', 'hospital'), marker('a', 'hospital')], 'TIER')
    expect(groups).toHaveLength(1)
    expect(groups[0]?.markers.map(({ id }) => id)).toEqual(['a', 'b'])
    expect(groups[0]?.y).toBe(30)
  })

  it('uses the least certain member for a cluster', () => {
    expect(aggregateCertainty([marker('a', 'room'), marker('b', 'room', 'LAST_KNOWN')])).toBe(
      'LAST_KNOWN',
    )
  })
})

it('separates adjacent rooms with zoom while retaining provenance and certainty', () => {
  const groups = groupMarkersForZoom(
    [marker('a', '1001'), { ...marker('b', '1002', 'POSSIBLE'), x: 43 }],
    'TIER',
  )
  const clustered = nearbyGroups(groups, 800, 480)
  expect(clustered).toHaveLength(1)
  expect(clustered[0].markers.map((m) => m.locationId)).toEqual(['1001', '1002'])
  expect(clustered[0].certainty).toBe('POSSIBLE')
  expect(nearbyGroups(groups, 1600, 960)).toHaveLength(2)
  expect(groups[0].markers).toHaveLength(1)
})

it('preserves every member of a dense local crowd', () => {
  const markers = Array.from({ length: 140 }, (_, i) => marker(String(i), 'room'))
  const groups = nearbyGroups(groupMarkersForZoom(markers, 'LOCAL'), 390, 260)
  expect(groups).toHaveLength(1)
  expect(new Set(groups[0].markers.map((m) => m.id)).size).toBe(140)
})
