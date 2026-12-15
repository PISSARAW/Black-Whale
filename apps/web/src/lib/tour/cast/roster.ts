/**
 * The world state, read as a cast list.
 *
 * The one place the walk touches the timeline, and it touches it exactly where
 * `/ship` does: the presences of `getWorldState` at the selected event. The
 * tour does not re-derive positions from `mapTrajectory` — the map already does
 * that, once, in the compiler, and a second derivation is a divergence waiting
 * for the two to be edited apart. What comes out of here is the same set of
 * bodies the map draws markers for, trimmed to what a walkable room needs.
 *
 * Pure, and deliberately so: the server hands in rows and a catalogue, this
 * hands back a payload, and the whole projection is testable without a database.
 */
import type { CastBeast, CastMember, CastNenProfile, StandingBeast } from './types'

/** A body, as the world state gives it. */
export interface RosterBody {
  id: string
  originalCharacterId: string | null
}

/** Whose face a body is wearing, when it is not its own. */
export interface RosterAppearance {
  entityId: string
  appearanceCharacterId: string | null
}

/** A position, as the world state gives it. */
export interface RosterPresence {
  evidence?: CastMember['evidence']
  entityId: string
  locationId: string | null
  precision: string
  fromEvent?: { chapterId?: string | null } | null
}

/** A catalogue location, with the slug the blueprint names spaces by. */
export interface RosterLocation {
  id: string
  slug: string
  parentLocationId: string | null
}

/** A catalogue character, trimmed to what the walk reads off it. */
export interface RosterCharacter {
  id: string
  canonicalName: string
  factionId?: string | null
  shipLocation?: { role?: string } | null
  nen?: {
    type?: string
    typeLabel?: string
    confirmed?: boolean
    techniques?: string[]
    awakenedFromChapterId?: string
    tourConduct?: Array<{
      fromChapterId: string
      mode: 'ten' | 'zetsu'
      concealedWithIn: boolean
      enRadius: number | null
    }>
  } | null
  guardianBeast?: {
    silhouette: string
    sourceChapterId: string
    standsWith?: string
  } | null
  mapTrajectory?: ReadonlyArray<{
    location: string
    fromChapterId: string
    outsideDoorOf?: string
  }>
}

/** An ability, reduced to who owns it and what the walk would call it. */
export interface RosterAbility {
  ownerId: string | null
  /** The tour kind, or null for a technique the walk does not carry. */
  kind: string | null
}

export interface RosterInput {
  bodies: readonly RosterBody[]
  appearances: readonly RosterAppearance[]
  presences: readonly RosterPresence[]
  locations: readonly RosterLocation[]
  catalogue: readonly RosterCharacter[]
  abilities: readonly RosterAbility[]
  /** The selected event chapter, already bounded by the reader's spoiler cap. */
  chapterNumber?: number | null
}

function chapterOf(reference: string | undefined): number | null {
  const match = /^ch-(\d+)(?:\.(\d+))?$/.exec(reference ?? '')
  return match ? Number(match[1]) + Number(match[2] ?? 0) / 1000 : null
}

/** Project only the Nen this event is allowed to know about. */
function nenAt(
  character: RosterCharacter,
  chapterNumber: number | null | undefined,
): CastNenProfile | null {
  if (!character.nen) return null
  const awakenedFromChapter = chapterOf(character.nen.awakenedFromChapterId)
  if (
    chapterNumber !== null &&
    chapterNumber !== undefined &&
    awakenedFromChapter !== null &&
    chapterNumber < awakenedFromChapter
  )
    return null
  const visible = (character.nen.tourConduct ?? []).filter((snapshot) => {
    const chapter = chapterOf(snapshot.fromChapterId)
    return chapter !== null && (chapterNumber == null || chapter <= chapterNumber)
  })
  const conduct = visible.at(-1) ?? {
    mode: 'ten' as const,
    concealedWithIn: false,
    enRadius: null,
  }
  return {
    techniques: [...(character.nen.techniques ?? [])],
    awakenedFromChapter,
    conduct: {
      mode: conduct.mode,
      concealedWithIn: conduct.concealedWithIn,
      enRadius: conduct.enRadius,
    },
  }
}

/**
 * How precisely a position has to be known before the walk will stand somebody
 * in it.
 *
 * The line is drawn at *a place the blueprint draws*, not at a room. The
 * catalogue names where a body is — the Heil-Ly office, the central hospital,
 * the standard cabins — and `precision` says what kind of place that is, not
 * how sure the archive is of it: a family office is `ZONE` because it is a
 * suite rather than a cabin, and the position is exactly as attested as a
 * prince's room number. Refusing those left decks 2 to 5 empty while the same
 * bodies stood on `/ship`, which is the divergence this folder exists to
 * prevent.
 *
 * What stays out is what has no place to stand in: `TIER` is a deck and a deck
 * is not a room, and `UNKNOWN` is the archive saying it has lost them. Those
 * are still on the map with their badge, and still not in the walk.
 */
const EXACT = 'EXACT_ROOM'
const PLACEABLE: ReadonlySet<string> = new Set([EXACT, 'ZONE'])

/** A location and everything under it, by slug. */
function slugsUnder(locations: readonly RosterLocation[]): Map<string, string[]> {
  const children = new Map<string, RosterLocation[]>()
  for (const location of locations) {
    const parent = location.parentLocationId
    if (!parent) continue
    children.set(parent, [...(children.get(parent) ?? []), location])
  }
  const answer = new Map<string, string[]>()
  for (const location of locations) {
    const found: string[] = []
    const pending = [location]
    while (pending.length > 0) {
      const current = pending.pop()!
      found.push(current.slug)
      pending.push(...(children.get(current.id) ?? []))
    }
    answer.set(location.id, found)
  }
  // The ids the archive uses are slugs already in every file but the database's
  // own primary keys; keeping both spellings costs a line and saves a lookup
  // that silently answers nothing.
  for (const location of locations) {
    if (!answer.has(location.slug)) answer.set(location.slug, answer.get(location.id)!)
  }
  return answer
}

/** The beast a character declares, resolved to what the walk needs of it. */
function beastOf(character: RosterCharacter): CastBeast | null {
  const declared = character.guardianBeast
  if (!declared) return null
  return {
    ownerId: character.id,
    ownerName: character.canonicalName,
    silhouette: declared.silhouette as CastBeast['silhouette'],
    sourceChapterId: declared.sourceChapterId,
  }
}

/** Which techniques the walk carries for each owner, by character id. */
function repertoiresOf(abilities: readonly RosterAbility[]): Map<string, string[]> {
  const found = new Map<string, string[]>()
  for (const ability of abilities) {
    if (!ability.ownerId || !ability.kind) continue
    found.set(ability.ownerId, [...(found.get(ability.ownerId) ?? []), ability.kind])
  }
  return found
}

/** The indexes one pass over the world state needs, built once. */
function indexesOf(input: RosterInput) {
  return {
    bodies: new Map(input.bodies.map((body) => [body.id, body])),
    faces: new Map(input.appearances.map((one) => [one.entityId, one.appearanceCharacterId])),
    catalogue: new Map(input.catalogue.map((character) => [character.id, character])),
    under: slugsUnder(input.locations),
    repertoires: repertoiresOf(input.abilities),
  }
}

/** Whose face this body is wearing, falling back to whose body it is. */
function identityOf(entityId: string, indexes: ReturnType<typeof indexesOf>): string | null {
  const face = indexes.faces.get(entityId)
  if (face) return face
  return indexes.bodies.get(entityId)?.originalCharacterId ?? null
}

/** One catalogued person, as the walk reads them. */
interface DescriptionInput {
  character: RosterCharacter
  presence: RosterPresence
  indexes: ReturnType<typeof indexesOf>
  chapterNumber?: number | null
}

function identityFields(
  character: RosterCharacter,
  indexes: ReturnType<typeof indexesOf>,
  chapterNumber?: number | null,
) {
  return {
    role: character.shipLocation?.role ?? '',
    nen: nenAt(character, chapterNumber),
    factionId: character.factionId ?? null,
    hatsu: indexes.repertoires.get(character.id) ?? [],
    beast: beastOf(character),
  }
}

function describe({ character, presence, indexes, chapterNumber }: DescriptionInput): CastMember {
  const locations = indexes.under.get(presence.locationId ?? '') ?? []
  const outsideDoorOf = presence.evidence ? null : outsideDoorFor(character, presence, locations)
  const optionalLocation = outsideDoorOf ? { outsideDoorOf } : {}
  const approximation = presence.precision === EXACT ? {} : { approximate: true as const }
  return {
    characterId: character.id,
    name: character.canonicalName,
    locations,
    ...(presence.evidence ? { evidence: presence.evidence } : {}),
    since: presence.fromEvent?.chapterId ?? null,
    ...identityFields(character, indexes, chapterNumber),
    ...optionalLocation,
    // Carried rather than recomputed downstream: the spot inside a suite is
    // the walk's, and the card has to be able to say so.
    ...approximation,
  }
}

/** The explicit outside-door room or interior space attached to the active trajectory leg. */
function outsideDoorFor(
  character: RosterCharacter,
  presence: RosterPresence,
  locations: readonly string[],
): string | null {
  const trajectory = character.mapTrajectory
  if (!trajectory) return null
  const legs = trajectory.filter((leg) => locations.includes(leg.location))
  const exact = legs.filter((leg) => leg.location === locations[0])
  const candidates = exact.length > 0 ? exact : legs
  const since = presence.fromEvent?.chapterId?.split('.')[0]
  const current = since ? candidates.filter((leg) => leg.fromChapterId.split('.')[0] === since) : []
  if (current.length === 1) return current[0].outsideDoorOf ?? null
  if (candidates.length === 1) return candidates[0].outsideDoorOf ?? null
  return null
}

/**
 * One presence, as a cast member — or null when it is not one the walk can use.
 *
 * The identity is read the way the map reads it: a body wearing somebody else's
 * face travels under that face, which is what keeps a revelation the reader has
 * not reached out of the corridor they are standing in.
 */
function memberFrom(
  presence: RosterPresence,
  indexes: ReturnType<typeof indexesOf>,
  chapterNumber?: number | null,
): CastMember | null {
  if (!PLACEABLE.has(presence.precision) || !presence.locationId) return null
  const characterId = identityOf(presence.entityId, indexes)
  const character = characterId ? indexes.catalogue.get(characterId) : undefined
  return character ? describe({ character, presence, indexes, chapterNumber }) : null
}

/**
 * Who is aboard, where, at this event.
 *
 * The reader's cap has already been applied upstream — the world state is built
 * from events under it — so nothing past it can leak through this function,
 * because it was never in its input.
 */
export function rosterFrom(input: RosterInput): {
  members: CastMember[]
  beasts: StandingBeast[]
} {
  const indexes = indexesOf(input)
  const members: CastMember[] = []
  const placed = new Set<string>()
  for (const presence of input.presences) {
    const member = memberFrom(presence, indexes, input.chapterNumber)
    if (!member || placed.has(member.characterId)) continue
    placed.add(member.characterId)
    members.push(member)
  }

  // Beasts whose owner the archive never places — the real Woble — and which
  // said, in `data/`, whose position they keep instead. Resolved here so the
  // walk never has to know that the substitution happened.
  const beasts: StandingBeast[] = []
  for (const character of input.catalogue) {
    const declared = character.guardianBeast
    if (!declared?.standsWith || placed.has(character.id)) continue
    const beast = beastOf(character)
    if (beast) beasts.push({ ...beast, standsWithId: declared.standsWith })
  }

  return { members, beasts }
}
