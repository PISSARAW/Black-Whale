import { clashPath } from '$lib/server/clashIndex'
import { characterAnswers } from '$lib/server/characterAnswers'
import { parsePathname } from '$lib/i18n/config'
import { characterPicks } from '$lib/cinema/social.server'
import { archiveLimit, relatedTheories } from '$lib/server/theories/connections'
import { localizedLoad } from '$lib/server/localized-load'
import { prisma } from '$lib/server/db'
import { error } from '@sveltejs/kit'
import type { PageServerLoad } from './$types'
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

export const load: PageServerLoad = localizedLoad(
  async ({ params, cookies, url }: Parameters<PageServerLoad>[0]) => {
    const spoilerLimit = archiveLimit(readSpoilerLimit(cookies), url) ?? null
    const [characters, chapters, locations, abilities, prophecies] = await Promise.all([
      readDataFile<Array<CatalogCharacterRecord & CatalogTimelineCharacter>>(
        'characters/characters.json',
      ),
      readDataFile<CatalogChapter[]>('chapters/chapters.json'),
      readDataFile<LocationRecord[]>('locations/locations.json'),
      readDataFile<AbilityRecord[]>('abilities/abilities.json'),
      readDataFile<ProphecyRecord[]>('prophecies/prophecies.json'),
    ])
    const locationPaths = buildLocationPaths(locations)
    const jsonCharacter = characters.find((candidate) => candidate.id === params.slug)

    if (!jsonCharacter) throw error(404, 'Character not found')

    const firstVisibleChapterNumber = readFirstAppearanceChapter(jsonCharacter)
    if (!isVisibleAtSpoilerLimit(jsonCharacter, spoilerLimit ?? undefined)) {
      throw error(404, 'Character not found')
    }

    let character = await prisma.character.findUnique({
      where: { slug: params.slug },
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
    if (spoilerLimit !== null)
      timeline = timeline.filter((entry) => entry.chapter === null || entry.chapter <= spoilerLimit)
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
    const prophecy = isCapped
      ? null
      : (prophecies.find((sheet) => sheet.subjectId === params.slug) ?? null)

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

    return {
      answers: characterAnswers(
        parsePathname(url.pathname).locale,
        spoilerLimit ?? undefined,
        params.slug,
      ),
      social: {
        clash: clashPath(jsonCharacter, spoilerLimit),
        items: characterPicks(params.slug, spoilerLimit),
        limit: spoilerLimit,
      },
      relatedTheories: await relatedTheories(
        '/characters/' + encodeURIComponent(params.slug),
        spoilerLimit ?? undefined,
      ),
      character: profile,
      prophecy,
      roleHistory: buildRoleHistory(character, spoilerLimit),
      affiliations: buildAffiliations(character, spoilerLimit),
      timeline,
      chapterTrajectory,
    }
  },
)
