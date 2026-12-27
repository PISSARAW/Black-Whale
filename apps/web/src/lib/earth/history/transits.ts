import { ground, type Leg } from './land'
import { crossings } from './crossings'
const special: Leg[] = [
  { from: 'he-078', to: 'he-079', chapter: 185, mode: 'nen', via: 'Greed Island' },
  { from: 'Tier 5', to: 'unknown', chapter: 379, mode: 'nen', via: 'Luini' },
  { from: 'lifeboat', to: 'black-whale-1', chapter: 383, mode: 'nen', via: 'Magical Worm' },
]
export const journeys = [...ground, ...crossings, ...special]
export function speedApplies(leg: Leg) {
  return leg.mode !== 'nen'
}
