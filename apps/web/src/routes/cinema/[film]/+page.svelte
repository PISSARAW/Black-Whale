<script lang="ts">
  import WatchRoom from '$lib/cinema/WatchRoom.svelte'
  import WatchTools from '$lib/cinema/WatchTools.svelte'
  import { entryFor } from '$lib/cinema/browse'
  import CitableAnswers from '$lib/components/CitableAnswers.svelte'
  import Citations from '$lib/cinema/Citations.svelte'
  import { citationSheet } from '$lib/cinema/citations'
  import Connections from '$lib/cinema/Connections.svelte'
  import FollowProject from '$lib/components/FollowProject.svelte'
  import Transcript from '$lib/cinema/Transcript.svelte'
  import VideoSeo from '$lib/cinema/VideoSeo.svelte'
  import { link, locale } from '$lib/i18n'
  import CinemaCard from '$lib/cinema/CinemaCard.svelte'
  import CinemaPlayer from '$lib/cinema/CinemaPlayer.svelte'
  import { filmPath, trailerPath, filmPoster } from '$lib/cinema/catalog'
  import { chaptersLabel, cinemaCopy } from '$lib/cinema/copy'
  import { videoMetadata } from '$lib/cinema/watch'
  import { chapterTime, youtubeWatch } from '$lib/cinema/youtube'
  import '$lib/cinema/cinema.css'
  import { readingCopy } from '$lib/reading/copy'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()
  let film = $derived(data.film)
  let primary = $derived(data.primary)
  let copy = $derived(cinemaCopy[$locale])
  let local = $derived(film.copy[$locale])
  let full = $derived(primary?.kind === 'youtube' && primary.full)
  let metadata = $derived(primary ? videoMetadata({ film, video: primary, locale: $locale }) : null)
  let moments = $derived(primary?.kind === 'youtube' ? primary.video.chapters[$locale] : [])
  let sheet = $derived(
    citationSheet({ film, video: primary, path: filmPath(film), locale: $locale }),
  )
</script>

<VideoSeo {sheet} transcript={data.transcript} {film} video={primary} path={filmPath(film)} />

{#if primary && metadata}<WatchRoom>
    <CinemaPlayer
      useCover
      origin={data.origin}
      {film}
      video={primary}
      title={metadata.name}
      start={data.start}
      poster={filmPoster(film)}
    />
  </WatchRoom>{/if}
<div class="cinema-container cinema-detail">
  {#if !primary}
    <a class="cinema-text-link" href={$link('/cinema')}>← {copy.back}</a>{/if}
  <header class="cinema-detail-title">
    <p class="cinema-kicker">
      {primary ? (full ? copy[film.format ?? 'film'] : copy.trailer) : copy.project}
    </p>
    <h1>{local.title}</h1>
    <p class="cinema-film-meta">
      {local.genre}{#if chaptersLabel(film, $locale)}
        · {chaptersLabel(film, $locale)}{/if}
    </p>
  </header>

  {#if primary && metadata}
    <WatchTools entry={entryFor(film, primary)} keys={data.keys} />
    {#if data.hasTrailer}
      <a id="trailer" class="cinema-button" href={$link(trailerPath(film))}>{copy.watchTrailer} →</a
      >
    {/if}
    {#if primary.kind === 'youtube'}
      <a
        class="cinema-text-link cinema-watch-link"
        href={youtubeWatch(primary.video.id, data.start)}>{copy.youtube} ↗</a
      >
    {/if}
    <FollowProject placement="film" />
  {:else}
    <img class="cinema-project-cover" src={filmPoster(film)} alt="" width="1200" height="675" />
  {/if}

  <div class="cinema-credits">
    <div>
      <CitableAnswers answers={sheet.answers.slice(0, 1)} />
      {#if local.direction}
        <section>
          <h2>{copy.direction}</h2>
          <p>{local.direction}</p>
          {#if primary?.kind === 'youtube' && primary.video.id === 'uzu1ua9Agmo'}
            <p class="cinema-cut-note">{copy.hisokaCut}</p>
          {/if}
        </section>
      {/if}
    </div>
    <aside>
      <Connections {film} items={data.links} />
      {#if film.chapters && film.chapters[0] >= 340}
        <a class="cinema-text-link" href={$link(`/timeline#chapter-${film.chapters[0]}`)}
          >{copy.timeline} ↗</a
        >
      {/if}
      {#if film.slug === 'morenas-game'}
        <a class="cinema-text-link" href={$link('/recap?chapter=410')}
          >{readingCopy[$locale].title} ↗</a
        >
      {/if}
    </aside>
  </div>

  {#if moments.length}
    <section class="cinema-extra">
      <h2>{copy.moments}</h2>
      <ol class="cinema-timestamps">
        {#each moments as moment (moment.start)}
          <li>
            <a
              href={$link(`${filmPath(film)}?t=${moment.start}#watch`)}
              aria-current={data.start === moment.start ? 'true' : undefined}
            >
              <span>{chapterTime(moment.start)}</span>
              {moment.name}
            </a>
          </li>
        {/each}
      </ol>
    </section>
  {/if}

  {#if data.transcript}
    <Transcript
      {film}
      path={filmPath(film)}
      local={primary?.kind === 'trailer'}
      cues={data.transcript}
    />
  {/if}

  <Citations {sheet} />
  {#if data.related.length}
    <section class="cinema-extra">
      <h2>{copy.related}</h2>
      <div class="cinema-grid">
        {#each data.related as entry (entry.key)}<CinemaCard {entry} />{/each}
      </div>
    </section>
  {/if}
  <p class="cinema-notice">{copy.notice}</p>
</div>
