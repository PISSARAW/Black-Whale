import { localizedLoad } from '$lib/server/localized-load'
import { prisma } from '$lib/server/db'
import { readSpoilerLimit, readSpoilerProfile } from '$lib/server/spoiler'
import { loadAbilityVisibility } from '$lib/server/ability-visibility'
import { publicCharacterWhere } from '$lib/server/character-visibility'
import { readableEvent } from '$lib/server/eventReveals'
import { tourPositions } from '$lib/server/tourPositions'
import { positionMode } from '$lib/tour/cast/positionMode'
import { timeline } from '$lib/server/timeline'
import { selectEvent } from '@black-whale/canon-engine'
import { HATSU_PROFILES } from '$lib/nen/hatsuRegistry'
import { TOUR_HATSU_KINDS } from '$lib/tour/hatsu'
import { BODY_KINDS } from '$lib/tour/bodyKinds'
import {
  dossierFor,
  contextLinesFor,
  eventHatsuFor,
  inSlugSpace,
  rosterFrom,
  type CastDossier,
  type DossierAbility,
  type DossierCharacter,
  type RosterAbility,
  type RosterCharacter,
  type EventHatsuUse,
} from '$lib/tour/cast'
import type { CastMember, CastPayload } from '$lib/tour/cast'
import { NO_HOUR, shipHourOf, type ShipHour } from '$lib/tour/hour'
import { mangaViewById } from '$lib/tour/mangaViews'
import { mangaEventFor } from '$lib/tour/mangaEvent'
import characterCatalog from '../../../../../data/characters/characters.json'
import abilityCatalog from '../../../../../data/abilities/abilities.json'
import abilityUseCatalog from '../../../../../data/abilities/uses.json'
import factionCatalog from '../../../../../data/factions/factions.json'
import eventCatalog from '../../../../../data/events/events.json'
import objectCatalog from '../../../../../data/objects/objects.json'
import type { PageServerLoad } from './$types'
import { log, describeError } from '$lib/server/log'
import {
  auraObjectsThrough,
  auraTracesThrough,
  type AuraObjectRecord,
} from '$lib/tour/cast/auraSources'

/**
 * Who is aboard while the visitor walks.
 *
 * The walk used to load nothing: the ship is `blueprint.json`, and
 * `blueprint.json` is geometry. ADR-003 gives it people, and it takes them from
 * exactly where `/ship` takes its markers — `selectEvent` over the events under
 * the reader's cap, then `timeline.getWorldState`. The two surfaces cannot
 * disagree about who is in room 1014 because they are reading the same answer,
 * and the snapshot chantier of ADR-001 will make both cheaper on the same day.
 *
 * What crosses to the browser is a cast list, not a world state: a name, a
 * room, a role, a chapter, and two booleans. The walk needs nothing else, and
 * the payload is the place where that is enforced.
 */

/** Which of the walk's own kinds a technique falls under, or null. */
const KINDS_BY_ABILITY = new Map(HATSU_PROFILES.map((profile) => [profile.id, profile.kind]))
const CARRIED = new Set<string>(TOUR_HATSU_KINDS)

const abilities: (RosterAbility & { id: string })[] = (
  abilityCatalog as Array<{ id: string; ownerId?: string | null }>
).map((ability) => {
  const kind = KINDS_BY_ABILITY.get(ability.id as never)
  return {
    id: ability.id,
    ownerId: ability.ownerId ?? null,
    // A technique the walk does not carry is carried as `null` rather than
    // dropped: the conduct may only choose from what the tour can perform, and
    // that filter belongs here, once, where the catalogue is read.
    kind: kind && CARRIED.has(kind) ? kind : null,
  }
})

/**
 * The same catalogue, read for what a body can be *asked* rather than for what
 * it can do of its own accord.
 *
 * A wider notion of "carried" than the one above: the conduct may only choose a
 * technique `castInTour` performs, while an interview is only saying which of
 * somebody's techniques the visitor could try on them — and ADR-004 opened the
 * seventeen of `BODY_KINDS` for exactly that. Two questions, two sets, kept
 * apart on purpose.
 */
const PERFORMABLE = new Set<string>([...TOUR_HATSU_KINDS, ...BODY_KINDS])

const dossierAbilities: (DossierAbility & { id: string })[] = (
  abilityCatalog as Array<{ id: string; ownerId?: string | null; name: string }>
).map((ability) => {
  const kind = KINDS_BY_ABILITY.get(ability.id as never)
  return {
    id: ability.id,
    ownerId: ability.ownerId ?? null,
    name: ability.name,
    carried: Boolean(kind && PERFORMABLE.has(kind)),
  }
})

const factionNames = new Map(
  (factionCatalog as Array<{ id: string; name: string }>).map((faction) => [
    faction.id,
    faction.name,
  ]),
)

const catalogue = characterCatalog as unknown as RosterCharacter[]
const dossierCatalogue = new Map(
  (characterCatalog as unknown as DossierCharacter[]).map((character) => [character.id, character]),
)

interface CatalogDomainEvent {
  type: string
  payload?: {
    locationId?: string
    vestigeType?: string
    metadata?: Record<string, string | number | boolean>
  }
}

interface CatalogEvent {
  id: string
  chapter: number
  sequence: number
  events?: CatalogDomainEvent[]
}

function eventIsAfter(
  event: CatalogEvent,
  selected: { chapter: { number: number }; sequence: number },
): boolean {
  if (event.chapter !== selected.chapter.number) return event.chapter > selected.chapter.number
  return event.sequence > selected.sequence
}

function catalogVestige(domain: CatalogDomainEvent) {
  if (domain.type !== 'ENVIRONMENT_ALTERED') return null
  const payload = domain.payload
  if (!payload?.locationId || !payload.vestigeType) return null
  return {
    locationId: payload.locationId,
    vestige: { type: payload.vestigeType, metadata: payload.metadata },
  }
}

function vestigesThrough(selected: { id: string; chapter: { number: number }; sequence: number }) {
  const found: Record<string, import('$lib/tour/cast/types').TourVestige[]> = {}
  for (const event of eventCatalog as CatalogEvent[]) {
    if (eventIsAfter(event, selected)) continue
    for (const domain of event.events ?? []) {
      const entry = catalogVestige(domain)
      if (!entry) continue
      found[entry.locationId] = [...(found[entry.locationId] ?? []), entry.vestige]
    }
  }
  return found
}

/**
 * A dossier per body the walk will draw, cut at the reader's chapter.
 *
 * Built here and nowhere else, so the cut is made once on the server. A member
 * whose entry has vanished from the catalogue simply has no dossier: the panel
 * shows what it has, which is the same thing the fiche has always done.
 */
function dossiersFor(
  members: readonly CastMember[],
  timing: { cap: number | null; chapter: number; abilities: DossierAbility[] },
) {
  const found: Record<string, CastDossier> = {}
  for (const member of members) {
    const character = dossierCatalogue.get(member.characterId)
    if (!character) continue
    found[member.characterId] = dossierFor(character, {
      cap: timing.cap,
      chapter: timing.chapter,
      factions: factionNames,
      abilities: timing.abilities,
    })
  }
  return found
}

/**
 * The walk is a reconstruction of a ship, and it was one before it had anybody
 * in it. So a timeline that cannot be reached is an empty ship rather than a
 * failed page: the geometry, the light and every technique still work, and the
 * corridors are as empty as they were the day before ADR-003 — which is a state
 * this walk has always been able to be in.
 */
export const load: PageServerLoad = localizedLoad(async (event: Parameters<PageServerLoad>[0]) => {
  try {
    return await aboardAt(event)
  } catch (error) {
    log.error('Failed to load the cast for the tour', describeError(error))
    return { cast: empty(readSpoilerLimit(event.cookies) ?? null), hour: NO_HOUR }
  }
})

/** The cast at the projected event, and the hour that event happens at. */
interface Aboard {
  cast: CastPayload
  /**
   * Arbitrated here rather than in the browser — see `$lib/tour/hour`. The
   * hour is where the time is computed, so two clients cannot come to two
   * different skies for the same event by each doing the arithmetic
   * themselves.
   */
  hour: ShipHour
}

/**
 * The characters the reader has met, or null when they have set no cap.
 *
 * The same cut `/ship` makes: a body whose owner the reader has not met yet is
 * not in the walk either. Applied to characters rather than to presences,
 * because a presence names a body and a body is not a reveal.
 */
async function metBy(cap: number | null): Promise<Set<string> | null> {
  if (cap === null) return null
  const met = await prisma.character.findMany({
    where: await publicCharacterWhere(cap),
    select: { slug: true },
  })
  return new Set(met.map((character) => character.slug))
}

async function readableEvents(cap: number | null) {
  const available = await prisma.narrativeEvent.findMany({
    where: {
      occursOnBlackWhale: true,
      ...(cap !== null ? { chapter: { number: { lte: cap } } } : {}),
    },
    orderBy: [{ chapter: { number: 'asc' } }, { sequence: 'asc' }],
    include: { chapter: true },
  })
  return available.filter((e) => readableEvent(e.sourceId, cap ?? undefined))
}

type TourEvents = Awaited<ReturnType<typeof readableEvents>>
async function rosterAt(input: {
  world: Awaited<ReturnType<typeof timeline.getWorldState>>
  event: TourEvents[number]
  events: TourEvents
  url: URL
  cap: number | null
  visibleAbilities: RosterAbility[]
}) {
  const { world, event, url, cap, events, visibleAbilities } = input
  const locations = await prisma.location.findMany({
    where: cap === null ? undefined : { firstVisibleEvent: { chapter: { number: { lte: cap } } } },
    select: { id: true, slug: true, parentLocationId: true },
  })

  const projected = await tourPositions(world, {
    mode: positionMode(url),
    locations,
    maxChapter: cap ?? Math.max(...events.map((e) => e.chapter.number)),
    selected: { ...event, sourceId: event.sourceId ?? undefined },
  })
  const { members, beasts } = rosterFrom({
    ...inSlugSpace(world),
    ...(projected ? { presences: projected } : {}),
    locations,
    catalogue,
    abilities: visibleAbilities,
    chapterNumber: event.chapter.number,
  })

  return { members, beasts: projected ? [] : beasts }
}

const aboardAt = async ({ url, cookies }: Parameters<PageServerLoad>[0]): Promise<Aboard> => {
  const spoilerProfile = readSpoilerProfile(cookies)
  const cap = spoilerProfile?.maxChapter ?? null
  const events = await readableEvents(cap)
  const mangaView = mangaViewById(url.searchParams.get('mangaView'))
  const mangaEvent = mangaEventFor(events, mangaView)
  if (mangaView && !mangaEvent) return { cast: empty(cap), hour: NO_HOUR }
  const { event } = selectEvent(events, {
    eventId: mangaEvent?.id ?? url.searchParams.get('eventId'),
  })
  if (!event) return { cast: empty(cap), hour: NO_HOUR }

  const world = await timeline.getWorldState({ eventId: event.id })
  const [allowed, visibility] = await Promise.all([metBy(cap), loadAbilityVisibility()])
  const abilityIsVisible = ({ id }: { id: string }) => visibility.isVisible(id, cap ?? undefined)

  const { members, beasts } = await rosterAt({
    world,
    event,
    url,
    cap,
    events,
    visibleAbilities: abilities.filter(abilityIsVisible),
  })
  const aboard = allowed ? members.filter((member) => allowed.has(member.characterId)) : members

  const vestiges = vestigesThrough(event)

  return {
    cast: {
      eventId: event.id,
      chapterNumber: event.chapter.number,
      spoilerLimit: cap,
      members: aboard,
      beasts,
      dossiers: dossiersFor(aboard, {
        cap,
        chapter: event.chapter.number,
        abilities: dossierAbilities.filter(abilityIsVisible),
      }),
      dialogue: contextLinesFor(aboard, {
        id: event.id,
        chapter: event.chapter.number,
        title: event.title,
        summary: event.summary,
      }),
      eventHatsu: eventHatsuFor(abilityUseCatalog as EventHatsuUse[], {
        event: { chapter: event.chapter.number, title: event.title },
        kindFor: (id) =>
          abilityIsVisible({ id }) ? (KINDS_BY_ABILITY.get(id as never) ?? null) : null,
        carried: CARRIED,
      }),
      vestiges,
      auraTraces: auraTracesThrough(abilityUseCatalog, event.chapter.number),
      auraObjects: auraObjectsThrough(
        objectCatalog as unknown as AuraObjectRecord[],
        event.chapter.number,
      ),
    },
    // Read off the event rather than recomputed: the voyage clock runs once, at
    // compile time, and both the walk and `/ship` read what it stamped.
    hour: shipHourOf(event),
  }
}

/** No event under the cap: an empty ship, which is a true answer. */
function empty(spoilerLimit: number | null): CastPayload {
  return {
    eventId: null,
    chapterNumber: null,
    spoilerLimit,
    members: [],
    beasts: [],
    dossiers: {},
    dialogue: {},
    eventHatsu: {},
    vestiges: {},
    auraTraces: [],
    auraObjects: [],
  }
}
