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

const royal = 'tier-1-royal-residential-sector'
const door = ['yushohi', 'chiyamasi']
const double = new Set([
  'day8-without-you-return',
  'day10-justice-room1010-conference',
  'day10-fugetsu-witness-suite',
])
const sharedBody = new Set([
  "Halkenburg calls Benjamin from Balsamilco's body",
  "Halkenburg works his ability from Balsamilco's body out of room 1009",
  'Balsamilco is found unconscious in room 1009',
  'Balsamilco and Coventoba are held in a dining room',
])

function deployment(scene: CanonScene, ids: string[]) {
  // A sector is not one room. Only the two at the door share a post.
  const posts = ids
    .filter((id) => !door.includes(id))
    .map((id) => ({
      ...scene,
      charactersInvolved: [id],
      location: id === 'coventoba' ? 'Tier 1 - Room 1003' : scene.location,
      locationId: id === 'coventoba' ? royal + '-room-1003' : scene.locationId,
    }))
  return [
    ...posts,
    {
      ...scene,
      charactersInvolved: ids.filter((id) => door.includes(id)),
      location: 'Tier 1 - Royal corridor outside Room 1009',
      locationId: royal + '-corridor-outside-room-1009',
    },
  ]
}

// Apply the same rules to the original catalogue and to Ship's reviewed subsets.
export function physicalScenes(scene: CanonScene): CanonScene[] {
  const ids = scene.charactersInvolved ?? []
  const without = (id: string) => ({ ...scene, charactersInvolved: ids.filter((p) => p !== id) })
  if (
    double.has(scene.eventId ?? '') ||
    scene.event === 'Kaiser, Kacho and Melody watch over Fugetsu'
  )
    return [without('prince-kacho')]
  if (scene.event === "Benjamin's soldiers take their pre-martial-law posts")
    return deployment(scene, ids)
  if (scene.event === 'Rice warns Luzurus that martial law is imminent')
    return [
      {
        ...scene,
        location: 'Tier 1 - Outside Room 1007',
        locationId: royal,
        charactersInvolved: ids.filter((p) => p === 'bharate' || p === 'rice'),
      },
      without('bharate'),
    ]
  // One body, two narrative tracks. The original swap remains an encounter.
  if (sharedBody.has(scene.event) && ids.includes('prince-halkenburg'))
    return [without('prince-halkenburg'), { ...scene, charactersInvolved: ['prince-halkenburg'] }]
  return [scene]
}

export function sharedCanonEvents(
  chapters: readonly ChapterWithScenes[],
  firstCharacterId: string,
  secondCharacterId: string,
): SharedCanonEvent[] {
  if (firstCharacterId === secondCharacterId) return []
  function meeting(scene: CanonScene, index: number) {
    return physicalScenes(scene)
      .filter(
        (s) =>
          s.charactersInvolved?.includes(firstCharacterId) &&
          s.charactersInvolved.includes(secondCharacterId),
      )
      .map((s) => buildSharedEvent(s, index))
  }
  return chapters.flatMap((chapter) =>
    (chapter.timeline ?? []).flatMap((scene, index) =>
      meeting(scene, index).map((event) => ({ ...event, chapter: chapter.number })),
    ),
  )
}
export const wereCoPresent = (
  chapters: readonly ChapterWithScenes[],
  firstCharacterId: string,
  secondCharacterId: string,
) => sharedCanonEvents(chapters, firstCharacterId, secondCharacterId).length > 0
