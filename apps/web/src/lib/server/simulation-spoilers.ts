import {
  CONTAGION_LIMITS,
  moveFor,
  worksAtTheTable,
  type MorenaGame,
} from '@black-whale/ability-modules'
import type { EffectInstance, WorldEntity, WorldState } from '@black-whale/canon-engine'
import type { NenActionWheelEntry } from '@black-whale/nen-engine'
import { SimulationNotFoundError } from '@black-whale/simulation-engine'
import { loadAbilityVisibility } from './ability-visibility'
import { publicCharacterWhere } from './character-visibility'
import { prisma } from './db'
import { simulationStore } from './simulations'
import { locationSpoilerWhere } from '$lib/reconstruction/serverProjection'

export const SIMULATION_BRANCH_UNAVAILABLE = 'Unknown or hidden simulation branch.'

export interface SimulationVisibility {
  cap: number
  ability: (id: string) => boolean
  characterBySlug: ReadonlyMap<string, string>
  characterIds: ReadonlySet<string>
  locationIds: ReadonlySet<string>
}

export async function loadSimulationVisibility(
  cap: number | undefined,
): Promise<SimulationVisibility | null> {
  if (cap === undefined) return null
  const [abilities, characters, locations] = await Promise.all([
    loadAbilityVisibility(),
    publicCharacterWhere(cap).then((where) =>
      prisma.character.findMany({ where, select: { id: true, slug: true } }),
    ),
    prisma.location.findMany({ where: locationSpoilerWhere(cap), select: { id: true } }),
  ])
  return {
    cap,
    ability: (id) => abilities.isVisible(id, cap),
    characterBySlug: new Map(characters.map(({ id, slug }) => [slug, id])),
    characterIds: new Set(characters.map(({ id }) => id)),
    locationIds: new Set(locations.map(({ id }) => id)),
  }
}

export const canUseSimulationAbility = (visibility: SimulationVisibility | null, id: string) =>
  visibility === null || visibility.ability(id)

export const canSeeSimulationOwner = (visibility: SimulationVisibility | null, slug: string) =>
  visibility === null || visibility.characterBySlug.has(slug)

export function canUseSimulationAction(
  visibility: SimulationVisibility | null,
  action: NenActionWheelEntry,
): boolean {
  return (
    visibility === null ||
    action.source?.kind !== 'chapter' ||
    action.source.chapter <= visibility.cap
  )
}

export const canSeeMorenaGame = (visibility: SimulationVisibility | null) =>
  visibility === null || visibility.cap >= CONTAGION_LIMITS.gameRevealedAtChapter

export function canUseMorenaTechnique(
  visibility: SimulationVisibility | null,
  kind: string,
): boolean {
  return worksAtTheTable(kind) && canUseSimulationAbility(visibility, moveFor(kind).hatsuId)
}

function canSeeEffect(visibility: SimulationVisibility, effect: EffectInstance): boolean {
  if (!visibility.ability(effect.abilityId)) return false
  const game = effect.attributes['game'] as MorenaGame | undefined
  if (effect.abilityId !== 'contagion' || !game) return true
  if (!canSeeMorenaGame(visibility)) return false
  return [game, game.previous].every((position) =>
    [position?.technique, position?.bookmark?.kind].every(
      (kind) => !kind || canUseMorenaTechnique(visibility, kind),
    ),
  )
}

async function checkStoredBranch(id: string, cap: number) {
  const row = await prisma.worldBranch.findFirst({
    where: {
      id,
      forkEvent: { chapter: { number: { lte: cap } } },
      events: {
        none: { OR: [{ chapterNumber: { gt: cap } }, { revealedAtChapter: { gt: cap } }] },
      },
    },
    select: { id: true },
  })
  if (!row) throw new SimulationNotFoundError(SIMULATION_BRANCH_UNAVAILABLE)
}

export async function loadVisibleSimulationBranch(
  id: string,
  visibility: SimulationVisibility | null,
) {
  if (visibility) await checkStoredBranch(id, visibility.cap)
  const state = await simulationStore.getBranchState(id)
  if (!visibility) return state
  const { branch, snapshot } = state
  if (
    branch.forkCursor.chapterNumber > visibility.cap ||
    snapshot.cursor.chapterNumber > visibility.cap ||
    Object.values(snapshot.effects).some((effect) => !canSeeEffect(visibility, effect))
  ) {
    throw new SimulationNotFoundError(SIMULATION_BRANCH_UNAVAILABLE)
  }
  return { branch, snapshot: projectSimulationWorld(snapshot, visibility) }
}

function canSeeEntity(entity: WorldEntity, visibility: SimulationVisibility): boolean {
  if (entity.kind === 'LOCATION') return visibility.locationIds.has(entity.id)
  if (entity.kind === 'CHARACTER') return visibility.characterIds.has(entity.id)
  return !entity.originalCharacterId || visibility.characterIds.has(entity.originalCharacterId)
}

export function projectSimulationWorld(
  snapshot: WorldState,
  visibility: SimulationVisibility | null,
): WorldState {
  if (!visibility) return snapshot
  const entities = Object.fromEntries(
    Object.entries(snapshot.entities).filter(([, entity]) => canSeeEntity(entity, visibility)),
  )
  const visibleReference = (id: string) =>
    !Object.hasOwn(snapshot.entities, id) || Object.hasOwn(entities, id)
  const knownEntity = (id: string) => Object.hasOwn(entities, id)
  return {
    ...snapshot,
    entities,
    bodyStates: Object.fromEntries(
      Object.entries(snapshot.bodyStates).filter(([id]) => knownEntity(id)),
    ),
    consciousnessByBody: Object.fromEntries(
      Object.entries(snapshot.consciousnessByBody).filter(
        ([body, consciousness]) =>
          knownEntity(body) && (!consciousness || knownEntity(consciousness)),
      ),
    ),
    knowledgeByObserver: Object.fromEntries(
      Object.entries(snapshot.knowledgeByObserver)
        .filter(([id]) => knownEntity(id))
        .map(([id, knowledge]) => [
          id,
          Object.fromEntries(
            Object.entries(knowledge).filter(
              ([, record]) => record.acquiredAt.chapterNumber <= visibility.cap,
            ),
          ),
        ]),
    ),
    effects: Object.fromEntries(
      Object.entries(snapshot.effects).filter(
        ([, effect]) =>
          canSeeEffect(visibility, effect) &&
          [effect.source, ...effect.targets].every(({ id }) => visibleReference(id)),
      ),
    ),
    presences: Object.fromEntries(
      Object.entries(snapshot.presences).filter(
        ([id, presence]) =>
          Object.hasOwn(entities, id) &&
          (!presence.locationId || visibility.locationIds.has(presence.locationId)),
      ),
    ),
    abilitiesByOwner: Object.fromEntries(
      Object.entries(snapshot.abilitiesByOwner)
        .filter(([id]) => Object.hasOwn(entities, id))
        .map(([id, abilities]) => [id, abilities.filter(visibility.ability)]),
    ),
  }
}

export function canUseSimulationEntity(
  snapshot: WorldState,
  visibility: SimulationVisibility | null,
  ref: string,
): boolean {
  return (
    visibility === null ||
    Object.hasOwn(snapshot.entities, ref) ||
    Object.hasOwn(snapshot.entities, visibility.characterBySlug.get(ref) ?? '')
  )
}
