import {
  humanKm,
  windowKm,
} from '../../../../../../packages/canon-compiler/src/geography/atlas/planet'
export type Mode = 'index' | 'plate' | 'study'
// Approximate drawing widths in human-world widths. Unknowns keep a fixed glyph.
export const ranges: Partial<Record<string, [number, number]>> = {
  B01: [0.7, 0.95],
  B02: [0.3, 0.5],
  B03: [0.45, 0.75],
  B04: [0.55, 0.8],
  B07: [0.5, 0.7],
  B08: [1.2, 1.5],
  B09: [0.6, 0.8],
  B10: [0.3, 0.4],
  B11: [0.5, 0.7],
  B12: [0.5, 0.7],
  B15: [0.6, 0.8],
}
export function glyphWidth(
  id: string,
  mode: Mode,
  { world, factor }: { world: number; factor: number },
) {
  const range = ranges[id]
  if (!range || mode === 'index') return 32
  return Math.max(
    22,
    Math.min(
      190,
      ((((world * humanKm.width) / windowKm.width) * (range[0] + range[1])) / 2) *
        (mode === 'study' ? factor : 1),
    ),
  )
}
