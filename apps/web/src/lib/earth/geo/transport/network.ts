import type { Atlas } from '../../types'
import { roads } from '../../island'
import { builder, type Graph } from './graph'
export function transport(atlas: Atlas): Graph {
  const b = builder(atlas)
  for (const chain of roads) b.line('road', ...chain)
  return { nodes: b.nodes, edges: b.edges }
}
