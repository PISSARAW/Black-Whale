import { calculatePresencePosition } from '$lib/components/map/markerProjection'
import { describeError, log } from '@black-whale/archive/server/log'
import { nenRuntime } from '$lib/server/nen'
import {
  canUseMorenaTechnique,
  canUseSimulationAbility,
  canUseSimulationAction,
  canUseSimulationEntity,
  type SimulationVisibility,
} from './simulation-spoilers'
import { TABLE_KINDS, type MorenaGame } from '@black-whale/ability-modules'
import type { MapScene, WorldBranch, WorldState } from '@black-whale/canon-engine'
import type { Location } from '@black-whale/domain'
import { parseNenActionRequest, type AbilityActionPlan } from '@black-whale/nen-engine'

type BranchSnapshot = WorldState

export interface SimulationSelection {
  parameters?: Record<string, unknown>
  abilityId: string
  actionId: string | null
  actorId: string
  targetId: string | null
}

export function morenaState(snapshot: BranchSnapshot, visibility: SimulationVisibility | null) {
  const effects = Object.values(snapshot.effects)
  const network = effects.find(
    (entry) =>
      entry.abilityId === 'contagion' &&
      entry.attributes['cohortId'] === 'heil-ly-infected' &&
      Array.isArray(entry.attributes['memberIds']),
  )
  const gameEffect = effects
    .filter((entry) => entry.abilityId === 'contagion' && entry.attributes['game'])
    .sort((left, right) => right.startedAt.ordinal - left.startedAt.ordinal)[0]
  const game = (gameEffect?.attributes['game'] as MorenaGame | undefined) ?? null
  const members = morenaMembers(snapshot)

  return {
    networkEffectId: network?.id ?? null,
    ...morenaGameDetails(gameEffect),
    game,
    members,
    tableKinds: TABLE_KINDS.filter((kind) => canUseMorenaTechnique(visibility, kind)),
  }
}

/**
 * The plan the server would follow if the form were submitted as it stands.
 * It is the same call `activate` makes, so what the panel lists is what the
 * branch will receive — the page no longer merely claims that it is.
 */
async function planFor(
  snapshot: BranchSnapshot,
  selection: SimulationSelection,
): Promise<AbilityActionPlan | null> {
  if (!selection.actionId || !selection.actorId) return null
  try {
    return await nenRuntime.planInState(
      selection.abilityId,
      parseNenActionRequest({
        actorId: selection.actorId,
        interaction: selection.actionId,
        actionId: selection.actionId,
        parameters: selection.parameters,
        targets: selection.targetId ? [selection.targetId] : [],
        eventId: snapshot.cursor.eventId,
      }),
      snapshot,
    )
  } catch (error) {
    // A malformed selection must not cost the visitor the whole branch view.
    log.error('[simulations] plan', describeError(error))
    return null
  }
}

/** The actions the selected ability offers in this branch, with their visibility. */
async function actionsFor(snapshot: BranchSnapshot, selection: SimulationSelection) {
  if (!selection.actorId) return []
  try {
    return await nenRuntime.actionsInState(
      selection.abilityId,
      parseNenActionRequest({
        actorId: selection.actorId,
        interaction: 'activate',
        targets: selection.targetId ? [selection.targetId] : [],
        eventId: snapshot.cursor.eventId,
      }),
      snapshot,
    )
  } catch (error) {
    log.error('[simulations] actions', describeError(error))
    return []
  }
}

export async function visibleSimulationActions(
  snapshot: BranchSnapshot,
  selection: SimulationSelection,
  visibility: SimulationVisibility | null,
) {
  if (!canUseSimulationAbility(visibility, selection.abilityId)) return []
  const refs = [selection.actorId, ...(selection.targetId ? [selection.targetId] : [])]
  if (!refs.every((ref) => canUseSimulationEntity(snapshot, visibility, ref))) return []
  return (await actionsFor(snapshot, selection)).filter((action) =>
    canUseSimulationAction(visibility, action),
  )
}

export function visibleScenarioFacts(
  snapshot: BranchSnapshot,
  visibility: SimulationVisibility | null,
  parameters: Record<string, unknown>,
) {
  return Object.entries(parameters).every(([key, value]) => {
    if (key === 'targetAbilityId')
      return typeof value === 'string' && canUseSimulationAbility(visibility, value)
    // Little Eye creates little-eye-<animalId>. The host name is local to the
    // scenario, not a reference to an existing character or location.
    if (key === 'animalId')
      return typeof value === 'string' && /^[\p{L}\p{N}_-]{1,64}$/u.test(value)
    if (!visibility) return true
    if (/effectId$/i.test(key))
      return typeof value === 'string' && Object.hasOwn(snapshot.effects, value)
    if (!/Ids?$/.test(key)) return true
    const refs = Array.isArray(value) ? value : [value]
    return refs.every(
      (id) =>
        typeof id === 'string' &&
        (canUseSimulationEntity(snapshot, visibility, id) || visibility.locationIds.has(id)),
    )
  })
}

export async function simulationPlan(
  snapshot: BranchSnapshot,
  selection: SimulationSelection,
  visibility: SimulationVisibility | null,
): Promise<AbilityActionPlan | null> {
  if (!visibleScenarioFacts(snapshot, visibility, selection.parameters ?? {})) return null
  const plan = await planFor(snapshot, selection)
  if (!plan) return null
  return {
    abilityId: plan.abilityId,
    actionId: plan.actionId,
    status: plan.status,
    conditions: plan.conditions,
    targetSchema: plan.targetSchema,
    cost: plan.cost,
    projectedEffects: plan.projectedEffects.filter(
      ({ abilityId, targets }) =>
        canUseSimulationAbility(visibility, abilityId) &&
        targets.every((id) => canUseSimulationEntity(snapshot, visibility, id)),
    ),
  }
}

/** Keep kernel metadata, knowledge, and effect attributes in the server. */
export function projectSimulationBranch(branch: WorldBranch, snapshot: BranchSnapshot) {
  return {
    branch: {
      id: branch.id,
      rulePolicy: branch.rulePolicy,
      forkCursor: {
        chapterNumber: branch.forkCursor.chapterNumber,
        ordinal: branch.forkCursor.ordinal,
      },
    },
    snapshot: {
      cursor: { ordinal: snapshot.cursor.ordinal },
      entities: Object.values(snapshot.entities).map(({ id, kind, label }) => ({
        id,
        kind,
        label,
      })),
      effects: Object.values(snapshot.effects).map(({ id, abilityId, kind, state }) => ({
        id,
        abilityId,
        kind,
        state,
      })),
    },
  }
}

/**
 * The branch drawn on the deck plan rather than counted.
 *
 * The scene panel used to report three numbers — markers, effect links, aura
 * layers — which is a summary of a map, not a map. The projection that places a
 * canonical presence on the ship SVG reads the same fields a branch marker
 * carries, so the branch is placed with it.
 */
export function sceneMarkers(scene: MapScene, snapshot: BranchSnapshot, locations: Location[]) {
  const presences = scene.markers.map((marker) => ({
    id: marker.entity.id,
    entityType: 'BODY' as const,
    entityId: marker.entity.id,
    locationId: marker.locationId,
    fromEventId: snapshot.cursor.eventId,
    precision: marker.precision,
    certainty: marker.certainty,
  }))

  /** Entities an effect of this branch starts from or lands on. */
  const touched = new Set(
    Object.values(snapshot.effects)
      .filter((effect) => effect.state !== 'ENDED')
      .flatMap((effect) => [effect.source.id, ...effect.targets.map((target) => target.id)]),
  )

  const markers = presences.map((presence, index) => {
    const placement = calculatePresencePosition(presence, presences, locations)
    const marker = scene.markers[index]
    return {
      id: presence.entityId,
      label: marker.label,
      x: placement.x,
      y: placement.y,
      tier: placement.tierId,
      locationLabel: placement.loc?.name ?? null,
      state:
        marker.certainty === 'CONFIRMED'
          ? ('confirmed' as const)
          : marker.certainty === 'PROBABLE'
            ? ('believed' as const)
            : ('outdated' as const),
      // Highlighted rather than "the observer": on this map the entities worth
      // picking out are the ones the branch's own effects reach. An effect names
      // the character, while a marker is usually their body, so the body's owner
      // counts too — otherwise the entity an ability just hit is not marked.
      isObserver:
        touched.has(presence.entityId) ||
        touched.has(snapshot.entities[presence.entityId]?.originalCharacterId ?? ''),
    }
  })

  // The deck most of the scene stands on is the one worth drawing.
  const counts = new Map<string, number>()
  for (const marker of markers) {
    if (marker.tier) counts.set(marker.tier, (counts.get(marker.tier) ?? 0) + 1)
  }
  const tier = [...counts.entries()].sort((left, right) => right[1] - left[1])[0]?.[0] ?? null

  return { markers, tier }
}

function morenaMembers(snapshot: BranchSnapshot) {
  const effects = Object.values(snapshot.effects)
  return effects.flatMap((entry) => {
    if (entry.abilityId !== 'contagion' || typeof entry.attributes['memberId'] !== 'string')
      return []
    return [
      {
        effectId: entry.id,
        memberId: entry.attributes['memberId'] as string,
        label:
          snapshot.entities[entry.attributes['memberId'] as string]?.label ??
          String(entry.attributes['memberId']),
        level: Number(entry.attributes['level'] ?? 0),
        kills: Number(entry.attributes['kills'] ?? 0),
      },
    ]
  })
}

function morenaGameDetails(gameEffect: BranchSnapshot['effects'][string] | undefined) {
  return {
    gameEffectId: gameEffect?.id ?? null,
    gameEffectState: gameEffect?.state ?? null,
    candidateId:
      typeof gameEffect?.attributes['candidateId'] === 'string'
        ? gameEffect.attributes['candidateId']
        : null,
    witnessed: gameEffect?.attributes['witnessedMurder'] === true,
  }
}
