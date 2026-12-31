import type { Box } from './metres'

export type Solid = Box & { base: number; height: number; color: string }

export function prism(box: Box, span: [number, number], color: string): Solid {
  return { ...box, base: span[0], height: span[1], color }
}
