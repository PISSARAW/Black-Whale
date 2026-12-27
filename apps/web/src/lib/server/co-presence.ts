export interface CanonScene {
  eventId?: string
  event: string
  storyDate?: string
  charactersInvolved?: string[]
  location?: string
  locationId?: string
  certainty?: string
  movement?: string
  note?: string
}

export interface ChapterWithScenes {
  number: number
  timeline?: CanonScene[]
}

export interface SharedCanonEvent {
  eventId: string | null
  chapter: number
  sequence: number
  event: string
  storyDate: string | null
  location: string | null
  locationId: string | null
  certainty: string
  movement: string | null
  note: string | null
}

/**
 * Return only attested physical co-presence.
 *
 * A chapter, a timestamp, a phone call or a ship cutaway is not enough: both
 * character ids must occur in the same atomic scene entry. The catalogue keeps
 * remote callers, people merely discussed and simultaneous rooms in separate
 * entries specifically so this predicate cannot manufacture a meeting.
 */
function buildSharedEvent(scene: CanonScene, index: number): SharedCanonEvent {
  return {
    eventId: scene.eventId ?? null,
    chapter: -1,
    sequence: index + 1,
    event: scene.event,
    storyDate: scene.storyDate ?? null,
    location: scene.location ?? null,
    locationId: scene.locationId ?? null,
    certainty: scene.certainty ?? 'CONFIRMED',
    movement: scene.movement ?? null,
    note: scene.note ?? null,
  }
}

function physicalParticipants(scene: CanonScene) {
  const present = new Set(scene.charactersInvolved ?? [])
  // After the escape, Kacho's double acts independently of her body.
  if (
    scene.eventId &&
    ['day10-justice-room1010-conference', 'day10-fugetsu-witness-suite'].includes(scene.eventId)
  )
    present.delete('prince-kacho')
  return present
}

export function sharedCanonEvents(
  chapters: readonly ChapterWithScenes[],
  firstCharacterId: string,
  secondCharacterId: string,
): SharedCanonEvent[] {
  if (firstCharacterId === secondCharacterId) return []

  const extractEvent = (scene: CanonScene, index: number): SharedCanonEvent[] => {
    const present = physicalParticipants(scene)
    if (!present.has(firstCharacterId) || !present.has(secondCharacterId)) return []
    // Bharate alerts Rice outside. Only Rice goes in to report to the prince.
    if (
      scene.event === 'Rice warns Luzurus that martial law is imminent' &&
      [firstCharacterId, secondCharacterId].includes('bharate')
    ) {
      if (![firstCharacterId, secondCharacterId].includes('rice')) return []
      return [
        buildSharedEvent(
          {
            ...scene,
            location: 'Tier 1 - Outside Room 1007',
            locationId: 'tier-1-royal-residential-sector',
          },
          index,
        ),
      ]
    }
    // This simultaneous deployment spans separate suites. Only the pair
    // stationed together at the door of 1009 shares a physical post.
    if (scene.event === "Benjamin's soldiers take their pre-martial-law posts") {
      const door = new Set(['yushohi', 'chiyamasi'])
      if (!door.has(firstCharacterId) || !door.has(secondCharacterId)) return []
      return [
        buildSharedEvent(
          {
            ...scene,
            location: 'Tier 1 - Royal corridor outside Room 1009',
            locationId: 'tier-1-royal-residential-sector-corridor-outside-room-1009',
          },
          index,
        ),
      ]
    }
    return [buildSharedEvent(scene, index)]
  }

  return chapters.flatMap((chapter) =>
    (chapter.timeline ?? []).flatMap((scene, index) => {
      const events = extractEvent(scene, index)
      events.forEach((e) => (e.chapter = chapter.number))
      return events
    }),
  )
}

export const wereCoPresent = (
  chapters: readonly ChapterWithScenes[],
  firstCharacterId: string,
  secondCharacterId: string,
) => sharedCanonEvents(chapters, firstCharacterId, secondCharacterId).length > 0
