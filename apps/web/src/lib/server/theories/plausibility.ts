export type Effect = 'support' | 'objection' | 'confirm' | 'refute' | 'context'
export interface Evidence {
  eventId: string
  chapter: number
  href: string
  links?: { href: string; label: string }[]
  effect: Effect
  inference?: 'position' | 'nen'
  reason: { fr: string; en: string }
}

type Verdict = 'unknown' | 'open' | 'confirmed' | 'refuted' | 'conflict'
export interface Assessment {
  verdict: Verdict
  score: number | null
}

function direct(evidence: Evidence[]): Assessment | undefined {
  const yes = evidence.some((e) => e.effect === 'confirm')
  const no = evidence.some((e) => e.effect === 'refute')
  if (yes && no) return { verdict: 'conflict', score: null }
  if (yes) return { verdict: 'confirmed', score: 100 }
  if (no) return { verdict: 'refuted', score: 0 }
}

// One scene can count only once. Opposing interpretations of that scene cancel.
function balance(evidence: Evidence[]): Assessment {
  const signs = new Map<string, Set<number>>()
  for (const { eventId, effect } of evidence) {
    if (effect === 'context') continue
    const values = signs.get(eventId) ?? new Set<number>()
    values.add(effect === 'support' || effect === 'confirm' ? 1 : -1)
    signs.set(eventId, values)
  }
  if (!signs.size) return { verdict: 'unknown', score: null }
  let score = 50
  for (const values of signs.values()) for (const sign of values) score += 10 * sign
  return { verdict: 'open', score: Math.max(10, Math.min(90, score)) }
}

export function assessClaim(evidence: Evidence[]) {
  return { ...(direct(evidence) ?? balance(evidence)), evidence }
}

/** The registered claims are jointly required. Only score unique scenes across claims. */
export function assessTheory(claims: ReturnType<typeof assessClaim>[]) {
  const covered = claims.filter((c) => c.verdict !== 'unknown').length
  const result = overall(claims)
  return { ...result, covered, total: claims.length, claims }
}

function overall(claims: ReturnType<typeof assessClaim>[]): Assessment {
  if (claims.some((c) => c.verdict === 'refuted')) return { verdict: 'refuted', score: 0 }
  if (claims.some((c) => c.verdict === 'conflict')) return { verdict: 'conflict', score: null }
  if (claims.length && claims.every((c) => c.verdict === 'confirmed'))
    return { verdict: 'confirmed', score: 100 }
  return balance(claims.flatMap((c) => c.evidence))
}
