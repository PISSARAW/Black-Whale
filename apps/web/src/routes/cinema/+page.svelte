<script lang="ts">
  import { cinemaGuides, guidePath } from '$lib/cinema/guides'
  import { collectionSchema } from '$lib/cinema/watch'
  import { onMount } from 'svelte'
  import Seo from '$lib/components/Seo.svelte'
  import { link as localizedLink, locale } from '$lib/i18n'
  import { collections, trailerPath, filmPath, filmPoster, filmTrailer } from '$lib/cinema/catalog'
  import { chaptersLabel, cinemaCopy } from '$lib/cinema/copy'
  import CinemaCard from '$lib/cinema/CinemaCard.svelte'
  import '$lib/cinema/cinema.css'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()
  let featured = $derived(data.films[0])
  let sections = $derived(
    Object.entries(collections)
      .map(([id, label]) => ({
        id,
        label: label[$locale],
        films: data.films.filter((film) => film.collection === id),
      }))
      .filter((group) => group.films.length),
  )
  let limit = $derived(data.spoilerFilter.limit)
  let copy = $derived(cinemaCopy[$locale])
  let status = $derived(featured && data.availability[featured.slug])
  let featuredAction = $derived(
    status === 'film' ? copy.watchFilm : status === 'trailer' ? copy.watchTrailer : copy.details,
  )
  let trailerPlayer = $state<HTMLVideoElement>()

  onMount(() => {
    if (
      trailerPlayer &&
      data.spoilerFilter?.limit == null &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      void trailerPlayer.play().catch(() => {
        // The native controls remain available if the browser blocks autoplay.
      })
    }
  })
</script>

<Seo
  jsonLd={featured
    ? collectionSchema(
        sections.flatMap((section) => section.films),
        data.trailers,
        $locale,
      )
    : null}
  translateJsonLd={false}
  title={$locale === 'fr'
    ? 'Cinéma Hunter × Hunter · Films de fans et bandes-annonces'
    : 'Hunter × Hunter cinema · Fan films, animation and trailers'}
  description={copy.intro}
  card={{ app: 'cinema', result: featured?.slug }}
/>
<svelte:head>
  <link
    rel="alternate"
    type="application/rss+xml"
    title={copy.heading}
    href={$localizedLink('/cinema.rss')}
  />
</svelte:head>

<div class="cinema-index">
  {#if featured}
    <header class="cinema-hero" class:cinema-hero-with-trailer={featured.trailer}>
      <img src={filmPoster(featured)} alt="" width="1200" height="675" fetchpriority="high" />
      <div class="cinema-hero-inner">
        <div>
          <h1 class="cinema-kicker">{copy.heading}</h1>
          <h2>{featured.copy[$locale].title}</h2>
          <p class="cinema-film-meta">
            {featured.copy[$locale].genre} · {chaptersLabel(featured, $locale)}
          </p>
          <p class="cinema-hero-synopsis">{featured.copy[$locale].synopsis}</p>
          {#if limit !== null}<p class="cinema-notice">{copy.readerLimit(limit)}</p>{/if}
          <a class="cinema-button" href={$localizedLink(filmPath(featured))}>
            <span aria-hidden="true">▶</span>{featuredAction}
          </a>
        </div>

        {#if featured.trailer}
          <figure class="cinema-hero-trailer">
            <figcaption class="cinema-kicker">{copy.trailer}</figcaption>
            <video
              class="cinema-player"
              aria-label={`${featured.copy[$locale].title} — ${copy.trailer}`}
              bind:this={trailerPlayer}
              src={filmTrailer(featured)}
              poster={filmPoster(featured)}
              width={featured.trailer.width}
              height={featured.trailer.height}
              preload="none"
              muted
              playsinline
              controls
            ></video>
          </figure>
        {/if}
      </div>
    </header>
  {:else}
    <header class="cinema-container cinema-collection">
      <h1>{copy.heading}</h1>
      {#if limit !== null}<p>{copy.readerLimit(limit)}</p>{/if}
      <p>{copy.empty}</p>
    </header>
  {/if}

  <section class="cinema-container cinema-collection" aria-labelledby="cinema-catalogue">
    <header>
      <div>
        <h2 id="cinema-catalogue">{copy.collection}</h2>
        <p>{copy.intro}</p>
      </div>
      <a class="cinema-text-link" href={$localizedLink('/shorts')}>YouTube Shorts →</a>
      <a class="cinema-text-link" href={$localizedLink('/cinema.rss')}>{copy.rss} ↗</a>
    </header>
    <nav class="cinema-jump" aria-label={copy.heading}>
      {#each cinemaGuides as item (item.slug)}<a href={$localizedLink(guidePath(item.slug))}
          >{item[$locale].label} →</a
        >{/each}
    </nav>
    {#if sections.length > 1}
      <nav class="cinema-jump" aria-label={copy.collection}>
        {#each sections as section (section.id)}
          <a href={'#collection-' + section.id}>{section.label}</a>
        {/each}
      </nav>
    {/if}
    {#each sections as section (section.id)}
      <section
        class="cinema-shelf"
        id={'collection-' + section.id}
        aria-labelledby={'title-' + section.id}
      >
        <h2 id={'title-' + section.id}>{section.label}</h2>
        <div class="cinema-grid">
          {#each section.films as film (film.slug)}
            <div class="cinema-entry">
              <CinemaCard {film} status={data.availability[film.slug]} />
              {#if data.trailers.includes(film.slug)}
                <a
                  class="cinema-text-link"
                  href={$localizedLink(trailerPath(film))}
                  aria-label={copy.watchTrailer + ' — ' + film.copy[$locale].title}
                  >{copy.watchTrailer} ↗</a
                >
              {/if}
            </div>
          {/each}
        </div>
      </section>
    {/each}
    <p class="cinema-notice">{copy.notice}</p>
  </section>
</div>
