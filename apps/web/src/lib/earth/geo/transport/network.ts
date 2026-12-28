import type { Atlas } from '../../types'
import { roads } from '../../island'
import { builder, type Graph } from './graph'
export function transport(atlas: Atlas): Graph {
  const b = builder(atlas)
  for (const chain of roads) b.line('road', ...chain)
  // Illustrative links, clipped by the visible stops of the reading edition.
  b.line('road', 89, 133, 137, 136, 135, 138, 139, 133)
  b.line('road', 133, 136)
  b.line('road', 135, 139)
  return { nodes: b.nodes, edges: b.edges }
}
