/** Structural projection. Ability descriptions may include later revelations. */
export interface NenCatalogue {
  abilities: readonly {
    id: string
    ownerId: string
    firstVisibleChapterId?: string
  }[]
  chapters: readonly {
    number: number
    timeline?: readonly {
      eventId?: string
      event?: string
      charactersInvolved?: readonly string[]
    }[]
  }[]
}

export interface NenTransitQuery {
  eventId: string
  characterId: string
  revealedThroughChapter: number
}

/**
 * AVAILABLE means the ability is known to the reader. It does not establish
 * readiness or activation. ACTIVATED describes an effect, not a journey.
 * TRAVERSED is local to this character and scene, never a reusable graph edge.
 */
export interface NenTransit {
  abilityId: string
  status: 'AVAILABLE' | 'ACTIVATED' | 'TRAVERSED'
  kind: 'NEN_SPACE' | 'TELEPORTATION'
  chapter: number
  eventId: string
}

interface ReviewedScene extends NenTransit {
  characterId: string
  /** Older chapters have no scene ids. Require the exact catalogue entry. */
  source: { id: string } | { title: string }
}

const worm = {
  abilityId: 'magical-worm',
  characterId: 'prince-fugetsu',
  kind: 'NEN_SPACE',
} as const

/**
 * Crosswalk between the world event log and finer chapter scenes. Participants
 * alone never identify a traveller. In particular Kacho remains in the pod.
 * No use of simulation permissions or category guesses as narrative proof.
 */
const scenes: readonly ReviewedScene[] = [
  {
    ...worm,
    chapter: 374,
    eventId: 'ch-374-fugetsu-s-magical-worm-opens',
    source: { title: "Fugetsu crosses Magical Worm and reaches Kacho's room" },
    status: 'TRAVERSED',
  },
  {
    chapter: 375,
    characterId: 'prince-marayam',
    abilityId: 'marayam-guardian-isolation',
    eventId: 'ch-375-marayam-s-room-is-isolated',
    source: { title: "Marayam's room is isolated from the corridor" },
    kind: 'NEN_SPACE',
    status: 'ACTIVATED',
  },
  {
    chapter: 379,
    characterId: 'luini',
    abilityId: 'luini-spatial-teleportation',
    eventId: 'ch-379-luini-escapes-the-tier-5-warehouse',
    source: { title: 'Luini escapes from the warehouse through his spatial ability' },
    kind: 'TELEPORTATION',
    status: 'TRAVERSED',
  },
  {
    ...worm,
    chapter: 383,
    eventId: 'ch-383-kacho-and-fugetsu-attempt-to-escape',
    source: { id: 'day8-lifeboat-launch' },
    status: 'AVAILABLE',
  },
  {
    ...worm,
    chapter: 383,
    eventId: 'day8-magical-worm-return',
    source: { id: 'day8-magical-worm-return' },
    status: 'TRAVERSED',
  },
]

function matchesEvent(scene: ReviewedScene, query: NenTransitQuery) {
  if (scene.characterId !== query.characterId || scene.chapter > query.revealedThroughChapter)
    return false
  return (
    scene.eventId === query.eventId || ('id' in scene.source && scene.source.id === query.eventId)
  )
}

function verifiedScene(catalogue: NenCatalogue, scene: ReviewedScene) {
  const { source, characterId } = scene
  const chapter = catalogue.chapters.find((entry) => entry.number === scene.chapter)
  const matches = chapter?.timeline?.filter((row) =>
    'id' in source ? row.eventId === source.id : row.event === source.title,
  )
  return matches?.length === 1 && matches[0]?.charactersInvolved?.includes(characterId)
}

/** Re-evaluate on every reading limit. A later ability reveal can explain an earlier scene. */
export function nenTransitAt(catalogue: NenCatalogue, query: NenTransitQuery): NenTransit | null {
  if (!Number.isSafeInteger(query.revealedThroughChapter)) return null
  const scene = scenes.find((row) => matchesEvent(row, query))
  if (!scene || !verifiedScene(catalogue, scene)) return null

  const ability = catalogue.abilities.find(
    (entry) => entry.id === scene.abilityId && entry.ownerId === query.characterId,
  )
  const match = /^ch-([1-9]\d*)$/.exec(ability?.firstVisibleChapterId ?? '')
  if (!match || Number(match[1]) > query.revealedThroughChapter) return null

  const { abilityId, status, kind, chapter } = scene
  return { abilityId, status, kind, chapter, eventId: query.eventId }
}

/** One result per reviewed scene. Event aliases do not duplicate observations. */
export function nenTransits(
  catalogue: NenCatalogue,
  revealedThroughChapter: number,
): (NenTransit & { characterId: string })[] {
  return scenes.flatMap(({ characterId, eventId }) => {
    const transit = nenTransitAt(catalogue, { characterId, eventId, revealedThroughChapter })
    return transit ? [{ ...transit, characterId }] : []
  })
}
