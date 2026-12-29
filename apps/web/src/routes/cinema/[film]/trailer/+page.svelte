<script lang="ts">
  import WatchRoom from '$lib/cinema/WatchRoom.svelte'
  import WatchTools from '$lib/cinema/WatchTools.svelte'
  import { entryFor } from '$lib/cinema/browse'
  import CitableAnswers from '$lib/components/CitableAnswers.svelte'
  import Citations from '$lib/cinema/Citations.svelte'
  import { citationSheet } from '$lib/cinema/citations'
  import Connections from '$lib/cinema/Connections.svelte'
  import Transcript from '$lib/cinema/Transcript.svelte'
  import VideoSeo from '$lib/cinema/VideoSeo.svelte'
  import { link, locale } from '$lib/i18n'
  import CinemaPlayer from '$lib/cinema/CinemaPlayer.svelte'
  import { filmPath, filmPoster, trailerPath } from '$lib/cinema/catalog'
  import { cinemaCopy } from '$lib/cinema/copy'
  import { videoMetadata } from '$lib/cinema/watch'
  import { youtubeWatch } from '$lib/cinema/youtube'
  import '$lib/cinema/cinema.css'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()
  let { film, video, start } = $derived(data)
  let copy = $derived(cinemaCopy[$locale])
  let options = $derived({ film, video, locale: $locale, path: trailerPath(film) })
  let metadata = $derived(videoMetadata(options))
  let sheet = $derived(citationSheet(options))
</script>

<VideoSeo {sheet} transcript={data.transcript} {film} {video} path={trailerPath(film)} />
<WatchRoom>
  <CinemaPlayer
    useCover
    extra
    origin={data.origin}
    {film}
    {video}
    {start}
    title={metadata.name}
    poster={filmPoster(film)}
  />
</WatchRoom>
<div class="cinema-container cinema-detail">
  <header class="cinema-detail-title">
    <h1>{metadata.name}</h1>
    <p class="cinema-film-meta">{film.copy[$locale].genre}</p>
  </header>

  <WatchTools entry={entryFor(film, video, true)} keys={data.keys} />
  <a class="cinema-button" href={$link(filmPath(film))}>{copy.watchFilm} →</a>
  {#if video.kind === 'youtube'}
    <a class="cinema-text-link cinema-watch-link" href={youtubeWatch(video.video.id, start)}
      >{copy.youtube} ↗</a
    >
  {/if}
  <CitableAnswers answers={sheet.answers.slice(0, 1)} />
  {#if data.transcript}
    <Transcript
      {film}
      path={trailerPath(film)}
      local={video.kind === 'trailer'}
      cues={data.transcript}
    />
  {/if}
  <aside><Connections {film} items={data.links} /></aside>
  <Citations {sheet} />
  <p class="cinema-notice">{copy.notice}</p>
</div>
