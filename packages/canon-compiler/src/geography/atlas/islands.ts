import { greedPixel } from './planet.js'
import { polygon, vertices, plot, pixels } from './projection.js'
export const begerosse = polygon(
  { id: 'begerosse-island', source: 'world' },
  vertices(
    '138,123 146,129 154,127 159,131 171,128 177,130 183,136 182,146 176,151 165,152 162,155 151,152 144,155 138,149',
  ),
)
// Keep the raw marker independent of the model used by the viewer.
export const greedMarker = polygon(
  { id: 'greed-marker', source: 'world' },
  vertices('104,137 107,136 108,139 105,141 103,140'),
)
export const greed = polygon(
  { id: 'greed', place: 'he-066', source: 'world' },
  greedMarker.points.slice(0, -1).map((p) => plot(greedPixel(pixels(p)))),
)
// Unlabelled island silhouettes carry no invented country identity.
// Balsa / Barusa is a regional grouping, not a second country polygon.
export const barusaShores = {
  'mitene-north': '54,148 64,143 71,148 67,150 56,151',
  'mitene-east': '73,149 80,144 87,147 85,154 76,155',
  'south-reef': '83,159 87,157 85,164 83,164',
}
const shapes = {
  'north-ring': '139,12 145,7 152,9 156,15 152,22 148,23 150,15 146,12 143,16 145,22 140,20',
  'north-shelf': '102,34 106,36 110,44 105,42',
  'central-chain': '51,86 60,82 62,76 69,72 64,79 63,85 53,88',
  'west-shelf': '20,146 29,147 34,152 29,158 18,156',
  'south-bay': '35,147 41,146 47,151 44,156 38,154',
  ...barusaShores,
  'central-south': '115,146 121,139 119,152 115,150',
  'eastern-arc': '146,99 149,89 155,83 158,84 151,92 148,101',
  'eastern-reef': '151,94 155,93 159,98 155,100',
  'southern-shelf': '140,160 147,157 160,164 149,165',
}
export const islands = [
  begerosse,
  greed,
  ...Object.entries(shapes).map(([id, path]) => polygon({ id, source: 'world' }, vertices(path))),
]
