<script lang="ts">
  import MangaIcon from '$lib/components/icons/MangaIcon.svelte'
  import type { PageData } from './$types'
  import BlackWhaleVoyage from '$lib/components/home/BlackWhaleVoyage.svelte'
  import VoyageDialog from '$lib/components/home/VoyageDialog.svelte'
  import { voyageCopy } from '$lib/components/home/voyageCopy'
  import Seo from '$lib/components/Seo.svelte'
  import { hunterWorkSchema, publisherSchema, websiteSchema } from '$lib/seo/schema'
  import { link, locale, t } from '$lib/i18n'
  import { LOCALE_TAGS } from '$lib/i18n/config'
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

  let dossiers = $derived([
    { href: '/characters', title: $t.nav.characters, copy: $t.registry.note },
    { href: '/timeline', ...$t.home.dossiers.timeline },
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
    <p class="archive-label">{$t.voyageArt.route}</p>
    <h1 id="home-title">{$t.home.titleBrand}</h1>
    <p class="lede">{$t.home.lede}</p>

    <div class="hero-actions">
      <a class="primary-action" href={$link('/ship')}>
        {$t.home.exploreShip}<MangaIcon name="arrowUpRight" />
      </a>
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
  <div class="archive-summary">
    <nav class="archive-links" aria-label={$t.layout.mainSections}>
      <a href={$link('/ship')}>{$t.home.exploreShip}<MangaIcon name="arrowUpRight" /></a>
      <a href={$link('/tour')}>{$t.home.walkTheShip}<MangaIcon name="arrowUpRight" /></a>
    </nav>
    <p class="scope-copy">{$t.discovery.homeScope(data.coverage.first, data.coverage.last)}</p>
    <div class="records">
      {#if data.latestChapter}
        <a class="latest-record" href={$link('/timeline')}>
          <span class="record-label">{$t.home.latestChapter}</span>
          <span class="record-body">
            <strong>{data.latestChapter.number} · {data.latestChapter.title}</strong>
            <small>{$t.home.published(formatDate(data.latestChapter.date))}</small>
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
  .hero {
    position: relative;
    isolation: isolate;
    display: flex;
    min-height: min(56rem, calc(96svh - var(--header-height)));
    align-items: end;
    background: #081015;
  }
  .hero-copy {
    width: 100%;
    max-width: 1440px;
    margin-inline: auto;
    padding: clamp(7rem, 31svh, 20rem) max(var(--page-gutter), 6.5vw) clamp(4.4rem, 9svh, 6rem);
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
    margin: 0;
    font:
      400 clamp(3.55rem, 8.5vw, 8.1rem)/0.88 Georgia,
      var(--font-display),
      serif;
    letter-spacing: -0.06em;
  }
  .lede {
    max-width: 24rem;
    margin: 1.35rem 0 0;
    color: #e9e9e3;
    font-size: 1rem;
    line-height: 1.55;
  }
  .hero-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.65rem;
    margin-top: 1.45rem;
  }
  .hero-actions :is(a, button) {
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
  .hero-actions .primary-action {
    background: #ead9ac;
    color: #142028;
    border-color: #ead9ac;
    font-weight: 650;
  }
  .film-action,
  .hatsu-action {
    background: #081015db;
    color: #f7f3e8;
  }
  .hero-actions :is(a, button):hover {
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
  .archive-links,
  .records {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.8rem 2rem;
  }
  .archive-links a {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    min-height: 44px;
    border-top: 1px solid var(--line-default);
    color: inherit;
    font-size: 0.9rem;
    text-decoration: none;
  }
  .archive-links a:hover {
    color: var(--accent-gold-bright);
  }
  .scope-copy {
    max-width: 38rem;
    margin: 0.55rem 0 1.2rem;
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
