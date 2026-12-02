import { error } from '@sveltejs/kit'
import { FILMS } from '$lib/cinema/catalog'
import { cinemaReleases, localTrailerDate } from '$lib/cinema/releases.server'
import { watchVideo, type WatchVideo } from '$lib/cinema/watch'
import { durationSeconds } from '$lib/cinema/youtube'
import { transcript } from '$lib/cinema/transcript.server'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ params, url }) => {
  const film = FILMS.find(({ slug }) => slug === params.film)
  if (!film) error(404, 'Film not found')

  const releases = await cinemaReleases()
  const release = releases[film.slug] ?? {}
  const primary = watchVideo(release, film, localTrailerDate())
  const duration = release.film ? durationSeconds(release.film.duration) : 0
  const isMatchingCut = release.transcript === 'niveau-zero-en' && Math.abs(duration - 1574) <= 2

  return {
    film,
    primary,
    trailer: release.trailer ?? null,
    start: startAt(primary, url.searchParams.get('t')),
    transcript: isMatchingCut ? transcript : null,
  }
}

function startAt(video: WatchVideo | null, value: string | null): number {
  if (video?.kind !== 'youtube') return 0
  const seconds = Number(value)
  return Number.isInteger(seconds) && seconds > 0 && seconds < durationSeconds(video.video.duration)
    ? seconds
    : 0
}
