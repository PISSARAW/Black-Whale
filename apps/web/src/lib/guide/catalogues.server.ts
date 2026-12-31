import { FILMS, filmPath, filmTrailer } from '$lib/cinema/catalog'
import { cinemaReleases, localTrailerDate } from '$lib/cinema/releases.server'
import { watchVideo } from '$lib/cinema/watch'
import { videoTranscript } from '$lib/cinema/transcript.server'
import { durationSeconds, youtubeWatch, type YouTubeVideo } from '$lib/cinema/youtube'
import { controlKeyLabel, defaultBindings, CONTROL_LABELS } from '$lib/fighting/fightInputBindings'
import { moveInputHint } from '$lib/fighting/fightControlHints'
import { movesetFor } from '@black-whale/clash/movesets'
import { FIGHTING_ROSTER } from '@black-whale/clash/roster'
import type { Locale } from '$lib/i18n/config'
import { localizeHatsu } from '$lib/i18n/hatsu'
import { presentationFor } from '$lib/nen/abilityPresentation'
import { NEN_ARCHIVE_ENTRIES } from '$lib/nen/archive'
import { HATSU_PROFILES } from '$lib/nen/hatsuRegistry'
import { requiresCharacterTarget } from '$lib/nen/siteHatsuTargets'
import { tourCommandFor } from '$lib/tour/abilitySurface'
import { CLOSED_BOOK } from '$lib/tour/cast/types'
import { hatsuKeys } from '$lib/tour/hatsuBook'

export const guideFightControls = (locale: Locale) => {
  const bindings = defaultBindings()
  return Object.entries(bindings).map(([command, key]) => ({
    command,
    key: controlKeyLabel(key, locale),
    label: CONTROL_LABELS[command as keyof typeof CONTROL_LABELS][locale === 'fr' ? 0 : 1],
  }))
}

const powers = (locale: Locale) =>
  HATSU_PROFILES.map((profile) => {
    const { id, name, owner, instruction, rule, cost } = localizeHatsu(profile, locale)
    const tourActions = presentationFor(id)?.actions.flatMap(({ entry, text }) =>
      entry.visibility === 'available' && tourCommandFor(id, entry.id)
        ? [{ id: entry.id, label: text[locale].label, hint: text[locale].hint }]
        : [],
    )
    return {
      id,
      name,
      owner,
      instruction,
      rule,
      cost,
      shipCharacterOnly: requiresCharacterTarget(profile.kind),
      tourKeys: hatsuKeys(profile, CLOSED_BOOK),
      tourActions,
    }
  })

function fighters(locale: Locale) {
  const fr = locale === 'fr'
  const bindings = defaultBindings()
  return FIGHTING_ROSTER.map(({ id, modelId, name, specialFr, specialEn }) => {
    const moveset = movesetFor(id)
    return {
      id,
      modelId,
      name,
      special: fr ? specialFr : specialEn,
      mechanic: moveset && moveInputHint(fr ? moveset.mechanicFr : moveset.mechanicEn, bindings),
      finisher: moveset && (fr ? moveset.finisherConditionFr : moveset.finisherConditionEn),
      moves: (moveset?.moves ?? [])
        .filter(({ category }) => category === 'special' || category === 'finisher')
        .map((move) => ({
          id: move.id,
          name: fr ? move.nameFr : move.nameEn,
          input: moveInputHint(move.input, bindings),
          aura: move.auraCost,
        })),
    }
  })
}

const specimens = (locale: Locale) =>
  NEN_ARCHIVE_ENTRIES.map(({ id, name, description, technique, techniqueDescription }) => ({
    id,
    name: name[locale],
    alternateName: name[locale === 'fr' ? 'en' : 'fr'],
    description: description[locale],
    technique: technique[locale],
    effect: techniqueDescription[locale],
  }))

function videoInfo(video: YouTubeVideo, locale: Locale) {
  return {
    url: youtubeWatch(video.id),
    seconds: durationSeconds(video.duration),
    chapters: video.chapters[locale].map(({ start, name }) => ({
      start,
      name,
      url: youtubeWatch(video.id, start),
    })),
  }
}

export async function guideCatalogues(locale: Locale) {
  const releases = await cinemaReleases()
  const films = FILMS.map((film) => {
    const release = releases[film.slug] ?? {}
    return {
      path: filmPath(film),
      ...film.copy[locale],
      chapters: film.chapters,
      video: release.film && videoInfo(release.film, locale),
      trailer: release.trailer && videoInfo(release.trailer, locale),
      localTrailer: film.trailer && filmTrailer(film),
      transcript: !!videoTranscript(film, watchVideo(release, film, localTrailerDate()), locale),
    }
  })

  return { powers: powers(locale), fighters: fighters(locale), specimens: specimens(locale), films }
}
