import { north, west, yorbian, azian, south } from './mainlands.js'
import { begerosse } from './islands.js'
import { polygon, shore, vertices } from './projection.js'
// The first arc is always coastline. The inland closing paths are estimates.
export const powers = [
  polygon({ id: 'minbo', place: 'he-003', host: north.id, source: 'political' }, [
    ...shore(north, [82, 61], [32, 51]),
    ...vertices('31,43 44,41 48,35 56,34 60,31 66,38 75,40 78,48 86,55'),
  ]),
  polygon({ id: 'kukan-yu', place: 'he-004', host: west.id, source: 'political' }, [
    ...shore(west, [33, 72], [13, 68]),
    ...vertices('19,68 24,69'),
  ]),
  polygon({ id: 'saherta', place: 'he-005', host: yorbian.id, source: 'political' }, [
    ...shore(yorbian, [31, 142], [60, 115]),
    ...vertices('65,120 63,134 54,141 40,142'),
  ]),
  polygon(
    { id: 'begerosse', place: 'he-006', host: begerosse.id, source: 'political' },
    begerosse.points.slice(0, -1),
  ),
  polygon({ id: 'ochima', place: 'he-007', host: south.id, source: 'political' }, [
    ...shore(south, [161, 83], [242, 120]),
    ...vertices('230,123 215,122 204,121 191,120 190,110 184,105 179,99 169,99'),
  ]),
  polygon({ id: 'kakin', place: 'he-008', host: azian.id, source: 'political' }, [
    ...shore(azian, [195, 85], [192, 50]),
    ...vertices('197,47 203,47 219,56 228,60 236,62 240,74 227,75 214,81 208,83'),
  ]),
]
