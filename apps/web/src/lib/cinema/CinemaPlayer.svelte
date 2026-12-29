<script lang="ts">
  import { filmTrailer, filmTrailerCaptions, type Film } from './catalog'
  import type { WatchVideo } from './watch'
  import ScreenPlayer from './ScreenPlayer.svelte'
  import { nativeProgress, playbackClock } from './progress'
  import { cinemaSession } from './session.svelte'
  import { entryFor, poster as entryPoster } from './browse'

  let {
    film,
    video,
    title,
    start = 0,
    poster,
    extra = false,
    useCover = false,
    origin = '',
  }: {
    film: Film
    video: WatchVideo
    title: string
    start?: number
    poster: string
    extra?: boolean
    useCover?: boolean
    origin?: string
  } = $props()

  const library = cinemaSession()
  const entry = $derived(entryFor(film, video, extra))
  function clock({ key, source, seconds }: typeof entry) {
    return playbackClock(seconds, (at) => library.change({ type: 'progress', key, source, at }))
  }
  const captionLabels = { en: 'English', fr: 'Français' }
</script>

{#key entry.source + ':' + start}
  {#if video.kind === 'youtube'}
    <ScreenPlayer
      {entry}
      {title}
      {start}
      {origin}
      cover={useCover ? entryPoster(entry) : undefined}
    />
  {:else if film.trailer}
    <video
      class="cinema-player cinema-native"
      aria-label={title}
      controls
      playsinline
      preload="none"
      use:nativeProgress={clock(entry)}
      {poster}
      width={film.trailer.width}
      height={film.trailer.height}
    >
      <source src={filmTrailer(film) + (start ? '#t=' + start : '')} type="video/mp4" />
      {#each film.trailer.captions ?? [] as locale (locale)}
        <track
          kind="captions"
          src={filmTrailerCaptions(film, locale)}
          srclang={locale}
          label={captionLabels[locale]}
        />
      {/each}
    </video>
  {/if}
{/key}
