import { theftCondition } from './ownership.js'
import type { EntityRef } from '@black-whale/canon-engine'
import type {
  AbilityContext,
  AbilityActionPlan,
  NenAbilityModule,
  NenAllowedTarget,
} from './engine.js'

const targetTypes: Record<EntityRef['kind'], NenAllowedTarget[]> = {
  CHARACTER: ['CHARACTER'],
  BODY: ['BODY'],
  CONSCIOUSNESS: ['CHARACTER'],
  OBJECT: ['OBJECT'],
  NEN_ENTITY: ['AURA'],
  AURA_ENTITY: ['AURA'],
  LOCATION: ['LOCATION'],
  PORTAL: ['LOCATION', 'OBJECT'],
  CONSTRUCT: ['OBJECT'],
  CURSE: ['AURA'],
  COHORT: ['CHARACTER'],
}

export function acceptsEntity(allowed: readonly NenAllowedTarget[], kind: EntityRef['kind']) {
  return targetTypes[kind]?.some((type) => allowed.includes(type)) ?? false
}

/** Resolve references against the branch itself. An event or a stored effect
 * is addressed by the corresponding action, not by an invented body. */
function incompatibleTarget(context: AbilityContext, allowed: NenAllowedTarget[]) {
  if (!allowed.length) return false
  return context.targets.some((id) => {
    const entity =
      context.worldState?.entities[id] ?? context.targetRefs?.find((ref) => ref.id === id)
    if (!entity) return false
    if (allowed.includes('EVENT') && id === context.eventId) return false
    return !acceptsEntity(allowed, entity.kind)
  })
}

function actionTargets(module: NenAbilityModule, context: AbilityContext, plan: AbilityActionPlan) {
  const action = module.getAvailableInteractions(context).find(({ id }) => id === context.actionId)
  return action?.allowedTargets ?? plan.targetSchema.allowedTargets
}

function unknownAction(module: NenAbilityModule, context: AbilityContext) {
  if (context.actionId === undefined) return false
  const actions = module.getActionWheel(context)
  if (!actions.length || actions.some(({ id }) => id === context.actionId)) return false
  return !module.getAvailableInteractions(context).some(({ id }) => id === context.actionId)
}

export function worldCastPlan(
  module: NenAbilityModule,
  context: AbilityContext,
): AbilityActionPlan {
  const unknown = unknownAction(module, context)
  const plan = module.plan(unknown ? { ...context, actionId: undefined } : context)
  const allowedTargets = actionTargets(module, context, plan)
  const refusal = theftCondition(context)
  const mismatch = incompatibleTarget(context, allowedTargets)
  const targetSchema = { ...plan.targetSchema, allowedTargets }
  if (!unknown && !mismatch && !refusal) return { ...plan, targetSchema }
  return {
    ...plan,
    targetSchema,
    actionId: context.actionId ?? plan.actionId,
    status: 'FORBIDDEN',
    projectedEffects: [],
    conditions: [
      ...plan.conditions,
      refusal ?? {
        id: unknown ? 'unknown-action' : 'target-kind',
        status: 'UNMET',
        label: unknown
          ? 'Action inconnue pour cette capacité'
          : 'Cible incompatible avec cette capacité',
      },
    ],
  }
}
