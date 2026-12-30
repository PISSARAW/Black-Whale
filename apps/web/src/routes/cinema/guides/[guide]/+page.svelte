<script lang="ts">
  import Seo from '$lib/components/Seo.svelte'
  import { link, locale } from '$lib/i18n'
  import { absoluteUrl } from '$lib/seo/config'
  import { cinemaCopy, chaptersLabel } from '$lib/cinema/copy'
  import { entryFor, poster } from '$lib/cinema/browse'
  import { chapterTime, durationSeconds } from '$lib/cinema/youtube'
  import { cinemaGuides, guidePath } from '$lib/cinema/guides'
  import { videoMetadata } from '$lib/cinema/watch'
  import Section from '$lib/archive/Section.svelte'
  import Icon from '$lib/cinema/Icon.svelte'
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
<Section view="cinema">
  <header>
    <a class="back ar-tag" href={$link('/cinema')}><Icon name="back" />{ui.back}</a>
    <h1>{copy.title}</h1>
    <p>{copy.intro}</p>
  </header>
  <nav class="guides" aria-label={ui.heading}>
    {#each cinemaGuides as item (item.slug)}
      <a
        aria-current={item.slug === data.guide.slug ? 'page' : undefined}
        href={$link(guidePath(item.slug))}
      >
        <Icon name={item.slug === 'trailers' ? 'trailer' : 'reel'} />
        {item[$locale].label}
      </a>
    {/each}
    {#if data.limit == null}<a class="channel" href={data.channel}
        >Explore Black Whale · YouTube ↗</a
      >{/if}
  </nav>
  {#if data.limit != null}<p class="limit">{ui.readerLimit(data.limit)}</p>{/if}
  <div class="films">
    {#each entries as entry, index (entry.path)}
      {@const film = entry.film}
      <article>
        <a class="still" href={$link(entry.path)} aria-label={entry.meta.name}>
          <img
            src={poster(entryFor(film, entry.video, entry.path.endsWith('/trailer')))}
            alt=""
            loading={index < 3 ? 'eager' : 'lazy'}
            width="480"
            height="270"
          />
          <span class="play"><Icon name="play" fill size={19} /></span>
          <span class="duration">{chapterTime(durationSeconds(entry.meta.duration))}</span>
        </a>
        <div class="copy">
          {#if film.chapters}<a class="chapter" href={$link('/chapters/' + film.chapters[0])}
              >{chaptersLabel(film, $locale)}</a
            >{/if}
          <h2><a href={$link(entry.path)}>{entry.meta.name}</a></h2>
          <p>{entry.meta.description}</p>
          {#if film.slug === 'hisoka-vs-chrollo'}<p class="cut">{ui.hisokaCut}</p>{/if}
        </div>
        <nav class="watch" aria-label={entry.meta.name}>
          <a href={$link(entry.path)}
            >{entry.video.kind === 'youtube' && entry.video.full
              ? film.format === 'clip'
                ? ui.clip
                : ui.watchFilm
              : ui.watchTrailer} →</a
          >
          {#if entry.meta.source}<a href={entry.meta.source}>YouTube ↗</a>{/if}
        </nav>
      </article>
    {:else}<p>{ui.empty}</p>{/each}
  </div>
</Section>

<style>
  header {
    max-width: 970px;
  }
  .back,
  .guides a {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    text-decoration: none;
  }
  header h1 {
    font-size: clamp(36px, 4.7vw, 64px);
    line-height: 1.04;
    margin-top: 18px;
  }
  header p {
    font-size: clamp(16px, 1.25vw, 19px);
    line-height: 1.55;
  }
  .guides,
  .watch {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    font-weight: 550;
    font-size: 15px;
  }
  .guides {
    margin: 28px 0 32px;
  }
  .guides a {
    padding: 11px 18px;
    border-radius: 32px;
    border: 1px solid var(--edge);
    background: #101e30c9;
    color: var(--ink);
  }
  .guides a[aria-current] {
    color: #071321;
    background: var(--link);
  }
  .guides .channel {
    padding-inline: 0;
    margin-inline-start: auto;
    color: var(--link);
    border-color: transparent;
    background: none;
  }
  .guides a:not(.channel):hover {
    color: #071321;
    background: white;
  }
  .limit {
    margin-bottom: 20px;
  }
  .films {
    display: grid;
    gap: 32px 22px;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  article {
    display: flex;
    flex-direction: column;
    border: 1px solid var(--edge);
    border-radius: 22px;
    background: linear-gradient(155deg, #15283bfa, #0c1622);
    overflow: hidden;
  }
  .still {
    position: relative;
    display: block;
    overflow: hidden;
  }
  img {
    width: 100%;
    height: auto;
    display: block;
    aspect-ratio: 16/9;
    object-fit: cover;
  }
  .play,
  .duration {
    position: absolute;
    inset-block-end: 14px;
    background: #050b14dc;
    color: white;
  }
  .play {
    display: grid;
    place-items: center;
    width: 42px;
    height: 42px;
    border: 1px solid #ffffff85;
    border-radius: 50%;
    inset-inline-start: 15px;
  }
  .still:hover .play {
    background: var(--link);
    color: #071321;
    border-color: transparent;
  }
  .still:focus-visible {
    outline-offset: -4px;
  }
  .duration {
    inset-inline-end: 15px;
    font-size: 13px;
    font-weight: 550;
    font-variant-numeric: tabular-nums;
    border-radius: 7px;
    padding: 3px 8px;
  }
  .copy {
    padding: 20px 21px;
  }
  .chapter {
    font-size: 14px;
    font-weight: 600;
    text-decoration: none;
  }
  .copy h2 {
    margin: 8px 0 12px;
    font-size: clamp(22px, 1.8vw, 26px);
  }
  h2 a {
    color: var(--ink);
    text-decoration: none;
  }
  .copy p {
    font-size: 15px;
  }
  .copy .cut {
    margin-top: 12px;
    font-size: 14px;
  }
  .watch {
    margin: auto 21px 10px;
    padding-top: 5px;
    border-top: 1px solid var(--edge);
    justify-content: space-between;
  }
  .watch a {
    padding-block: 10px;
    text-decoration: none;
  }
  .watch a:last-child:not(:only-child) {
    color: var(--muted);
    font-size: 14px;
  }
  .watch a:hover,
  .copy a:hover,
  .back:hover,
  .channel:hover {
    text-decoration: underline;
  }
  @media (max-width: 980px) {
    .films {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .guides .channel {
      margin-inline-start: 0;
    }
  }
  @media (max-width: 660px) {
    .films {
      grid-template-columns: minmax(0, 1fr);
      gap: 22px;
    }
    .guides {
      margin: 20px 0;
      gap: 8px;
    }
    .guides a {
      padding: 10px 14px;
      font-size: 14px;
    }
  }
</style>
