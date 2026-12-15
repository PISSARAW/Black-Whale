<script lang="ts">
  import { tools } from '$lib/guide/tools'
  import { warPages } from '$lib/war/pages'
  import SearchBox from '$lib/search/SearchBox.svelte'
  import MangaIcon from '$lib/components/icons/MangaIcon.svelte'
  import type { PageData } from './$types'
  import BlackWhaleVoyage from '$lib/components/home/BlackWhaleVoyage.svelte'
  import VoyageDialog from '$lib/components/home/VoyageDialog.svelte'
  import { voyageCopy } from '$lib/components/home/voyageCopy'
  import Seo from '$lib/components/Seo.svelte'
  import { hunterWorkSchema, publisherSchema, websiteSchema } from '$lib/seo/schema'
  import { link, locale, t } from '$lib/i18n'
  import { LOCALE_TAGS } from '$lib/i18n/config'
  import { roomPhoto } from '$lib/photos'
  import HomeEntrances from '$lib/components/home/HomeEntrances.svelte'
  import { PUBLIC_FEATURES } from '$lib/config/features'

  let { data }: { data: PageData } = $props()
  let viewer: ReturnType<typeof VoyageDialog> | undefined = $state()
  let dialogueOpen = $state(false)
  const voyage = $derived(voyageCopy[$locale])

  // A fixed time zone keeps the server render and the hydrated markup identical
  // whatever the visitor's machine is set to; the locale follows the copy.
  let dateFormatter = $derived(
    new Intl.DateTimeFormat($t.common.intlLocale, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }),
  )
  let formatDate = $derived((value: string) => dateFormatter.format(new Date(value)))

  const featuredRooms = [
    { id: 'tier-1-banquet-hall', en: 'Banquet Hall', fr: 'Salle du banquet' },
    { id: 'tier-3-observation-deck', en: 'Observation Deck', fr: 'Pont d’observation' },
    {
      id: 'tier-1-vvip-recreation-hall',
      en: 'VVIP Recreation Hall',
      fr: 'Grande salle de loisirs VVIP',
    },
  ]

  let dossiers = $derived([
    {
      href: '/discover/feed',
      title: 'Black Whale Discover',
      copy:
        $locale === 'fr'
          ? 'Retrouve les dernières publications et tes recommandations.'
          : 'Browse recent releases and your recommendations.',
    },
    { href: '/characters', title: $t.nav.characters, copy: $t.registry.note },
    { href: '/timeline', ...$t.home.dossiers.timeline },
    ...[warPages.recap, warPages.council, warPages.knowledge, warPages.cases].map((entry) => ({
      href: entry.path,
      title: entry.title[$locale],
      copy: entry.description[$locale],
    })),
    ...tools
      .filter((tool) => tool.path !== '/')
      .map((tool) => ({
        href: tool.path,
        title: tool[$locale][0],
        copy: tool[$locale][1],
      })),
    {
      href: '/guide#tools',
      title: $locale === 'fr' ? 'Guide des outils' : 'Tool guide',
      copy:
        $locale === 'fr'
          ? 'Choisissez un outil pour chercher, comparer ou simuler.'
          : 'Choose a tool to search, compare or simulate.',
    },
    ...(PUBLIC_FEATURES.perspectives
      ? [{ href: '/perspectives', ...$t.home.dossiers.perspectives }]
      : []),
  ])
</script>

<Seo
  description={$t.home.seoDescription}
  jsonLd={[
    websiteSchema({
      description: $t.seo.siteDescription,
      language: LOCALE_TAGS[$locale].html,
      path: $link('/'),
    }),
    publisherSchema(),
    { '@context': 'https://schema.org', ...hunterWorkSchema() },
  ]}
/>

<section class="hero" aria-labelledby="home-title">
  <BlackWhaleVoyage blocked={dialogueOpen} />
  <div class="hero-copy">
    <p class="archive-label">{$t.home.eyebrow}</p>
    <h1 id="home-title">{$t.home.titleBrand}</h1>
    <SearchBox />
    <div class="hero-actions">
      <a class="surprise" href={$link('/discover')} data-sveltekit-preload-data="off"
        >{$locale === 'fr' ? 'Surprenez-moi' : 'Surprise me'}</a
      >
      <button
        class="film-action"
        data-hatsu-pass
        type="button"
        disabled={!viewer}
        onclick={() => viewer?.show('film')}
      >
        {voyage.watch}<span class="duration">{voyage.duration}</span>
      </button>
      <button
        class="hatsu-action"
        data-hatsu-pass
        type="button"
        disabled={!viewer}
        onclick={() => viewer?.show('hatsu')}
      >
        {voyage.hatsu}
      </button>
    </div>
  </div>
</section>
<VoyageDialog bind:this={viewer} bind:open={dialogueOpen} />

<div class="home-page">
  <HomeEntrances />
  <div class="archive-summary">
    <p class="scope-copy">{$t.discovery.homeScope(data.coverage.first, data.coverage.last)}</p>
    <div class="records">
      {#if data.latestChapter}
        <a class="latest-record" href={$link('/timeline')}>
          <span class="record-label">{$t.home.latestChapter}</span>
          <span class="record-body">
            <strong>{data.latestChapter.number} · {data.latestChapter.title}</strong>
            {#if data.latestChapter.date}<small
                >{$t.home.published(formatDate(data.latestChapter.date))}</small
              >{/if}
          </span>
        </a>
      {/if}

      <p class="latest-record">
        <span class="record-label">{$t.home.living.label}</span>
        <span class="record-body">
          <strong>{$t.home.living.count(data.living.alive, data.living.total)}</strong>
          <small
            >{data.living.asOfChapter === null
              ? $t.home.living.latest
              : $t.home.living.asOf(data.living.asOfChapter)}{data.living.unknown
              ? ` · ${$t.home.living.unknown(data.living.unknown)}`
              : ''}</small
          >
        </span>
      </p>
    </div>
  </div>

  <section class="rooms" aria-labelledby="home-rooms-title">
    <header>
      <h2 id="home-rooms-title">{$t.nav.virtualTour}</h2>
      <a href={`${$link('/tour/sources')}#rooms`}
        >{$locale === 'fr' ? 'Toutes les vues' : 'All room photos'}</a
      >
    </header>
    <div class="room-gallery">
      {#each featuredRooms as room (room.id)}
        {@const photo = roomPhoto(room.id)}
        {#if photo}
          <a href={`${$link('/tour')}?space=${room.id}`}>
            <img src={photo} alt="" width="640" height="360" loading="lazy" decoding="async" />
            <span>{room[$locale]} <MangaIcon name="arrowUpRight" /></span>
          </a>
        {/if}
      {/each}
    </div>
  </section>

  <section class="manifest" aria-label={$t.layout.archiveSections}>
    <div class="dossier-grid">
      {#each dossiers as dossier (dossier.href)}
        <a href={$link(dossier.href)} class="dossier-card">
          <h2>{dossier.title}</h2>
          <p>{dossier.copy}</p>
          <span class="directory-arrow" aria-hidden="true"><MangaIcon name="arrowRight" /></span>
        </a>
      {/each}
    </div>
  </section>
</div>

<style>
  .home-page {
    max-width: 1280px;
    margin: auto;
    padding: 0 var(--page-gutter) 4rem;
  }
  .rooms {
    margin-bottom: 2rem;
  }
  .rooms header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.5rem 1rem;
    margin-bottom: 0.85rem;
  }
  .rooms header a {
    color: var(--accent-gold-bright);
    font-size: 0.82rem;
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }
  .rooms h2 {
    margin: 0;
    color: var(--text-primary);
    font-size: 1.25rem;
  }
  .room-gallery {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
    gap: 1rem;
  }
  .room-gallery a {
    display: grid;
    overflow: hidden;
    border: 1px solid var(--line-subtle);
    border-radius: 4px;
    color: var(--text-primary);
    background: var(--surface-panel);
    text-decoration: none;
  }
  .room-gallery a:is(:hover, :focus-visible) {
    border-color: var(--accent-gold);
    color: var(--accent-gold-bright);
  }
  .room-gallery img {
    display: block;
    width: 100%;
    height: auto;
  }
  .room-gallery span {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
    padding: 0.7rem 0.85rem;
  }
  .hero {
    position: relative;
    isolation: isolate;
    display: flex;
    min-height: min(56rem, calc(96svh - var(--header-height)));
    align-items: center;
    text-align: center;
    background: #081015;
  }
  .hero-copy {
    width: 100%;
    max-width: 1440px;
    margin-inline: auto;
    padding: 3rem var(--page-gutter);
    background: linear-gradient(transparent, #030a11ab 30%, #030a1199 65%, transparent);
    color: #f7f3e8;
  }
  .archive-label {
    margin: 0 0 1rem;
    color: #e2c481;
    font-size: 0.74rem;
    font-weight: 650;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }
  h1 {
    margin: 0 0 1.65rem;
    font:
      400 clamp(2.1rem, 7.5vw, 6rem)/1.08 Georgia,
      var(--font-display),
      serif;
    letter-spacing: -0.06em;
  }
  .hero-actions {
    justify-content: center;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.65rem;
    margin-top: 1.45rem;
  }
  .surprise {
    background: #081015db;
    color: #fff;
    text-decoration: none;
  }
  .surprise,
  .hero-actions button {
    display: inline-flex;
    min-height: 44px;
    align-items: center;
    gap: 0.65rem;
    padding: 0.55rem 0.85rem;
    border: 1px solid #e6e9e775;
    border-radius: 0.2rem;
    font: 550 0.88rem/1.35 var(--font-sans);
    text-decoration: none;
    cursor: pointer;
  }
  .film-action,
  .hatsu-action {
    background: #081015db;
    color: #f7f3e8;
  }
  .hero-actions button:hover {
    border-color: #f0dfb1;
    box-shadow: 0 0 0 1px #f0dfb1;
  }
  .duration {
    color: #d7d0bc;
    font-size: 0.74rem;
    white-space: nowrap;
  }
  .archive-summary {
    margin-block: 0 1.75rem;
  }
  .records {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.8rem 2rem;
  }
  .scope-copy {
    max-width: 38rem;
    margin: 1.3rem 0 1.2rem;
    color: var(--text-muted);
    font-size: 0.85rem;
    line-height: 1.7;
  }
  .latest-record {
    display: grid;
    gap: 0.35rem;
    margin: 0;
    color: var(--text-secondary);
    text-decoration: none;
    font-size: 0.75rem;
  }
  .record-label {
    color: var(--text-muted);
  }
  .record-body {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem 1rem;
    align-items: baseline;
  }
  .record-body strong {
    font-weight: 500;
    color: var(--text-primary);
  }
  .record-body small {
    font-size: inherit;
    color: var(--text-muted);
  }
  .dossier-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 2rem;
    border-top: 1px solid var(--line-default);
    padding-top: 1.75rem;
  }
  .dossier-card {
    position: relative;
    padding-right: 2rem;
    color: inherit;
    text-decoration: none;
  }
  .dossier-card h2 {
    margin: 0;
    font: 500 1.05rem/1.5 var(--font-sans);
  }
  .dossier-card p {
    max-width: 32rem;
    margin: 0.6rem 0 0;
    color: var(--text-secondary);
    font-size: 0.85rem;
    line-height: 1.7;
  }
  .directory-arrow {
    position: absolute;
    right: 0;
    top: 0.25rem;
    color: var(--text-muted);
  }
  .dossier-card:hover h2,
  .dossier-card:hover .directory-arrow {
    color: var(--accent-gold-bright);
  }
  @media (max-width: 800px) {
    .records,
    .dossier-grid {
      grid-template-columns: 1fr;
      gap: 1.75rem;
    }
  }
</style>
