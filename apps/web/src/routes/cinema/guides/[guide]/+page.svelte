<script lang="ts">
  import Seo from '$lib/components/Seo.svelte'
  import { link, locale } from '$lib/i18n'
  import { absoluteUrl } from '$lib/seo/config'
  import { cinemaCopy, chaptersLabel } from '$lib/cinema/copy'
  import { filmPoster } from '$lib/cinema/catalog'
  import { cinemaGuides, guidePath } from '$lib/cinema/guides'
  import { videoMetadata } from '$lib/cinema/watch'
  import '$lib/cinema/cinema.css'
  import type { PageData } from './$types'
  let { data }: { data: PageData } = $props()
  const copy = $derived(data.guide[$locale])
  const ui = $derived(cinemaCopy[$locale])
  const entries = $derived(
    data.videos.map((item) => ({ ...item, meta: videoMetadata({ ...item, locale: $locale }) })),
  )
  const schema = $derived({
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: copy.title,
    description: copy.intro,
    inLanguage: $locale,
    url: absoluteUrl($link(guidePath(data.guide.slug))),
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: entries.length,
      itemListElement: entries.map(({ meta }, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: meta.name,
        url: meta.url,
      })),
    },
  })
</script>

<Seo
  title={copy.title}
  description={copy.intro}
  card={{ app: 'cinema', result: entries[0]?.film.slug }}
  jsonLd={schema}
  translateJsonLd={false}
/>
<section class="cinema-container cinema-detail">
  <a class="cinema-text-link" href={$link('/cinema')}>← {ui.back}</a>
  <header class="cinema-detail-title">
    <h1>{copy.title}</h1>
    <p>{copy.intro}</p>
  </header>
  <nav class="cinema-jump" aria-label={ui.heading}>
    {#each cinemaGuides as item (item.slug)}
      <a
        aria-current={item.slug === data.guide.slug ? 'page' : undefined}
        href={$link(guidePath(item.slug))}>{item[$locale].label}</a
      >
    {/each}
    {#if data.limit == null}<a href={data.channel}>Explore Black Whale · YouTube ↗</a>{/if}
  </nav>
  {#if data.limit != null}<p class="cinema-notice">{ui.readerLimit(data.limit)}</p>{/if}
  {#each entries as entry (entry.path)}
    {@const film = entry.film}
    <article>
      <img src={filmPoster(film)} alt="" loading="lazy" width="480" height="270" />
      <div>
        {#if film.chapters}<a class="cinema-text-link" href={$link('/chapters/' + film.chapters[0])}
            >{chaptersLabel(film, $locale)}</a
          >{/if}
        <h2><a href={$link(entry.path)}>{entry.meta.name}</a></h2>
        <p>{entry.meta.description}</p>
        {#if film.slug === 'hisoka-vs-chrollo'}<p>{ui.hisokaCut}</p>{/if}
        <nav class="cinema-jump" aria-label={entry.meta.name}>
          <a href={$link(entry.path)}
            >{entry.video.kind === 'youtube' && entry.video.full
              ? film.format === 'clip'
                ? ui.clip
                : ui.watchFilm
              : ui.watchTrailer} →</a
          >
          {#if entry.meta.source}<a href={entry.meta.source}>YouTube ↗</a>{/if}
        </nav>
      </div>
    </article>
  {:else}<p>{ui.empty}</p>{/each}
</section>

<style>
  article {
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
    gap: clamp(1rem, 3vw, 2rem);
    padding: 2rem 0;
    border-top: 1px solid var(--line-subtle);
  }
  img {
    width: 100%;
    height: auto;
    border-radius: 0.5rem;
  }
  h2 {
    font: 1.75rem/1.2 var(--font-display);
    margin: 0.6rem 0;
  }
  p {
    line-height: 1.6;
    color: var(--text-secondary);
    margin: 0.65rem 0;
  }
  a[aria-current] {
    border-color: var(--accent-gold);
  }
  @media (max-width: 680px) {
    article {
      grid-template-columns: 1fr;
    }
  }
</style>
