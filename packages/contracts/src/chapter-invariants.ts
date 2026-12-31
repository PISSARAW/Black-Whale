import { finding, type Invariant } from './findings.js'
import type { Finding } from './types.js'
import type { Character } from './schemas.js'

/**
 * A chapter reference as a single sortable number.
 *
 * `ch-359.4` is the fourth event of chapter 359, so the sequence is a fraction
 * of the chapter rather than a second digit — comparing the two parts as one
 * number is what keeps `ch-359.4` before `ch-361` and after `ch-359`. Null for
 * `ch-unknown`, which sits nowhere in particular.
 *
 * The fraction is capped at three digits because the scale is 1/1000: a wider
 * sequence would overflow it and sort past the next chapter. Sequences are
 * capped at 999 by the schema; this flags any reference that slips through.
 */
const MAX_SEQUENCE_DIGITS = 3

function chapterPosition(value: string | null | undefined): number | null {
  const match = new RegExp(`^ch-(\\d+)(?:\\.(\\d{1,${MAX_SEQUENCE_DIGITS}}))?$`).exec(value ?? '')
  if (!match) return null
  return Number(match[1]) + Number(match[2] ?? 0) / 1000
}

/**
 * Chapter references name a chapter of this arc.
 *
 * Earlier arcs may be cited without an entry in the voyage index. The form is the
 * schema's business now; what is left to check is the span — a reference past
 * the end of the arc is a typo the compiler would turn into an invented
 * chapter, because `ensureEvent` creates whatever number it is handed.
 */
export const chapterReferencesAreWellFormed: Invariant = ({
  characters,
  abilities,
  objects,
  events,
  chapters,
}) => {
  const findings: Finding[] = []
  const numbers = chapters.map((chapter) => chapter.number)
  const last = Math.max(...numbers)

  const check = (where: string, value: string | null | undefined) => {
    if (!value || value === 'ch-unknown') return
    const match = /^ch-(\d+)(?:\.(\d+))?$/.exec(value)
    if (!match) {
      findings.push(finding('chapter-reference', where, `${value} is not ch-<number>`))
      return
    }
    if ((match[2]?.length ?? 0) > MAX_SEQUENCE_DIGITS)
      findings.push(finding('chapter-reference', where, `${value} overflows the sequence scale`))
    if (Number(match[1]) > last) {
      findings.push(
        finding('chapter-reference', where, `${value} is past the last catalogued chapter ${last}`),
      )
    }
  }

  characters.forEach(checkCharacter)

  function checkCharacter(character: Character) {
    const where = `characters#${character.id}`
    check(where, character.firstAppearanceChapterId)
    check(where, character.identityRevealedInChapterId)
    check(where, character.mapPresenceFromChapterId)
    check(where, character.mapPresenceUntilChapterId)
    for (const leg of character.mapTrajectory ?? []) {
      check(where, leg.fromChapterId)
      check(where, leg.untilChapterId)
    }
    for (const source of character.sources) check(`${where}.sources`, source.chapterId)
    check(`${where}.nen.awakenedFromChapterId`, character.nen?.awakenedFromChapterId)
    for (const conduct of character.nen?.tourConduct ?? [])
      check(`${where}.nen.tourConduct`, conduct.fromChapterId)
  }
  for (const ability of abilities) {
    check(`abilities#${ability.id}`, ability.firstVisibleChapterId)
    for (const source of ability.sources) check(`abilities#${ability.id}.sources`, source.chapterId)
  }
  for (const object of objects)
    check(`objects#${object.id}.aura.sourceChapterId`, object.aura?.sourceChapterId)
  for (const event of events) {
    for (const source of event.sources) check(`events#${event.id}.sources`, source.chapterId)
  }
  return findings
}

/** Dated tour conduct is ordered and never claims a technique the catalogue omits. */
export const nenConductIsCoherent: Invariant = ({ characters }) => {
  const findings: Finding[] = []
  for (const character of characters) {
    const conduct = character.nen?.tourConduct ?? []
    let previous = Number.NEGATIVE_INFINITY
    for (const [index, snapshot] of conduct.entries()) {
      const at = chapterPosition(snapshot.fromChapterId)
      if (at !== null && at < previous)
        findings.push(
          finding('nen-conduct', `characters#${character.id}`, `snapshot ${index} is out of order`),
        )
      if (at !== null) previous = at
      checkTechniques(snapshot)
    }

    function checkTechniques(snapshot: (typeof conduct)[number]) {
      const techniques = character.nen?.techniques ?? []
      if (snapshot.enRadius !== null && !techniques.includes('En'))
        findings.push(
          finding(
            'nen-conduct',
            `characters#${character.id}`,
            'declares a tour En radius without En in nen.techniques',
          ),
        )
      if (snapshot.concealedWithIn && !techniques.includes('In'))
        findings.push(
          finding(
            'nen-conduct',
            `characters#${character.id}`,
            'declares concealedWithIn without In in nen.techniques',
          ),
        )
      if (snapshot.mode === 'zetsu' && !techniques.includes('Zetsu'))
        findings.push(
          finding(
            'nen-conduct',
            `characters#${character.id}`,
            'declares Zetsu conduct without Zetsu in nen.techniques',
          ),
        )
    }
  }
  return findings
}

/**
 * A position names a room, and a trajectory names a room per leg.
 *
 * A tier is a deck, not a place: a body dropped on one lands at the tier
 * anchor, which on every deck plan is open floor between the rooms, so the map
 * draws a passenger loitering in a corridor canon never put them in. Where
 * canon names only the tier, `data/CONVENTIONS.md` asks for the room the
 * passenger's affiliation implies, marked `inferred`.
 *
 * This used to be checked by `verify_map_coverage.mjs`, which runs against the
 * database — after the deploy had already written the corridor.
 */
export const positionsNameARoom: Invariant = ({ characters, locations, blueprint }) => {
  const findings: Finding[] = []
  const known = new Set(locations.map((location) => location.id))
  const knownDoorTargets = new Set([...known, ...blueprint.spaces.map((space) => space.id)])

  for (const character of characters) {
    const where = `characters#${character.id}`
    checkRoom(character, where)
    const legs = character.mapTrajectory ?? []
    for (const [index, leg] of legs.entries()) {
      if (!known.has(leg.location)) {
        findings.push(finding('trajectory', where, `leg ${index} names no known location`))
      }
      if (leg.outsideDoorOf && !knownDoorTargets.has(leg.outsideDoorOf)) {
        findings.push(finding('trajectory', where, `leg ${index} names no known outside-door room`))
      }
      if (/^tier-[1-5]$/.test(leg.location)) {
        findings.push(finding('trajectory', where, `leg ${index} stops on a deck, not in a room`))
      }
      checkOrder(index)
    }
    function checkOrder(index: number) {
      const leg = legs[index]!
      const next = legs[index + 1]
      if (!next) return
      const starts = chapterPosition(leg.fromChapterId)
      const nextStarts = chapterPosition(next.fromChapterId)
      // Strictly earlier is a route written out of order. Equal is allowed and
      // means something weaker: the catalogue records finer movement than the
      // event log can carry — Hisoka crosses the Tier 3 block into the cineplex
      // inside chapter 392, which holds two events and no pin for either leg.
      // The compiler settles that by keeping the last leg of the group, which
      // is the position the chapter leaves the body in.
      if (starts !== null && nextStarts !== null && nextStarts < starts) {
        findings.push(finding('trajectory', where, `leg ${index + 1} starts before leg ${index}`))
      }
      // A declared end before the next leg begins is a gap, and gaps are real:
      // Momoze dies in her room at 368 and is carried to the burial chamber at
      // 371, so nothing should draw her in either place in between. What is
      // forbidden is an end *after* the successor starts, which would put one
      // body in two rooms at once.
      const ends = chapterPosition(leg.untilChapterId)
      if (ends !== null && nextStarts !== null && ends > nextStarts) {
        findings.push(
          finding('trajectory', where, `leg ${index} ends after leg ${index + 1} has begun`),
        )
      }
    }
  }

  function checkRoom(character: Character, where: string) {
    const ship = character.shipLocation
    const room = String(ship?.room ?? '').trim()

    if (ship && ship.tier != null && !room) {
      findings.push(
        finding(
          'bare-tier',
          where,
          `on tier ${ship.tier} with no room: name the one its role implies`,
        ),
      )
    }
    // Rooms 1001-1014 are the royal residential sector, which is on Tier 1.
    if (/^10(?:0\d|1[0-4])$/.test(room) && ship?.tier !== 1) {
      findings.push(
        finding(
          'bare-tier',
          where,
          `room ${room} is on tier 1 but the entry claims tier ${ship?.tier}`,
        ),
      )
    }
  }
  return findings
}
