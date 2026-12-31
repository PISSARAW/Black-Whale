import { eventDetail } from './character-timeline.js'
import { readIdentityRevealChapter } from './character-visibility'

/**
 * Shaping the character page's view model.
 *
 * Two sources answer to different rules. The JSON catalogue is hand-written
 * and sparse, so every optional field is normalised here rather than in the
 * template — a missing `biography` must reach the page as `[]`, not as
 * `undefined` the markup has to guard. The database rows are complete but
 * temporal, and flatten to chapter numbers.
 */

export interface CharacterProfile {
  id: string
  slug: string
  canonicalName: string
  aliases: string[]
  identity: CharacterIdentity | null
  shipLocation: ShipLocation | null
  factionId: string | null
  firstVisibleChapter: number | null
  description: string | null
  biography: string[]
  abilitiesAndPowers: string | null
  equipment: EquipmentRecord[]
  nen: NenRecord | null
  mangaAppearances: MangaAppearance[]
  battles: NamedEncounter[]
  competitions: NamedEncounter[]
  abilities: AbilityRecord[]
  modifiedAt: string
  sources: Array<{ chapterId: string; note?: string }>
}

export interface CharacterIdentity {
  status: string
  description: string
  counterpartId: string
  counterpartLabel: string
}

export interface ShipLocation {
  tier?: number
  room?: string
  status?: string
  role?: string | null
}

export interface EquipmentRecord {
  name: string
  description: string
}

export interface NenRecord {
  type: string
  typeLabel?: string
  secondaryTypeLabels?: string[]
  overview?: string
  combatProficiency?: string
  techniques?: string[]
}

export interface MangaAppearance {
  chapter: number
  status: string
  title?: string
}

export type NamedEncounter = string | { label?: string; name?: string }

export interface HistoryEntry {
  label: string
  chapter: number
  untilChapter: number | null
  detail: string | null
}

export interface AffiliationEntry {
  name: string
  role: string
  status: string
  chapter: number
  untilChapter: number | null
}

export interface CatalogCharacterRecord {
  id: string
  canonicalName?: string
  aliases?: string[]
  identity?: CharacterIdentity
  shipLocation?: ShipLocation
  factionId?: string | null
  description?: string | null
  biography?: string[]
  abilitiesAndPowers?: string
  equipment?: EquipmentRecord[]
  nen?: NenRecord
  mangaAppearances?: MangaAppearance[]
  battles?: NamedEncounter[]
  competitions?: NamedEncounter[]
  firstAppearanceChapterId?: string | null
  identityRevealedInChapterId?: string
  modifiedAt?: string
  sources?: Array<{ chapterId: string; note?: string }>
}

export interface AbilityRecord {
  id: string
  ownerId?: string | null
  userIds?: string[]
  name?: string
  alternateNames?: string[]
  category?: string
  secondaryCategories?: string[]
  description?: string
}

interface HistoryEvent {
  summary?: string | null
  title?: string | null
  chapter: { number: number }
}

interface CharacterHistoryRecord {
  roles?: Array<{
    roleName: string
    fromEvent: HistoryEvent
    untilEvent?: HistoryEvent | null
  }>
  assignments?: Array<{
    officialRole: string
    fromEvent: HistoryEvent
    untilEvent?: HistoryEvent | null
  }>
  affiliations?: Array<{
    faction: { name: string }
    role: string
    status: string
    fromEvent: HistoryEvent
    untilEvent?: HistoryEvent | null
  }>
}

function profileIdentity(jsonCharacter: CatalogCharacterRecord) {
  return {
    id: jsonCharacter.id,
    slug: jsonCharacter.id,
    canonicalName: jsonCharacter.canonicalName || '',
    aliases: jsonCharacter.aliases || [],
    identity: jsonCharacter.identity || null,
    shipLocation: jsonCharacter.shipLocation || null,
    factionId: jsonCharacter.factionId || null,
  }
}

function profileHistory(jsonCharacter: CatalogCharacterRecord) {
  return {
    description: jsonCharacter.description || null,
    biography: jsonCharacter.biography || [],
    abilitiesAndPowers: jsonCharacter.abilitiesAndPowers || null,
    equipment: jsonCharacter.equipment || [],
    nen: jsonCharacter.nen || null,
    mangaAppearances: jsonCharacter.mangaAppearances || [],
    battles: jsonCharacter.battles || [],
    competitions: jsonCharacter.competitions || [],
  }
}

/** Normalises one catalogue entry, attaching the abilities that point at it. */
export function buildCharacterProfile(
  jsonCharacter: CatalogCharacterRecord,
  abilities: AbilityRecord[],
  firstVisibleChapter: number | null,
): CharacterProfile {
  return {
    ...profileIdentity(jsonCharacter),
    firstVisibleChapter,
    ...profileHistory(jsonCharacter),
    abilities: abilities.filter(
      (ability) =>
        ability.ownerId === jsonCharacter.id || ability.userIds?.includes(jsonCharacter.id),
    ),
    modifiedAt: jsonCharacter.modifiedAt ?? '2026-11-13',
    sources: jsonCharacter.sources ?? [],
  }
}

/**
 * Remove catalogue fields that have no chapter boundary.
 *
 * These values may summarize the character through the latest published
 * chapter. Sending them and merely collapsing their sections in the browser is
 * still a spoiler leak. Dated timelines, roles and appearances are filtered by
 * their own loaders and therefore remain useful to a capped reader.
 */
export function maskUndatedCharacterProfile(profile: CharacterProfile): CharacterProfile {
  return {
    ...profile,
    aliases: [],
    identity: null,
    shipLocation: null,
    factionId: null,
    description: null,
    biography: [],
    abilitiesAndPowers: null,
    equipment: [],
    nen: null,
    battles: [],
    competitions: [],
    abilities: [],
    sources: profile.sources.filter((source) => source.chapterId === 'ch-unknown'),
  }
}

/**
 * Roles and official assignments as one chronological list.
 *
 * They are separate tables but the same thing to a reader: what this person
 * was, and until when. A reader's cap hides everything that starts past it and
 * truncates an end that runs past it — a role still held at the cap reads as
 * held "through" it rather than revealing chapters the reader has not reached.
 */
export function buildRoleHistory(
  character: CharacterHistoryRecord | null,
  spoilerCap: number | null = null,
): HistoryEntry[] {
  const started = (chapter: number) => spoilerCap === null || chapter <= spoilerCap
  const ended = (chapter: number | null) =>
    spoilerCap !== null && chapter !== null ? Math.min(chapter, spoilerCap) : chapter

  return [
    ...(character?.roles || [])
      .filter((role) => started(role.fromEvent.chapter.number))
      .map((role) => ({
        label: role.roleName,
        chapter: role.fromEvent.chapter.number,
        untilChapter: ended(role.untilEvent?.chapter.number || null),
        detail: eventDetail(role.fromEvent),
      })),
    ...(character?.assignments || [])
      .filter((assignment) => started(assignment.fromEvent.chapter.number))
      .map((assignment) => ({
        label: assignment.officialRole,
        chapter: assignment.fromEvent.chapter.number,
        untilChapter: ended(assignment.untilEvent?.chapter.number || null),
        detail: eventDetail(assignment.fromEvent),
      })),
  ]
}

/** Faction memberships flattened to the chapters they span, capped like roles. */
export function buildAffiliations(
  character: CharacterHistoryRecord | null,
  spoilerCap: number | null = null,
): AffiliationEntry[] {
  return (character?.affiliations || [])
    .filter(
      (membership) => spoilerCap === null || membership.fromEvent.chapter.number <= spoilerCap,
    )
    .map((membership) => ({
      name: membership.faction.name,
      role: membership.role,
      status: membership.status,
      chapter: membership.fromEvent.chapter.number,
      untilChapter:
        spoilerCap !== null && membership.untilEvent
          ? Math.min(membership.untilEvent.chapter.number, spoilerCap)
          : membership.untilEvent?.chapter.number || null,
    }))
}

/**
 * The chapter a character may first be seen in, read off their catalogue id.
 *
 * Returns null when the catalogue has no first appearance, which means "no
 * restriction" — an unknown debut must not hide the character from everyone.
 */
export function readFirstAppearanceChapter(jsonCharacter: {
  firstAppearanceChapterId?: string | null
}): number | null {
  const match = jsonCharacter.firstAppearanceChapterId?.match(/ch-(\d+)/)
  return match ? Number.parseInt(match[1]) : null
}

/**
 * Whether a character may be shown to a reader who has stopped at `spoilerLimit`.
 *
 * An absent limit or an unknown debut both mean "no restriction". Parse the id
 * with readFirstAppearanceChapter rather than Number.parseInt: ids look like
 * 'ch-349', so a direct parse yields NaN and silently reveals everyone.
 */
export function isVisibleAtSpoilerLimit(
  jsonCharacter: { firstAppearanceChapterId?: string | null; identityRevealedInChapterId?: string },
  spoilerLimit?: number,
): boolean {
  if (spoilerLimit === undefined || spoilerLimit === null) return true
  const firstChapter = readFirstAppearanceChapter(jsonCharacter) ?? 0
  const identityChapter = readIdentityRevealChapter(jsonCharacter) ?? 0
  return Math.max(firstChapter, identityChapter) <= spoilerLimit
}
