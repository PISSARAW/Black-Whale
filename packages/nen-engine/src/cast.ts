import type { AbilityInteractionManifest, NenAllowedTarget } from './engine.js'

/** One attempted cast in a simulation. The adapter supplies the observed facts,
 * never an "allowed" flag. Narrative actions still use NenEngine.plan/execute. */
export interface CastFacts {
  mode: string
  conscious: boolean
  sealed?: boolean
  on?: boolean
  aura?: number
  cost?: number
  target?: NenAllowedTarget
  conditions?: readonly { id: string; met: boolean }[]
}

export function needsZetsu(manifest: AbilityInteractionManifest) {
  return manifest.entryPoints.requiredState.includes('inZetsu')
}

export function canPayAura({ aura, cost = 0 }: Pick<CastFacts, 'aura' | 'cost'>) {
  if (!Number.isFinite(cost) || cost < 0) return false
  if (aura === undefined) return cost === 0
  return Number.isFinite(aura) && aura >= cost
}

/** Forced Zetsu is a sanction. It never satisfies a voluntary Zetsu entry. */
export function planCast(manifest: AbilityInteractionManifest | null, facts: CastFacts) {
  if (!manifest) return { allowed: false, failed: ['manifest'] }
  const required = manifest.entryPoints.requiredState
  const checks = [
    { id: 'sealed', met: !facts.sealed },
    { id: 'conscious', met: !required.includes('isConscious') || facts.conscious },
    { id: 'on', met: !facts.on },
    { id: 'zetsu', met: needsZetsu(manifest) === (facts.mode === 'zetsu') },
    { id: 'aura', met: canPayAura(facts) },
    { id: 'target', met: !facts.target || manifest.allowedTargets.includes(facts.target) },
    ...(facts.conditions ?? []),
  ]
  const failed = [...new Set(checks.filter((check) => !check.met).map((check) => check.id))]
  return { allowed: failed.length === 0, failed }
}
