import { worldCastPlan } from './worldCast.js'
import type { AbilityActivation, AbilityState } from '@black-whale/domain'
import type { EffectInstance, WorldState } from '@black-whale/canon-engine'
import type {
  AbilityActionPlan,
  AbilityConditionStatus,
  AbilityContext,
  AbilityResult,
  ActionAvailability,
  ActionVisibility,
  INenEngine,
  NenAbilityModule,
  NenActionWheelEntry,
  ValidationResult,
} from './abilityContracts.js'

export type * from './abilityContracts.js'

// ──────────────────────────────────────────────
// Base Nen action wheel (section 4)
// ──────────────────────────────────────────────

/**
 * A base action and the world-state predicate that gates it. The predicates
 * duplicate no ability logic: they read the same three facts the SDK reads
 * (consciousness, owned abilities, live effects), which is all the Nen basics
 * depend on. The SDK cannot be imported here — it depends on this package.
 */
export interface BaseNenAction {
  id: string
  label: string
  /** What must hold for the action to be offered, and why when it does not. */
  requirement: string
  evaluate: (context: AbilityContext) => AbilityConditionStatus
}

function isConscious(context: AbilityContext): AbilityConditionStatus {
  const actor = context.worldState?.entities[context.actorId]
  if (!actor) return 'UNKNOWN'
  const state = String(actor.metadata?.['mentalState'] ?? actor.metadata?.['state'] ?? '')
  return state ? (state === 'ACTIVE' ? 'MET' : 'UNMET') : 'UNKNOWN'
}

function ownsAnAbility(context: AbilityContext): AbilityConditionStatus {
  if (!context.worldState) return 'UNKNOWN'
  return (context.worldState.abilitiesByOwner[context.actorId]?.length ?? 0) > 0 ? 'MET' : 'UNMET'
}

/** Effects the actor is the source of and that have not ended. */
function liveEffectsOf(context: AbilityContext): EffectInstance[] {
  if (!context.worldState) return []
  return Object.values(context.worldState.effects).filter(
    (effect) => effect.source.id === context.actorId && effect.state !== 'ENDED',
  )
}

function maintainsAnEffect(context: AbilityContext): AbilityConditionStatus {
  if (!context.worldState) return 'UNKNOWN'
  return liveEffectsOf(context).length > 0 ? 'MET' : 'UNMET'
}

/** Neither Nen nor a body is required to stop looking, or to change one's mind. */
const always = (): AbilityConditionStatus => 'MET'

/**
 * The six base Nen actions always considered for the wheel. They are
 * definitions, not verdicts: `evaluateBaseAction` decides per context.
 */
export const BASE_NEN_ACTIONS: BaseNenAction[] = [
  {
    id: 'observe-aura',
    label: "Observer l'aura",
    requirement: 'L’acteur est conscient',
    evaluate: isConscious,
  },
  {
    id: 'activate-en',
    label: 'Activer En',
    requirement: 'L’acteur est conscient et sait manier le Nen',
    evaluate: (context) => {
      const conscious = isConscious(context)
      if (conscious !== 'MET') return conscious
      return ownsAnAbility(context)
    },
  },
  {
    id: 'use-ability',
    label: 'Utiliser capacité',
    requirement: 'L’acteur possède au moins une capacité',
    evaluate: ownsAnAbility,
  },
  {
    id: 'maintain-effect',
    label: 'Maintenir effet',
    requirement: 'Un effet de l’acteur est encore en cours',
    evaluate: maintainsAnEffect,
  },
  {
    id: 'release-aura',
    label: 'Libérer aura',
    requirement: 'L’acteur est conscient',
    evaluate: isConscious,
  },
  { id: 'cancel', label: 'Annuler', requirement: 'Toujours disponible', evaluate: always },
]

const VISIBILITY_BY_STATUS: Record<AbilityConditionStatus, ActionVisibility> = {
  MET: 'available',
  UNMET: 'locked',
  UNKNOWN: 'unknown',
}

/** One base action turned into a wheel entry for the given context. */
export function evaluateBaseAction(
  action: BaseNenAction,
  context: AbilityContext,
): NenActionWheelEntry {
  const status = action.evaluate(context)
  return {
    id: action.id,
    label: action.label,
    abilityId: null,
    visibility: VISIBILITY_BY_STATUS[status],
    ...(status === 'MET' ? {} : { hint: action.requirement }),
  }
}

/**
 * Effect lifecycle → activation state. A dormant trap is still a running
 * ability, and one its user programmed before dying keeps its own state so the
 * timeline can say so rather than calling it merely "active".
 */
function activationState(effect: EffectInstance): AbilityState {
  if (effect.state === 'ENDED') return 'inactive'
  return effect.attributes['postMortem'] === true ? 'post_mortem' : 'active'
}

// ──────────────────────────────────────────────
// Engine
// ──────────────────────────────────────────────

export class NenEngine implements INenEngine {
  private readonly modules = new Map<string, NenAbilityModule>()

  registerModule(module: NenAbilityModule): void {
    this.modules.set(module.manifest.id, module)
  }

  /** Whether an ability can actually be planned and executed, not merely listed. */
  hasModule(abilityId: string): boolean {
    return this.modules.has(abilityId)
  }

  /**
   * The actions of one ability in one context — the wheel of a single module,
   * without the base Nen actions `buildActionWheel` merges in. A caller offering
   * "which action of this ability?" needs exactly this list.
   */
  abilityActionWheel(context: AbilityContext): NenActionWheelEntry[] {
    return this.modules.get(context.abilityId)?.getActionWheel(context) ?? []
  }

  async plan(context: AbilityContext): Promise<AbilityActionPlan> {
    const module = this.modules.get(context.abilityId)
    if (!module) {
      return {
        abilityId: context.abilityId,
        actionId: context.actionId ?? 'activate',
        status: 'FORBIDDEN',
        conditions: [{ id: 'module', label: 'Ability module registered', status: 'UNMET' }],
        targetSchema: { allowedTargets: [], minimum: 0 },
        projectedEffects: [],
      }
    }
    return worldCastPlan(module, context)
  }

  async validate(context: AbilityContext): Promise<ValidationResult> {
    const plan = await this.plan(context)
    return {
      allowed: plan.status === 'AVAILABLE',
      reason:
        plan.status === 'AVAILABLE' ? undefined : `Ability action is ${plan.status.toLowerCase()}`,
      violatedRules: plan.conditions
        .filter((condition) => condition.status === 'UNMET')
        .map((condition) => condition.id),
      conditions: plan.conditions,
    }
  }

  async execute(context: AbilityContext): Promise<AbilityResult> {
    const module = this.modules.get(context.abilityId)
    if (!module) {
      return { allowed: false, reason: `Ability module not found: ${context.abilityId}` }
    }
    const plan = worldCastPlan(module, context)
    if (plan.status !== 'AVAILABLE') {
      const unmet = plan.conditions.filter(({ status }) => status !== 'MET')
      return { allowed: false, reason: unmet.map(({ label }) => label).join(' · ') || plan.status }
    }
    const validation = module.validateActivation(context)
    if (!validation.allowed) {
      return { allowed: false, reason: validation.reason }
    }
    return module.execute(context)
  }

  /**
   * Derived from the effects still standing in the state: one activation per
   * ability that owns at least one effect that has not ended. Nothing is read
   * from a table, so a simulated branch reports its abilities exactly like canon.
   */
  async getActiveAbilities(state: WorldState): Promise<AbilityActivation[]> {
    const byAbility = new Map<string, AbilityActivation>()

    for (const effect of Object.values(state.effects)) {
      if (effect.state === 'ENDED') continue
      const candidate: AbilityActivation = {
        id: `${effect.abilityId}:${effect.source.id}`,
        abilityId: effect.abilityId,
        actorId: effect.source.id,
        startedAtEventId: effect.startedAt.eventId,
        state: activationState(effect),
        ...(effect.endedAt ? { endedAtEventId: effect.endedAt.eventId } : {}),
      }
      const existing = byAbility.get(candidate.id)
      // Several effects can belong to one activation; the post-mortem one wins,
      // because it is the fact the reader came for.
      if (!existing || (existing.state !== 'post_mortem' && candidate.state === 'post_mortem')) {
        byAbility.set(candidate.id, candidate)
      }
    }

    return [...byAbility.values()]
  }

  /**
   * The wheel of an actor, not of one ability: every module the actor owns
   * contributes its entries, each evaluated against a context carrying its own
   * ability id. Kurapika's five fingers and Chrollo's stolen book are one wheel.
   */
  async buildActionWheel(context: AbilityContext): Promise<NenActionWheelEntry[]> {
    const base = BASE_NEN_ACTIONS.map((action) => evaluateBaseAction(action, context))

    const owned = context.worldState?.abilitiesByOwner[context.actorId] ?? []
    const abilityIds = [...new Set([...owned, ...(context.abilityId ? [context.abilityId] : [])])]

    const moduleActions = abilityIds.flatMap((abilityId) => {
      const module = this.modules.get(abilityId)
      if (!module) return []
      return module.getActionWheel({ ...context, abilityId })
    })

    return [...base, ...moduleActions]
  }

  async explainAction(actionId: string, context: AbilityContext): Promise<ActionAvailability> {
    const module = this.modules.get(context.abilityId)
    if (module) {
      return module.explainAction(actionId, context)
    }

    const base = BASE_NEN_ACTIONS.find((action) => action.id === actionId)
    if (!base) {
      return {
        actionId,
        available: false,
        conditions: [{ label: 'Action inconnue du moteur', status: 'unmet' }],
      }
    }

    // A base action explains itself with the predicate that gates it, so the
    // "Why?" panel never falls back to "because it is a base action".
    const status = base.evaluate(context)
    return {
      actionId,
      available: status === 'MET',
      conditions: [
        {
          label: base.requirement,
          status: status === 'MET' ? 'met' : status === 'UNMET' ? 'unmet' : 'unknown',
        },
      ],
    }
  }
}
