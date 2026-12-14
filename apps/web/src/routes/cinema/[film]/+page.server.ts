import { error } from '@sveltejs/kit'
import { readableFilms } from '$lib/cinema/catalog'
import { cinemaReleases, localTrailerDate } from '$lib/cinema/releases.server'
import { watchVideo, type WatchVideo } from '$lib/cinema/watch'
import { durationSeconds } from '$lib/cinema/youtube'
import { hasEnglishTranscript, transcript } from '$lib/cinema/transcript.server'
import { cinemaLimit } from '$lib/server/effectiveLimit'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ params, url, cookies }) => {
  const films = readableFilms(await cinemaLimit(cookies))
  const film = films.find(({ slug }) => slug === params.film)
  if (!film) error(404, 'Film not found')

  const releases = await cinemaReleases()
  const release = releases[film.slug] ?? {}
  const primary = watchVideo(release, film, localTrailerDate())

  return {
    film,
    related: films
      .filter((item) => item.slug !== film.slug)
      .sort(
        (a, b) =>
          Number(b.collection === film.collection) - Number(a.collection === film.collection),
      )
      .slice(0, 3),
    primary,
    trailer: release.trailer ?? null,
    start: startAt(primary, url.searchParams.get('t')),
    transcript: hasEnglishTranscript(release) ? transcript : null,
  }
}

function startAt(video: WatchVideo | null, value: string | null): number {
  if (video?.kind !== 'youtube') return 0
  const seconds = Number(value)
  return Number.isInteger(seconds) && seconds > 0 && seconds < durationSeconds(video.video.duration)
    ? seconds
    : 0
}
