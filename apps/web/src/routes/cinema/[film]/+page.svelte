<script lang="ts">
  import FollowProject from '$lib/components/FollowProject.svelte'
  import Seo from '$lib/components/Seo.svelte'
  import { link, locale } from '$lib/i18n'
  import { absoluteUrl } from '$lib/seo/config'
  import CinemaCard from '$lib/cinema/CinemaCard.svelte'
  import CinemaPlayer from '$lib/cinema/CinemaPlayer.svelte'
  import { filmPath, filmPoster } from '$lib/cinema/catalog'
  import { chaptersLabel, cinemaCopy } from '$lib/cinema/copy'
  import { videoMetadata, videoSchema, type WatchVideo } from '$lib/cinema/watch'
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
  let structured = $derived(primary ? videoSchema({ film, video: primary, locale: $locale }) : null)
  let trailer = $derived<WatchVideo | null>(
    data.trailer && data.trailer.id !== (primary?.kind === 'youtube' ? primary.video.id : null)
      ? { kind: 'youtube', video: data.trailer, full: false }
      : full && film.trailer
        ? { kind: 'trailer' }
        : null,
  )
  let moments = $derived(primary?.kind === 'youtube' ? primary.video.chapters[$locale] : [])
</script>

<Seo
  title={`${metadata?.name ?? local.title} | Hunter × Hunter`}
  description={local.synopsis}
  image={metadata?.thumbnail ?? absoluteUrl(filmPoster(film))}
  jsonLd={structured}
/>

<div class="cinema-container cinema-detail">
  <a class="cinema-text-link" href={$link('/cinema')}>← {copy.back}</a>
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
    <div id="watch">
      <CinemaPlayer
        {film}
        video={primary}
        title={metadata.name}
        start={data.start}
        poster={filmPoster(film)}
      />
    </div>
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
      <section>
        <h2>{copy.synopsis}</h2>
        <p>{local.synopsis}</p>
      </section>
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
    {#if film.cast.length || film.chapters}
      <aside>
        <h2>{copy.cast}</h2>
        <ul class="cinema-cast">
          {#each film.cast as character (character.id)}
            <li><a href={$link(`/characters/${character.id}`)}>{character.name} ↗</a></li>
          {/each}
        </ul>
        {#if film.chapters && film.chapters[0] >= 340}
          <a class="cinema-text-link" href={$link(`/timeline#chapter-${film.chapters[0]}`)}
            >{copy.timeline} ↗</a
          >
        {/if}
        {#if film.slug === 'morenas-game'}
          <a class="cinema-text-link" href={$link('/recap?chapter=410')}
            >{readingCopy[$locale].title} ↗</a
          >
          <a class="cinema-text-link" href={$link('/tour/morena')}>{copy.playGame} ↗</a>
        {:else if film.slug === 'hisoka-vs-chrollo'}
          <a class="cinema-text-link" href={$link('/fighting')}>{copy.playClash} ↗</a>
        {/if}
      </aside>
    {/if}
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
    <details id="transcript" class="cinema-extra">
      <summary>{copy.transcript}</summary>
      <a class="cinema-text-link" href={$link('/cinema/subtitles/niveau-zero.en.vtt')} download
        >{copy.captions}</a
      >
      <textarea
        class="cinema-transcript"
        lang="en"
        aria-label={copy.transcript}
        readonly
        rows="12"
        value={data.transcript}></textarea>
    </details>
  {/if}

  {#if trailer}
    <section class="cinema-extra" id="trailer">
      <h2>{copy.trailer}</h2>
      <CinemaPlayer
        {film}
        video={trailer}
        title={`${local.title} — ${copy.trailer}`}
        poster={filmPoster(film)}
      />
      {#if trailer.kind === 'youtube'}
        <a class="cinema-text-link cinema-watch-link" href={youtubeWatch(trailer.video.id)}
          >{copy.youtube} ↗</a
        >
      {/if}
    </section>
  {/if}

  {#if data.related.length}
    <section class="cinema-extra">
      <h2>{copy.related}</h2>
      <div class="cinema-grid">
        {#each data.related as item (item.slug)}<CinemaCard film={item} />{/each}
      </div>
    </section>
  {/if}
  <p class="cinema-notice">{copy.notice}</p>
</div>
