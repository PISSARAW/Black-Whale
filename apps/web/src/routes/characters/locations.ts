import type {
  CatalogChapter,
  ChapterTrajectory,
  TimelineEntry,
} from '$lib/server/character-timeline'

type Place = { name: string; deck?: number | null }
function deck(location: string, index: Map<string, number | null | undefined>) {
  const place = location.replace(/^Black Whale 1 - /, '')
  const direct = index.get(place)
  if (direct) return direct
  const tier = place.match(/(?:Tier|Niveau|Deck|Pont)\s+([1-5])\b/i)
  if (tier) return Number(tier[1])
  return /(?:Room|Salle|Chambre)\s+10[01]\d\b/i.test(place) ? 1 : 0
}

// Send only the places actually present in this reader's trajectory.
export function deckLookup(locations: Place[], trajectory: ChapterTrajectory[]) {
  const lookup = new Map(locations.map((v) => [v.name, v.deck]))
  return Object.fromEntries(
    trajectory.flatMap((row) =>
      row.visits.map(({ location }) => [location, deck(location, lookup)] as const),
    ),
  )
}

// Index chapter observations once for the directory, without loading every dossier.
export function registryDecks(chapters: CatalogChapter[], locations: Place[], limit: number) {
  const result = new Map<string, { tier: number; location: string }>()
  const lookup = new Map(locations.map((v) => [v.name, v.deck]))
  for (const chapter of [...chapters].sort((a, b) => a.number - b.number)) {
    if (chapter.number > limit) break
    for (const event of chapter.timeline ?? []) {
      if (!event.location || event.isFlashback) continue
      const tier = deck(event.location, lookup)
      for (const id of event.charactersInvolved ?? [])
        result.set(id, { tier, location: event.location })
    }
  }
  return result
}

export function latestPosition(rows: ChapterTrajectory[], subject = '', chapter = Infinity) {
  const valid = rows
    .filter((row) => row.chapter <= chapter)
    .map((row) => ({
      chapter: row.chapter,
      visits: row.visits.filter((v) => !subject || v.subject === subject),
    }))
  return valid.findLast((row) => row.visits.some((v) => v.location !== 'Position inconnue'))
}

export function journeyEvent(event: TimelineEntry, subject: string) {
  if (event.kind.endsWith('-location')) return false
  if (!subject) return true
  return subject === 'character' ? event.kind === 'appearance' : event.kind === subject + '-state'
}
