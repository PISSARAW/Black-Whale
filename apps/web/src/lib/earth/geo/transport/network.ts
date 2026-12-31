import { greedPixel } from '../../../../../../../packages/canon-compiler/src/geography/atlas/planet'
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
  b.line('road', 143, 145, 144, 97, 143)
  b.line('road', 143, 144)
  b.connect('road', {
    from: 138,
    to: 143,
    via: [
      [56, 160],
      [61, 158],
      [65, 160],
      [68, 161],
      [71, 161],
    ],
  })
  b.line('road', 47, 150, 151, 57, 58)
  b.line('road', 47, 57)
  b.line('road', 47, 151)
  b.connect('road', { from: 58, to: 65, via: [[34, 131]] })
  b.line('road', 65, 175)
  b.line('road', 19, 23, 32)
  b.line('road', 23, 31)
  b.line('road', 36, 60)
  b.connect('road', { from: 60, to: 44, via: [[78, 42]] })
  b.line('road', 114, 103, 106, 107)
  b.connect('road', { from: 173, to: 178, via: [[220, 132]] })
  // Stations are catalogue records. All rail services are hypothetical.
  b.line('rail', 150, 151, 58)
  b.line('rail', 23, 32)
  b.line('rail', 133, 135, 138)
  b.line('rail', 103, 106)
  b.line('rail', 143, 97)
  b.dock(-1, 19, [9, 84])
  b.dock(-2, 15, [38, 154])
  b.dock(-3, 89, [36, 164])
  b.dock(-4, 47, [16, 142])
  b.dock(-5, 78, greedPixel([103, 140]))
  b.connect('ferry', {
    from: -1,
    to: -4,
    via: [
      [4, 98],
      [2, 118],
      [12, 142],
    ],
  })
  b.connect('ferry', {
    from: -4,
    to: -2,
    via: [
      [17, 149],
      [17, 160],
      [34, 160],
    ],
  })
  b.connect('ferry', { from: -2, to: -3, via: [[35, 158]] })
  // Counterfactual only. No ordinary public service to the game is implied.
  b.connect('ferry', {
    from: -3,
    to: -5,
    via: [
      [35, 175],
      [67, 175],
      [89, 170],
      [94, 158],
      [101, 147],
    ],
    restricted: true,
  })
  // Only Lingon and Parasta are labelled airports. Other nodes represent
  // hypothetical airship calls, not newly asserted airports.
  b.line('air', 57, 23, 36, 107, 178)
  b.line('air', 57, 107)
  b.line('air', 57, 133)
  b.line('air', 97, 107)
  b.line('air', 31, 36)
  return { nodes: b.nodes, edges: b.edges }
}
