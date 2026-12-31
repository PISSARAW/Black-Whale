import { chapterIndex, editorialCitations } from './editorial.js'
import { INHABITANT_INVARIANTS } from './inhabitants.js'
import { LIKENESS_INVARIANTS } from './likeness.js'
import type { Blueprint } from './schemas.js'
import {
  linksJoinRealSpaces,
  rankedClaimsCiteASource,
  spacesStandOnADeck,
  structuresFitTheirSpace,
  shipMeetsTheCatalogue,
} from './ship-invariants.js'
import type { Finding } from './types.js'

/**
 * The rules no single file can state.
 *
 * A schema says what one entry looks like. These say what the archive means:
 * that a reference points at something, that a source is never weaker than the
 * thing it sits inside, that the reader's spoiler cap can actually be applied.
 * ADR-001 calls this the contract before the data; it is the half that makes
 * the three families of defect found in the audit non-reproducible.
 */

import { finding, type Invariant } from './findings.js'
import {
  chapterReferencesAreWellFormed,
  nenConductIsCoherent,
  positionsNameARoom,
} from './chapter-invariants.js'

/** Every id in a file is used once. A duplicate silently wins or loses. */
const uniqueIds: Invariant = ({
  characters,
  abilities,
  factions,
  locations,
  objects,
  chapters,
  events,
}) => {
  const findings: Finding[] = []
  const check = (file: string, ids: readonly string[]) => {
    const seen = new Set<string>()
    for (const id of ids) {
      if (seen.has(id)) findings.push(finding('unique-ids', `${file}#${id}`, 'duplicate id'))
      seen.add(id)
    }
  }
  check(
    'characters',
    characters.map((entry) => entry.id),
  )
  check(
    'abilities',
    abilities.map((entry) => entry.id),
  )
  check(
    'factions',
    factions.map((entry) => entry.id),
  )
  check(
    'locations',
    locations.map((entry) => entry.id),
  )
  check(
    'objects',
    objects.map((entry) => entry.id),
  )
  check(
    'chapters',
    chapters.map((entry) => entry.id),
  )
  check(
    'events',
    events.map((entry) => entry.id),
  )
  return findings
}

/** One reference to check, named so the report can point at it. */
interface Reference {
  rule: string
  where: string
  value: string | null | undefined
  known: ReadonlySet<string>
}

/** Anything naming a character, faction or chapter names one that exists. */
const referencesResolve: Invariant = (catalogue) => {
  const findings: Finding[] = []
  const characterIds = new Set(catalogue.characters.map((entry) => entry.id))
  const factionIds = new Set(catalogue.factions.map((entry) => entry.id))
  const locationIds = new Set(catalogue.locations.map((entry) => entry.id))

  const ref = ({ rule, where, value, known }: Reference) => {
    if (value && !known.has(value))
      findings.push(finding(rule, where, `unknown reference ${value}`))
  }

  for (const character of catalogue.characters) {
    ref({
      rule: 'character-faction',
      where: `characters#${character.id}`,
      value: character.factionId,
      known: factionIds,
    })
  }
  for (const ability of catalogue.abilities) {
    // The owner is the one reference the site cannot do without: `/abilities`
    // dates a technique by its owner's first appearance.
    ref({
      rule: 'ability-owner',
      where: `abilities#${ability.id}`,
      value: ability.ownerId,
      known: characterIds,
    })
    for (const userId of ability.userIds ?? []) {
      ref({
        rule: 'ability-user',
        where: `abilities#${ability.id}`,
        value: userId,
        known: characterIds,
      })
    }
  }
  for (const prophecy of catalogue.prophecies) {
    ref({
      rule: 'prophecy-subject',
      where: `prophecies#${prophecy.id}`,
      value: prophecy.subjectId,
      known: characterIds,
    })
    ref({
      rule: 'prophecy-faction',
      where: `prophecies#${prophecy.id}`,
      value: prophecy.factionId,
      known: factionIds,
    })
  }
  for (const location of catalogue.locations) {
    ref({
      rule: 'location-parent',
      where: `locations#${location.id}`,
      value: location.parentLocationId,
      known: locationIds,
    })
  }
  for (const object of catalogue.objects)
    for (const sighting of object.sightings)
      ref({
        rule: 'object-location',
        where: `objects#${object.id}.sightings`,
        value: sighting.locationSlug,
        known: locationIds,
      })
  return findings
}

/** Two events cannot claim the same place in the story, and none sits outside it. */
const eventsAreOrdered: Invariant = ({ events, chapters }) => {
  const findings: Finding[] = []
  const numbers = chapters.map((chapter) => chapter.number)
  const first = Math.min(...numbers)
  const last = Math.max(...numbers)
  const positions = new Set<string>()

  for (const event of events) {
    if (event.chapter < first || event.chapter > last) {
      findings.push(
        finding(
          'event-chapter',
          `events#${event.title}`,
          `chapter ${event.chapter} is outside the arc the archive covers (${first}-${last})`,
        ),
      )
    }
    const position = `${event.chapter}:${event.sequence}`
    if (positions.has(position)) {
      findings.push(
        finding('event-order', `events#${event.title}`, `two events claim position ${position}`),
      )
    }
    positions.add(position)
  }
  return findings
}

/**
 * Every character the site can show is either dated or explicitly undatable.
 *
 * Without `firstAppearanceChapterId` a reader capped at chapter 340 could be
 * shown someone who has not appeared yet, and no loader can tell. The one
 * honest exception is a passenger who appears in no chapter at all — Togashi's
 * databook sheets name several — and `positionProvenance: 'databook'` is how
 * `data/` already says so. Anything else has to carry a chapter.
 */
const spoilerCoverage: Invariant = ({ characters }) => {
  return characters
    .filter(
      (character) =>
        !character.firstAppearanceChapterId &&
        (character as { positionProvenance?: unknown }).positionProvenance !== 'databook',
    )
    .map((character) =>
      finding(
        'spoiler-coverage',
        `characters#${character.id}`,
        'no firstAppearanceChapterId and not marked databook: the spoiler cap cannot be applied',
      ),
    )
}

/** Every chapter-level Hatsu claim resolves to the canon it annotates. */
const abilityUsesResolve: Invariant = ({
  abilityUses,
  abilities,
  characters,
  chapters,
  events,
  locations,
}) => {
  const findings: Finding[] = []
  const abilityIds = new Set(abilities.map((ability) => ability.id))
  const characterIds = new Set(characters.map((character) => character.id))
  const chapterNumbers = new Set(chapters.map((chapter) => chapter.number))
  const eventsByTitle = new Map(events.map((event) => [event.title, event]))
  const locationIds = new Set(locations.map((location) => location.id))
  const seen = new Set<string>()

  for (const use of abilityUses) {
    const where = `ability-uses#${use.id}`
    if (seen.has(use.id)) findings.push(finding('ability-use-id', where, 'duplicate id'))
    seen.add(use.id)
    if (!abilityIds.has(use.abilityId)) {
      findings.push(finding('ability-use-ability', where, `unknown reference ${use.abilityId}`))
    }
    if (!characterIds.has(use.userId)) {
      findings.push(finding('ability-use-user', where, `unknown reference ${use.userId}`))
    }
    if (!chapterNumbers.has(use.chapter)) {
      findings.push(finding('ability-use-chapter', where, `unknown chapter ${use.chapter}`))
    }
    if (use.eventTitle) {
      const event = eventsByTitle.get(use.eventTitle)
      if (!event) {
        findings.push(finding('ability-use-event', where, `unknown event ${use.eventTitle}`))
      } else if (event.chapter !== use.chapter) {
        findings.push(
          finding(
            'ability-use-event',
            where,
            `${use.eventTitle} belongs to chapter ${event.chapter}, not ${use.chapter}`,
          ),
        )
      }
    }
    checkTrace(use, where)
  }

  function checkTrace(use: (typeof abilityUses)[number], where: string) {
    if (use.auraTrace && !locationIds.has(use.auraTrace.locationId))
      findings.push(
        finding('ability-use-trace', where, `unknown trace location ${use.auraTrace.locationId}`),
      )
    if (use.auraTrace && !['ACTIVATED', 'MAINTAINED'].includes(use.status))
      findings.push(
        finding('ability-use-trace', where, `a ${use.status} use cannot leave an aura trace`),
      )
  }
  return findings
}

export const INVARIANTS: ReadonlyArray<{ name: string; run: Invariant }> = [
  { name: 'unique-ids', run: uniqueIds },
  { name: 'chapter-index', run: chapterIndex },
  { name: 'editorial-citations', run: editorialCitations },
  { name: 'references-resolve', run: referencesResolve },
  { name: 'chapter-references-are-well-formed', run: chapterReferencesAreWellFormed },
  { name: 'nen-conduct-is-coherent', run: nenConductIsCoherent },
  { name: 'events-are-ordered', run: eventsAreOrdered },
  { name: 'positions-name-a-room', run: positionsNameARoom },
  { name: 'ranked-claims-cite-a-source', run: rankedClaimsCiteASource },
  { name: 'spaces-stand-on-a-deck', run: spacesStandOnADeck },
  { name: 'links-join-real-spaces', run: linksJoinRealSpaces },
  { name: 'structures-fit-their-space', run: structuresFitTheirSpace },
  { name: 'spoiler-coverage', run: spoilerCoverage },
  { name: 'ship-meets-the-catalogue', run: shipMeetsTheCatalogue },
  { name: 'ability-uses-resolve', run: abilityUsesResolve },
  // The rules the inhabited walk rests on. Kept in a file of their own so this
  // one stays under the 500 lines ADR-002 allows, and appended here so there is
  // still one list canon-lint runs.
  ...INHABITANT_INVARIANTS,
  // And the rules the drawn walk rests on — ADR-005, same arrangement.
  ...LIKENESS_INVARIANTS,
]

export type { Blueprint }
