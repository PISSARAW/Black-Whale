import { polygon, vertices } from './projection.js'
// Five administrative areas assembled from the same boundary chains.
// North runs west to east. South runs east to west.
const upper = [
  '36,164 39,160 44,159',
  '44,159 49,157 53,155 56,155',
  '56,155 59,154 60,151 64,152 65,155',
  '65,155 69,157 71,159',
  '71,159 76,157 78,160 81,161',
].map((s) => vertices(s))
const lower = [
  '45,169 42,172 37,170 38,167',
  '56,164 50,165 48,168 45,169',
  '64,164 61,162 56,164',
  '71,166 67,169 64,164',
  '81,161 77,164 73,164 71,166',
].map((s) => vertices(s))
const seams = ['', '44.6,163 44,166', '55,159', '65,158 63,161', '70,162', ''].map((s) =>
  s ? vertices(s) : [],
)
export const mitene = polygon({ id: 'mitene', place: 'he-083', source: 'regional' }, [
  ...upper.flatMap((line, i) => (i ? line.slice(1) : line)),
  ...lower
    .slice()
    .reverse()
    .flatMap((line) => line.slice(1)),
])
const ids = ['he-084', 'he-085', 'he-086', 'he-087', 'he-088'] as const
export const members = ids.map((place, i) =>
  polygon({ id: 'mitene-' + place, place, host: mitene.id, source: 'regional' }, [
    ...upper[i]!,
    ...seams[i + 1]!,
    ...lower[i]!.slice(i === 4 ? 1 : 0),
    ...seams[i]!.slice().reverse(),
  ]),
)
