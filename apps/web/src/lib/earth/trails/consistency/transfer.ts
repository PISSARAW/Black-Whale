import { routeBetween, type Passage } from '@black-whale/world-model'
import type { Observation } from './observations'

// The caller must supply a reader-filtered graph valid for this person,
// including exceptional travel. Partial coverage cannot rule out a shortcut.
export type Network = { passages: readonly Passage[]; complete: boolean }
export function excluded(a: Observation, b: Observation, network?: Network) {
  if (!network?.complete || !a.time?.stated || !b.time?.stated) return false
  const from = a.stop.id,
    to = b.stop.id
  if (from === to || b.time.end < a.time.start) return false
  const nodes = new Set(network.passages.flatMap((p) => [p.from, p.to]))
  if (![from, to].every((node) => nodes.has(node))) return false
  const availableSeconds = Math.ceil((b.time.end - a.time.start) * 3600)
  return (
    routeBetween(network.passages, { from, to, availableSeconds, complete: true }).status ===
    'EXCLUDED'
  )
}
