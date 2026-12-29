import { clashPath } from '$lib/server/clashIndex'
import { characterAnswers } from '$lib/server/characterAnswers'
import { parsePathname } from '$lib/i18n/config'
import { characterPicks } from '$lib/cinema/social.server'
import { archiveLimit, relatedTheories } from '$lib/server/theories/connections'
import type { Cookies } from '@sveltejs/kit'
import { prisma } from '$lib/server/db'
import { log } from '$lib/server/log'
import { error } from '@sveltejs/kit'
import { deckLookup } from './locations'
import { readDataFile } from '$lib/server/data-files'
import { readSpoilerLimit } from '$lib/server/spoiler'

import {
  buildAffiliations,
  buildCharacterProfile,
  buildRoleHistory,
  isVisibleAtSpoilerLimit,
  maskUndatedCharacterProfile,
  readFirstAppearanceChapter,
  type AbilityRecord,
  type CatalogCharacterRecord,
} from '$lib/server/character-profile'
import {
  appendApparentBodyTimeline,
  buildChapterTrajectory,
  buildLocationPaths,
  buildTimeline,
  type CatalogChapter,
  type CatalogTimelineCharacter,
  type LocationRecord,
} from '$lib/server/character-timeline'

interface ProphecyRecord {
  id: string
  subjectId: string
  subjectName: string
  desire: string
  poem: string[]
  blank?: boolean
  reading: string
  foretells: string
  horizon: string
  canonStatus: string
}

const eventInclude = { include: { chapter: true } } as const

const bodyInclude = {
  presences: {
    include: { fromEvent: eventInclude, untilEvent: eventInclude, location: true },
    orderBy: { fromEvent: { sequence: 'asc' as const } },
  },
  states: {
    include: { fromEvent: eventInclude, untilEvent: eventInclude },
    orderBy: { fromEvent: { sequence: 'asc' as const } },
  },
}

const characterInclude = {
  firstVisibleEvent: eventInclude,
  roles: {
    include: { fromEvent: eventInclude, untilEvent: eventInclude },
    orderBy: { fromEvent: { sequence: 'asc' as const } },
  },
  assignments: {
    include: { fromEvent: eventInclude, untilEvent: eventInclude },
    orderBy: { fromEvent: { sequence: 'asc' as const } },
  },
  affiliations: {
    include: { faction: true, fromEvent: eventInclude, untilEvent: eventInclude },
    orderBy: { fromEvent: { sequence: 'asc' as const } },
  },
  originalBody: { include: bodyInclude },
  originalConsciousness: {
    include: {
      states: {
        include: { fromEvent: eventInclude, untilEvent: eventInclude },
        orderBy: { fromEvent: { sequence: 'asc' as const } },
      },
      occupancies: {
        include: {
          fromEvent: eventInclude,
          untilEvent: eventInclude,
          body: { include: { character: true, ...bodyInclude } },
        },
        orderBy: { fromEvent: { sequence: 'asc' as const } },
      },
    },
  },
} as const

type Person = CatalogCharacterRecord & CatalogTimelineCharacter

async function records(jsonCharacter: Person, locationPaths: Map<string, string>) {
  let character = await prisma.character.findUnique({
    where: { slug: jsonCharacter.id },
    include: characterInclude,
  })

  // Some catalogue entries and legacy seed records use different slugs.
  if (!character?.originalBody) {
    const matches = await prisma.character.findMany({
      where: { canonicalName: jsonCharacter.canonicalName },
      include: characterInclude,
    })
    character = matches.find((candidate) => candidate.originalBody) || matches[0] || null
  }

  let timeline = buildTimeline(character, jsonCharacter, locationPaths)
  if (character) {
    const apparentBodies = await prisma.appearanceState.findMany({
      where: { appearanceCharacterId: character.id },
      include: {
        fromEvent: eventInclude,
        untilEvent: eventInclude,
        body: { include: bodyInclude },
      },
    })
    timeline = appendApparentBodyTimeline(timeline, apparentBodies, locationPaths)
  }
  return { character, timeline, catalogueOnly: false }
}

// Keep the catalogue and its dated appearances usable during a database outage.
// Never turn a malformed query or an unknown character into a successful lookup.
async function availableRecords(person: Person, paths: Map<string, string>) {
  try {
    return await records(person, paths)
  } catch (cause) {
    if (!(cause instanceof Error)) throw cause
    const code = 'code' in cause ? String(cause.code) : ''
    if (
      cause.name !== 'PrismaClientInitializationError' &&
      !['P1001', 'P1002', 'P1017', 'P2024'].includes(code)
    )
      throw cause
    log.warn('Character history unavailable', { character: person.id, code })
    return { character: null, timeline: buildTimeline(null, person, paths), catalogueOnly: true }
  }
}

function visibleProfile(
  jsonCharacter: Person,
  abilities: AbilityRecord[],
  { spoilerLimit, isCapped }: { spoilerLimit: number | null; isCapped: boolean },
) {
  const firstVisibleChapterNumber = readFirstAppearanceChapter(jsonCharacter)
  // The catalogue's own chapter list is a chronology like any other: past the
  // cap it is hidden, exactly as the timeline above is.
  let profile = buildCharacterProfile(jsonCharacter, abilities, firstVisibleChapterNumber)
  if (spoilerLimit !== null) {
    profile.mangaAppearances = profile.mangaAppearances.filter(
      (appearance) => appearance.chapter <= spoilerLimit,
    )
    profile.sources = profile.sources.filter((source) => {
      const chapter = Number(source.chapterId.match(/^ch-(\d+)/)?.[1])
      return !Number.isFinite(chapter) || chapter <= spoilerLimit
    })
  }
  if (isCapped) profile = maskUndatedCharacterProfile(profile)

  return profile
}

export async function dossier({
  slug,
  cookies,
  url,
}: {
  slug: string
  cookies: Cookies
  url: URL
}) {
  const cap = archiveLimit(readSpoilerLimit(cookies), url)
  const spoilerLimit = cap ?? null
  const [characters, chapters, locations, abilities, prophecies] = await Promise.all([
    readDataFile<Array<CatalogCharacterRecord & CatalogTimelineCharacter>>(
      'characters/characters.json',
    ),
    readDataFile<CatalogChapter[]>('chapters/chapters.json'),
    readDataFile<(LocationRecord & { deck?: number | null })[]>('locations/locations.json'),
    readDataFile<AbilityRecord[]>('abilities/abilities.json'),
    readDataFile<ProphecyRecord[]>('prophecies/prophecies.json'),
  ])
  const locationPaths = buildLocationPaths(locations)
  const jsonCharacter = characters.find((candidate) => candidate.id === slug)

  if (!jsonCharacter) throw error(404, 'Character not found')

  if (!isVisibleAtSpoilerLimit(jsonCharacter, cap)) {
    throw error(404, 'Character not found')
  }

  const {
    character,
    timeline: history,
    catalogueOnly,
  } = await availableRecords(jsonCharacter, locationPaths)
  const timeline = history.filter(
    (entry) => entry.chapter === null || entry.chapter <= (spoilerLimit ?? Infinity),
  )
  let chapterTrajectory = buildChapterTrajectory({
    timeline,
    character,
    jsonCharacter,
    chapters,
    locationPaths,
  })
  if (spoilerLimit !== null)
    chapterTrajectory = chapterTrajectory.filter((entry) => entry.chapter <= spoilerLimit)

  // Prophecies carry no chapter anchor, so the spoiler limit cannot filter them;
  // withholding them server-side is the only safe behaviour for a capped reader.
  const latestChapter = chapters.reduce((latest, chapter) => Math.max(latest, chapter.number), 0)
  const isCapped = spoilerLimit !== null && spoilerLimit < latestChapter
  const prophecy = isCapped ? null : prophecies.find((sheet) => sheet.subjectId === slug) || null

  const profile = visibleProfile(jsonCharacter, abilities, { spoilerLimit, isCapped })
  return {
    catalogueOnly,
    answers: characterAnswers(parsePathname(url.pathname).locale, cap, slug),
    social: {
      clash: clashPath(jsonCharacter, spoilerLimit),
      items: characterPicks(slug, spoilerLimit),
      limit: spoilerLimit,
    },
    relatedTheories: await relatedTheories('/characters/' + encodeURIComponent(slug), cap),
    character: profile,
    prophecy,
    roleHistory: buildRoleHistory(character, spoilerLimit),
    affiliations: buildAffiliations(character, spoilerLimit),
    timeline,
    chapterTrajectory,
    decks: deckLookup(locations, chapterTrajectory),
  }
}
