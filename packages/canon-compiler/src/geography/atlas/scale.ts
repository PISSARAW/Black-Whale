import { greedMarker } from './islands.js'
import { pixels, sizes, type Area } from './projection.js'
export function imageArea(area: Area) {
  const ring = area.points.map((p) => pixels(p, area.view))
  return (
    Math.abs(ring.slice(1).reduce((sum, [x, y], i) => sum + ring[i]![0] * y - ring[i]![1] * x, 0)) /
    2
  )
}
// Conditional on an undistorted equal-area drawing and an assumed symbol size.
// Relative enlargement by k means the true footprint occupies 1/k² of the icon.
export function sensitivity(areaKm2: number, iconEnlargement: number) {
  if (![areaKm2, iconEnlargement].every((x) => Number.isFinite(x) && x > 0))
    throw Error('Invalid scale input')
  const kmPerUnit = Math.sqrt(areaKm2 / imageArea(greedMarker)) * iconEnlargement
  const [width, height] = sizes.human.map((n) => Math.round(n * kmPerUnit))
  if (!width || !height || ![width, height].every(Number.isSafeInteger))
    throw Error('Unusable scale')
  return { areaKm2, iconEnlargement, frameWidthKm: width, frameHeightKm: height }
}
export const scaleStudy = {
  calibrated: false,
  kmPerUnit: null,
  reference: 'https://manga-imperial.fr/blogs/blog-hunter-x-hunter/greed-island',
  assumption:
    'Illustrative sizes for a possible marker, not measured bounds or navigation distances',
  scenarios: [1, 2, 4].map((factor) => sensitivity(83450, factor)),
}
