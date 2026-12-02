<script lang="ts">
  import Seo from '$lib/components/Seo.svelte'
  import { link as localizedLink, locale } from '$lib/i18n'
  import { absoluteUrl } from '$lib/seo/config'
  import { FILMS, filmPath, filmPoster } from '$lib/cinema/catalog'
  import { chaptersLabel, cinemaCopy } from '$lib/cinema/copy'
  import CinemaCard from '$lib/cinema/CinemaCard.svelte'
  import '$lib/cinema/cinema.css'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()
  const [featured, ...collection] = FILMS
  let copy = $derived(cinemaCopy[$locale])
  let status = $derived(data.availability[featured.slug])
  let featuredAction = $derived(
    status === 'film' ? copy.watchFilm : status === 'trailer' ? copy.watchTrailer : copy.details,
  )
</script>

<Seo title={copy.heading} description={copy.intro} image={absoluteUrl(filmPoster(featured))} />
<svelte:head>
  <link
    rel="alternate"
    type="application/rss+xml"
    title={copy.heading}
    href={$localizedLink('/cinema.rss')}
  />
</svelte:head>

<div class="cinema-index">
  <header class="cinema-hero">
    <img src={filmPoster(featured)} alt="" width="1200" height="675" fetchpriority="high" />
    <div class="cinema-hero-inner">
      <h1 class="cinema-kicker">{copy.heading}</h1>
      <h2>{featured.copy[$locale].title}</h2>
      <p class="cinema-film-meta">
        {featured.copy[$locale].genre} · {chaptersLabel(featured, $locale)}
      </p>
      <p class="cinema-hero-synopsis">{featured.copy[$locale].synopsis}</p>
      <a class="cinema-button" href={$localizedLink(filmPath(featured))}>
        <span aria-hidden="true">▶</span>{featuredAction}
      </a>
    </div>
  </header>

  <section class="cinema-container cinema-collection" aria-labelledby="cinema-catalogue">
    <header>
      <div>
        <h2 id="cinema-catalogue">{copy.collection}</h2>
        <p>{copy.intro}</p>
      </div>
      <a class="cinema-text-link" href={$localizedLink('/cinema.rss')}>{copy.rss} ↗</a>
    </header>
    <div class="cinema-grid">
      {#each collection as film (film.slug)}
        <CinemaCard {film} status={data.availability[film.slug]} />
      {/each}
    </div>
    <p class="cinema-notice">{copy.notice}</p>
  </section>
</div>
