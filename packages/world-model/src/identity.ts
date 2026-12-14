import type {
  AppearanceState,
  Body,
  BodyOccupancy,
  Character,
  Consciousness,
} from '@black-whale/domain'

/** Active records for one instant, already filtered to the reader's knowledge. */
export interface IdentitySnapshot {
  characters: readonly Pick<Character, 'id' | 'slug'>[]
  bodies: readonly Pick<Body, 'id' | 'originalCharacterId' | 'bodyType'>[]
  appearances: readonly Pick<
    AppearanceState,
    'id' | 'entityId' | 'entityType' | 'appearanceCharacterId' | 'cause'
  >[]
  occupancies: readonly Pick<
    BodyOccupancy,
    'id' | 'bodyId' | 'consciousnessId' | 'occupancyType' | 'certainty'
  >[]
  consciousnesses: readonly Pick<Consciousness, 'id' | 'originCharacterId' | 'consciousnessType'>[]
}

export type IdentityReason =
  | 'UNKNOWN_OWNER'
  | 'NON_ORIGINAL'
  | 'MULTIPLE_BODIES'
  | 'MASKED'
  | 'IMPERSONATED'
  | 'UNCERTAIN_OCCUPANCY'
  | 'DISPLACED_CONSCIOUSNESS'

export interface BodyIdentity {
  bodyId: string
  /** Only a non-null slug may receive a character-level observation. */
  slug: string | null
  reasons: IdentityReason[]
  appearanceIds: string[]
  occupancyIds: string[]
  consciousnessIds: string[]
}

type OwnerIndex = Map<string, BodyIdentity[]>
type Face = IdentitySnapshot['appearances'][number]
type Occupant = IdentitySnapshot['occupancies'][number]

function block(result: BodyIdentity, reason: IdentityReason) {
  result.slug = null
  if (!result.reasons.includes(reason)) result.reasons.push(reason)
}

function initialIdentities(world: IdentitySnapshot) {
  const characters = new Map(world.characters.map((c) => [c.id, c.slug]))
  const byBody = new Map<string, BodyIdentity>()
  const byOwner: OwnerIndex = new Map()
  for (const body of world.bodies) {
    const owner = body.originalCharacterId
    const result: BodyIdentity = {
      bodyId: body.id,
      slug: owner ? (characters.get(owner) ?? null) : null,
      reasons: [],
      appearanceIds: [],
      occupancyIds: [],
      consciousnessIds: [],
    }
    byBody.set(body.id, result)
    if (!result.slug) block(result, 'UNKNOWN_OWNER')
    if (body.bodyType !== 'ORIGINAL') block(result, 'NON_ORIGINAL')
    if (!owner) continue
    const siblings = byOwner.get(owner) ?? []
    siblings.push(result)
    byOwner.set(owner, siblings)
  }
  blockDuplicates(byOwner)
  return { byBody, byOwner }
}

function blockDuplicates(byOwner: OwnerIndex) {
  for (const group of byOwner.values()) {
    if (group.length > 1) for (const result of group) block(result, 'MULTIPLE_BODIES')
  }
}

type Index = ReturnType<typeof initialIdentities>

function applyFace(index: Index, face: Face) {
  const wearer = face.entityType === 'NEN_ENTITY' ? undefined : index.byBody.get(face.entityId)
  const originals = index.byOwner.get(face.appearanceCharacterId ?? '') ?? []
  if (wearer) {
    wearer.appearanceIds.push(face.id)
    if (face.cause !== 'NATURAL' || !originals.includes(wearer)) block(wearer, 'MASKED')
  }
  // A second body wearing the same face compromises the original as well.
  for (const original of originals) {
    if (original === wearer) continue
    original.appearanceIds.push(face.id)
    block(original, 'IMPERSONATED')
  }
}

function recordOccupant(result: BodyIdentity, row: Occupant, mindId?: string) {
  result.occupancyIds.push(row.id)
  if (mindId && !result.consciousnessIds.includes(mindId)) result.consciousnessIds.push(mindId)
}

type Mind = IdentitySnapshot['consciousnesses'][number]

function applyHost(
  host: BodyIdentity,
  row: Occupant,
  source: { mind?: Mind; originals: BodyIdentity[] },
) {
  const { mind, originals } = source
  recordOccupant(host, row, mind?.id)
  const normal =
    row.occupancyType === 'ORIGINAL' &&
    row.certainty === 'CONFIRMED' &&
    mind?.consciousnessType === 'ORIGINAL' &&
    originals.includes(host)
  if (!normal || host.occupancyIds.length > 1) block(host, 'UNCERTAIN_OCCUPANCY')
}

function applyOccupant(index: Index, row: Occupant, mind?: Mind) {
  const host = index.byBody.get(row.bodyId)
  const originals = index.byOwner.get(mind?.originCharacterId ?? '') ?? []
  if (host) applyHost(host, row, { mind, originals })
  for (const original of originals) {
    if (original === host) continue
    recordOccupant(original, row, mind?.id)
    block(original, 'DISPLACED_CONSCIOUSNESS')
  }
}

function applyOccupants(index: Index, world: IdentitySnapshot) {
  const minds = new Map((world.consciousnesses ?? []).map((m) => [m.id, m]))
  for (const row of world.occupancies ?? []) {
    applyOccupant(index, row, minds.get(row.consciousnessId ?? ''))
  }
}

/** Never move a physical body on the strength of a borrowed face or mind. */
export function resolveBodyIdentities(world: IdentitySnapshot): BodyIdentity[] {
  const index = initialIdentities(world)
  for (const face of world.appearances) applyFace(index, face)
  applyOccupants(index, world)
  return [...index.byBody.values()]
}
