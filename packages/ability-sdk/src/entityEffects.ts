import type {
  EntityRef,
  PresenceCertainty,
  PresencePrecision,
  ProposedWorldEvent,
  WorldEntityKind,
} from '@black-whale/canon-engine'
import {
  actorRef,
  bodyRef,
  param,
  resolve,
  targetRefs,
  type EffectBuilder,
  type Resolvable,
} from './context.js'

export interface MoveOptions {
  entity?: Resolvable<EntityRef | undefined>
  locationId?: Resolvable<string | undefined>
  precision?: PresencePrecision
  certainty?: PresenceCertainty
  probability?: number
}

export const moveEntity =
  (options: MoveOptions = {}): EffectBuilder =>
  (ctx) => {
    const entity = options.entity
      ? resolve(options.entity, ctx)
      : (targetRefs(ctx)[0] ?? actorRef(ctx))
    const locationId = options.locationId
      ? resolve(options.locationId, ctx)
      : param(ctx, 'locationId')
    if (!entity || !locationId) return []
    return [
      {
        type: 'ENTITY_MOVED',
        payload: {
          presence: {
            entity,
            locationId,
            precision: options.precision ?? 'EXACT_ROOM',
            certainty: options.certainty ?? 'CONFIRMED',
            observedAtEventId: ctx.eventId,
            ...(options.probability === undefined ? {} : { probability: options.probability }),
          },
        },
      },
    ]
  }

/** Kept for the original SDK surface: a teleport is a move with no path. */
export const teleport = (): EffectBuilder => (ctx) => {
  const entity =
    ctx.targetRefs?.[0] ??
    (ctx.targets[0] ? { id: ctx.targets[0], kind: 'OBJECT' as const } : undefined)
  const locationId = param(ctx, 'locationId')
  return entity && locationId
    ? [
        {
          type: 'ENTITY_MOVED',
          payload: {
            presence: { entity, locationId, precision: 'EXACT_ROOM', certainty: 'CONFIRMED' },
          },
        },
      ]
    : []
}

// ──────────────────────────────────────────────
// Entities
// ──────────────────────────────────────────────

export interface SpawnOptions {
  /** Keep a stable identity across dismissals and later summons. */
  reuseExisting?: boolean
  id: Resolvable<string>
  label: Resolvable<string>
  kind?: WorldEntityKind
  metadata?: Resolvable<Record<string, unknown>>
  originalCharacterId?: string
}

/** Registers the Nen beast, cohort, portal or construct an ability brings into being. */
export const spawnNenEntity =
  (options: SpawnOptions): EffectBuilder =>
  (ctx) => {
    const id = resolve(options.id, ctx)
    if (
      options.reuseExisting &&
      ctx.worldState?.entities[id]?.kind === (options.kind ?? 'NEN_ENTITY')
    )
      return []
    return [
      {
        type: 'ENTITY_REGISTERED',
        payload: {
          entity: {
            id,
            kind: options.kind ?? 'NEN_ENTITY',
            label: resolve(options.label, ctx),
            ...(options.originalCharacterId
              ? { originalCharacterId: options.originalCharacterId }
              : {}),
            ...(options.metadata ? { metadata: resolve(options.metadata, ctx) } : {}),
          },
        },
      },
    ]
  }

// ──────────────────────────────────────────────
// Bodies and consciousnesses
// ──────────────────────────────────────────────

export interface BodyStateOptions {
  bodyId?: Resolvable<string | undefined>
  state: Resolvable<string>
}

export const bodyState =
  (options: BodyStateOptions): EffectBuilder =>
  (ctx) => {
    // The fallback resolves the target's *body*: a state is carried by a body,
    // and handing the reducer a character id would abort the whole step.
    const bodyId = options.bodyId
      ? resolve(options.bodyId, ctx)
      : (param(ctx, 'bodyId') ?? bodyRef(ctx, targetRefs(ctx)[0])?.id)
    return bodyId
      ? [{ type: 'BODY_STATE_CHANGED', payload: { bodyId, state: resolve(options.state, ctx) } }]
      : []
  }

export const transferConsciousness = (): EffectBuilder => (ctx) => {
  const consciousnessId = String(ctx.parameters?.['consciousnessId'] ?? ctx.actorId)
  const fromBodyId = param(ctx, 'fromBodyId')
  const toBodyId = ctx.targetRefs?.[0]?.id ?? ctx.targets[0]
  return toBodyId
    ? [{ type: 'CONSCIOUSNESS_TRANSFERRED', payload: { consciousnessId, fromBodyId, toBodyId } }]
    : []
}

/**
 * Grimmel's arrow: two consciousnesses change bodies in one indivisible step.
 * Emitting them separately would leave a frame where a body holds nobody.
 */
export const soulSwap =
  (): EffectBuilder =>
  (ctx): ProposedWorldEvent[] => {
    const firstConsciousness = param(ctx, 'consciousnessId')
    const firstBody = param(ctx, 'fromBodyId')
    const secondConsciousness = param(ctx, 'otherConsciousnessId')
    const secondBody = param(ctx, 'toBodyId') ?? targetRefs(ctx)[0]?.id
    if (!firstConsciousness || !firstBody || !secondConsciousness || !secondBody) return []
    return [
      {
        type: 'CONSCIOUSNESS_TRANSFERRED',
        payload: {
          consciousnessId: firstConsciousness,
          fromBodyId: firstBody,
          toBodyId: secondBody,
        },
      },
      {
        type: 'CONSCIOUSNESS_TRANSFERRED',
        payload: {
          consciousnessId: secondConsciousness,
          fromBodyId: secondBody,
          toBodyId: firstBody,
        },
      },
    ]
  }
