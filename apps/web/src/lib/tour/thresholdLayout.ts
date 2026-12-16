import type { Blueprint, DoorOverride } from './types'
const hideout = 'tier-2-heilly-secret-hideout-'
const reason = 'Reconstructed along the existing shared wall to clear furniture.'
const reasonFr = 'Position reconstituée le long du mur commun pour dégager le mobilier.'
const offsets: DoorOverride[] = [
  {
    a: 'tier-5-central-dining-hall',
    b: 'tier-5-service-corridor-forward',
    at: [14, 12.1],
    width: 2.4,
    reason,
    reasonFr,
  },
  {
    a: hideout + 'corridor',
    b: hideout + 'communal',
    at: [3.4, -0.35],
    width: 2.5,
    reason,
    reasonFr,
  },
  {
    a: hideout + 'corridor',
    b: hideout + 'office',
    at: [9.86, -0.35],
    width: 1.55,
    reason,
    reasonFr,
  },
]

export function withThresholdLayout(source: Blueprint): Blueprint {
  const doors = (source.doors ?? []).map((d) =>
    d.b === 'tier-3-cineplex-screens-hall' &&
    d.a.startsWith('tier-3-cineplex-screen-') &&
    d.width === 2
      ? { ...d, width: 2.3 }
      : d,
  )
  const missing = offsets.filter(
    (d) =>
      !doors.some((other) => [other.a, other.b].includes(d.a) && [other.a, other.b].includes(d.b)),
  )
  return {
    ...source,
    doors: [...doors, ...missing],
    structures: source.structures?.map((s) =>
      s.id === 'tier-5-cha-r-family-office-bookshelves' ? { ...s, at: [-5, 8.25] } : s,
    ),
  }
}
