import { earthDocuments } from '$lib/earth/bridge/index.server'
import { clashDocuments } from './clashIndex'
import { portugueseDocuments } from './portugueseAtlas/catalog'
import { spanishDocuments } from './spanishAtlas/catalog'
import { tourAliases } from './arabicAtlas/variants'
import { mediaDocuments } from '$lib/server/arabicAtlas/media'
import { faqDocuments } from '$lib/server/arabicAtlas/questions'
import { atlasDocuments } from '$lib/server/arabicAtlas/catalog'
import { arabicTourPath, arabicTourTitle, arabicTourDescription } from '$lib/reading/arabicTour'
import { citationDocuments } from './citationAnswers'
import { mapDocuments } from './mapEditions'
import { characterAnswerDocuments } from './characterAnswers'
import { journeyDocuments } from './journeys'
import { directoryChapter, nameVariants, translatedQueries } from './readingGuide'
import { questionDocuments } from './voyageQuestions'
import { voyageNotes, voyagePath } from './voyageNotes'
import { chapterBounds } from './effectiveLimit'
import { caseEntries } from './warCases'
import { parallelLanes, recapPath, storylines } from '$lib/reading/storylines'
import { FILMS, filmPath } from '$lib/cinema/catalog'
import { publicText } from '$lib/i18n/publicText'
import { foldSearch } from '@black-whale/archive/search/text'
import { SEARCH_CATEGORIES, type SearchCategory, type SearchResult } from '$lib/search/types'
import { loadAbilityVisibility } from './ability-visibility'
import { type CatalogCharacterRecord, type AbilityRecord } from './character-profile'
import { readDataFile, type CatalogFaction } from './data-files'
import contentTexts from './public-content.json'
import { searchPages } from './siteSearchPages'
import type { SearchDocument } from './siteSearchRanking'

interface EventRecord {
  id: string
  title: string
  summary?: string
  chapter: number
}
interface SpaceRecord {
  tierId: string
  id: string
  name: string
  nameFr: string
  source?: string
  provenance: string
}

function categoryOf(value: string | undefined): SearchCategory {
  const category = foldSearch(value ?? '')
  const aliases: Record<string, SearchCategory> = {
    enhancement: 'enhancer',
    conjuration: 'conjurer',
    emission: 'emitter',
  }
  if (aliases[category]) return aliases[category]
  return SEARCH_CATEGORIES.find((candidate) => category.includes(candidate)) ?? 'none'
}

function document(
  base: Omit<SearchResult, 'excerpt'>,
  metadata: {
    aliases?: string[]
    text?: string
    excerpt?: string
    titleFr?: string
    category?: SearchCategory
    dated?: boolean
  } = {},
): SearchDocument {
  const titleFr = metadata.titleFr ?? publicText(base.title, 'fr', contentTexts.fr)
  const text = metadata.text ?? ''
  const excerpt = metadata.excerpt ?? text
  return {
    ...base,
    aliases: metadata.aliases,
    titleEn: base.title,
    titleFr,
    text: `${text} ${publicText(excerpt, 'fr', contentTexts.fr)}`,
    excerpt,
    category: metadata.category ?? 'none',
    dated: metadata.dated ?? false,
  }
}

function charactersIndex(characters: CatalogCharacterRecord[]): SearchDocument[] {
  return characters.map((character) =>
    document(
      {
        id: `character:${character.id}`,
        kind: 'character',
        title: character.canonicalName ?? character.id,
        href: `/characters/${encodeURIComponent(character.id)}`,
        chapter: directoryChapter(character),
        relatedId: character.factionId ? 'faction:' + character.factionId : undefined,
      },
      {
        aliases: nameVariants(character.id),
        text: [character.description, ...(character.aliases ?? []), character.factionId]
          .filter(Boolean)
          .join(' '),
        excerpt: character.description ?? '',
        category: categoryOf(character.nen?.type),
      },
    ),
  )
}

function abilitiesIndex(
  abilities: AbilityRecord[],
  options: {
    firstChapter: (id: string) => number | null
    names: Map<string, string>
  },
): SearchDocument[] {
  return abilities.map((ability) => ({
    uncappedAliases: ability.alternateNames,
    ...document(
      {
        id: `ability:${ability.id}`,
        kind: 'ability',
        title: ability.name ?? ability.id,
        href: `/abilities/${encodeURIComponent(ability.id)}`,
        chapter: options.firstChapter(ability.id),
        relatedId: ability.ownerId ? 'character:' + ability.ownerId : undefined,
      },
      {
        text: [
          ability.description,
          ...(ability.alternateNames ?? []),
          options.names.get(ability.ownerId ?? ''),
        ]
          .filter(Boolean)
          .join(' '),
        excerpt: ability.description ?? '',
        category: categoryOf(ability.category),
      },
    ),
  }))
}

function eventsIndex(events: EventRecord[]): SearchDocument[] {
  return events.map((event) =>
    document(
      {
        id: `event:${event.id}`,
        kind: 'event',
        title: event.title,
        href: `/events/${encodeURIComponent(event.id)}`,
        chapter: event.chapter,
      },
      {
        text: `${event.summary ?? ''} ch ${event.chapter}`,
        excerpt: event.summary ?? '',
        dated: true,
      },
    ),
  )
}

interface SearchBlueprint {
  doors: { a: string; b: string }[]
  links: { from: string; to: string }[]
  spaces: SpaceRecord[]
  tiers: { id: string; name: string; nameFr: string; parentSpaceId: string | null }[]
}

function placeChapter(space: SpaceRecord) {
  const chapters = [...(space.source ?? '').matchAll(/(?:ch\.?|chap\.?|chapter)\s*(\d+)/gi)].map(
    (match) => Number(match[1]),
  )
  // Every referenced chapter must be readable before this current room label is searchable.
  return space.provenance === 'panel' && chapters.length ? Math.max(...chapters) : null
}

function placesIndex({ spaces, tiers, doors, links }: SearchBlueprint): SearchDocument[] {
  const adjacent = new Map<string, Set<string>>()
  function connect(a: string, b: string) {
    const neighbors = adjacent.get(a) ?? new Set<string>()
    neighbors.add('place:' + b)
    adjacent.set(a, neighbors)
  }
  for (const [a, b] of [...doors.map((d) => [d.a, d.b]), ...links.map((l) => [l.from, l.to])]) {
    connect(a, b)
    connect(b, a)
  }
  const neighborsOf = (id: string) => [...(adjacent.get(id) ?? [])]
  const decks = new Map(spaces.map((space) => [space.id, space.tierId]))
  const levels = new Map(tiers.map((tier) => [tier.id, tier]))
  return spaces.map((space) => {
    const tier = levels.get(space.tierId)
    const interior = tier?.parentSpaceId ? tier : undefined
    const parent = tier?.parentSpaceId ? decks.get(tier.parentSpaceId) : space.tierId
    const deck = parent ? levels.get(parent)?.name.match(/\d+(?:-[A-Z])?/)?.[0] : undefined
    return {
      adjacentPlaces: neighborsOf(space.id),
      parentPlace: interior ? 'place:' + interior.parentSpaceId : undefined,
      areaNames: interior ? { fr: interior.nameFr, en: interior.name } : undefined,
      ...document(
        {
          deck,
          id: `place:${space.id}`,
          kind: 'place',
          title: space.name,
          href: `/tour?space=${encodeURIComponent(space.id)}`,
          chapter: placeChapter(space),
        },
        {
          titleFr: space.nameFr,
          aliases: [space.name, space.nameFr].flatMap(
            (title) => title.match(/^(?:Room|Chambre) \d+\b/i)?.[0] ?? [],
          ),
        },
      ),
    }
  })
}

// Distinguish atlas destinations from homonymous chapters and tools, while
// keeping their original map labels searchable in either language.
function appendEarth(documents: SearchDocument[], latest: number) {
  const titles = new Set(
    documents.flatMap((doc) =>
      [doc.titleEn, doc.titleFr, ...(doc.chapterTitles ?? [])].map(foldSearch),
    ),
  )
  for (const place of earthDocuments(latest)) {
    const labels = [place.titleEn, place.titleFr]
    if (labels.some((label) => titles.has(foldSearch(label)))) {
      documents.push({
        ...place,
        title: place.title + ' · Hunter Earth',
        titleEn: place.titleEn + ' · Hunter Earth',
        titleFr: place.titleFr + ' · Hunter Earth',
        aliases: labels,
      })
    } else documents.push(place)
  }
}

async function buildSearchCatalog() {
  const [characters, abilities, events, factions, blueprint, chapters, visibility] =
    await Promise.all([
      readDataFile<CatalogCharacterRecord[]>('characters/characters.json'),
      readDataFile<AbilityRecord[]>('abilities/abilities.json'),
      readDataFile<EventRecord[]>('events/events.json'),
      readDataFile<CatalogFaction[]>('factions/factions.json'),
      readDataFile<SearchBlueprint>('ship/blueprint.json'),
      readDataFile<Array<{ number: number; title: string }>>('chapters/chapters.json'),
      loadAbilityVisibility(),
    ])
  const names = new Map(characters.map((person) => [person.id, person.canonicalName ?? person.id]))
  const catalog: { latestChapter: number; documents: SearchDocument[] } = {
    latestChapter: chapterBounds(chapters)?.last ?? 0,
    documents: [
      ...searchPages(),
      ...mapDocuments(),
      ...faqDocuments(),
      ...mediaDocuments(),
      ...atlasDocuments(),
      ...spanishDocuments(),
      ...portugueseDocuments(),
      {
        id: 'page:' + arabicTourPath,
        kind: 'page',
        chapter: null,
        dated: true,
        category: 'none',
        href: arabicTourPath,
        title: arabicTourTitle,
        titleEn: arabicTourTitle,
        titleFr: arabicTourTitle,
        aliases: tourAliases,
        text: arabicTourDescription,
        excerpt: arabicTourDescription,
      } satisfies SearchDocument,
      ...questionDocuments(),
      ...citationDocuments(),
      ...characterAnswerDocuments(),
      ...journeyDocuments(),
      ...caseEntries.map(({ titleFr, ...entry }) =>
        document({ ...entry, kind: 'page' }, { titleFr, dated: true }),
      ),
      ...parallelLanes.map((id) =>
        document(
          {
            id: 'story:' + id,
            kind: 'page',
            title: storylines[id].en,
            href: recapPath(id, storylines[id].first),
            chapter: storylines[id].first,
          },
          { titleFr: storylines[id].fr, dated: true },
        ),
      ),
      ...chapters.map(({ number, title }) => {
        const note = voyageNotes.get(number)
        const titleFr = note?.titleFr ?? publicText(title, 'fr', contentTexts.fr)
        const entry = document(
          {
            id: 'chapter:' + number,
            kind: 'page',
            title: 'Chapter ' + number + ' · ' + title,
            href: voyagePath(number) ?? '/timeline#chapter-' + number,
            chapter: number,
          },
          {
            titleFr: 'Chapitre ' + number + ' · ' + titleFr,
            text: note ? note.en + ' ' + note.fr : '',
            aliases: translatedQueries(number),
            excerpt: note?.en,
            dated: true,
          },
        )
        return { ...entry, chapterTitles: [title, titleFr], excerptFr: note?.fr }
      }),
      ...FILMS.map((film) => ({
        ...document(
          {
            id: 'film:' + film.slug,
            kind: 'page',
            title: film.copy.en.title,
            href: filmPath(film),
            chapter: film.chapters?.[1] ?? null,
          },
          {
            titleFr: film.copy.fr.title,
            text: [
              'cinema film',
              film.copy.en.genre,
              film.copy.fr.genre,
              ...film.cast.map((person) => person.name),
            ].join(' '),
            excerpt: film.copy.en.genre,
            dated: true,
          },
        ),
        excerptFr: film.copy.fr.genre,
        onlyUncapped: !film.chapters,
      })),
      ...charactersIndex(characters),
      ...clashDocuments(characters),
      ...abilitiesIndex(abilities, { firstChapter: visibility.firstVisibleChapter, names }),
      ...eventsIndex(events),
      ...placesIndex(blueprint),
      // No chapter-bound faction catalogue exists: withhold these entries under a cap.
      ...factions.map((faction) =>
        document(
          {
            id: `faction:${faction.id}`,
            kind: 'faction',
            title: faction.name,
            href: '/relationships',
            chapter: null,
          },
          { text: faction.description },
        ),
      ),
    ],
  }
  appendEarth(catalog.documents, Math.max(...events.map((e) => e.chapter)))
  return catalog
}

let catalogue: ReturnType<typeof buildSearchCatalog> | undefined
export function loadSearchCatalog() {
  catalogue ??= buildSearchCatalog().catch((error: unknown) => {
    catalogue = undefined
    throw error
  })
  return catalogue
}
