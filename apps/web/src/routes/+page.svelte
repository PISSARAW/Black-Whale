<script lang="ts">
  import { onMount } from 'svelte'
  import { practiceOpen, voyageHatsuAction, switchingVoyageHatsu } from '$lib/nen/hatsuState'
  import SearchBox from '$lib/search/SearchBox.svelte'
  import HomeWordmark from '$lib/components/home/HomeWordmark.svelte'
  import { showSurprise, surpriseDestination } from '$lib/components/interludes/loading'
  import VoyageIcon from '$lib/components/home/VoyageIcon.svelte'
  import type { PageData } from './$types'
  import BlackWhaleVoyage from '$lib/components/home/BlackWhaleVoyage.svelte'
  import VoyageDialog from '$lib/components/home/VoyageDialog.svelte'
  import { voyageCopy } from '$lib/components/home/voyageCopy'
  import Seo from '$lib/components/Seo.svelte'
  import { hunterWorkSchema, publisherSchema, websiteSchema } from '$lib/seo/schema'
  import { link, locale, t } from '$lib/i18n'
  import { LOCALE_TAGS } from '$lib/i18n/config'
  import { roomPhoto } from '$lib/photos'
  import HunterEarthFeature from '$lib/components/home/HunterEarthFeature.svelte'
  import HomeEntrances from '$lib/components/home/HomeEntrances.svelte'

  let { data }: { data: PageData } = $props()
  let viewer: ReturnType<typeof VoyageDialog> | undefined = $state()
  let dialogueOpen = $state(false)
  const voyage = $derived(voyageCopy[$locale])

  onMount(() => {
    voyageHatsuAction.set(() => viewer?.show('hatsu'))
    return () => {
      voyageHatsuAction.set(null)
      switchingVoyageHatsu.set(false)
    }
  })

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
  <BlackWhaleVoyage blocked={dialogueOpen || $practiceOpen || !!$surpriseDestination} />
  <div class="hero-copy">
    <h1 id="home-title"><span>{$t.home.titleBrand}</span><HomeWordmark /></h1>
    <SearchBox home />
    <div class="hero-actions">
      <a
        class="surprise"
        href={$link('/discover')}
        data-sveltekit-preload-data="off"
        onclick={showSurprise}
        ><VoyageIcon name="dice" size={21} />{$locale === 'fr' ? 'Surprenez-moi' : 'Surprise me'}</a
      >
      <button
        class="film-action"
        data-hatsu-pass
        type="button"
        disabled={!viewer}
        onclick={() => viewer?.show('film')}
      >
        <VoyageIcon name="film" size={23} />{voyage.watch}<span class="duration"
          >{voyage.duration}</span
        >
      </button>
    </div>
  </div>
  <a class="open-archive" href="#archives" data-hatsu-pass>
    {$locale === 'fr' ? 'Les archives' : 'Archives'}
    <VoyageIcon name="down" size={19} />
  </a>
</section>
<VoyageDialog bind:this={viewer} bind:open={dialogueOpen} bind:choosing={$switchingVoyageHatsu} />

<section id="archives" class="log" aria-labelledby="log-title" data-hatsu-pass>
  <div class="paper">
    <header class="masthead">
      <h2 id="log-title">
        {$locale === 'fr' ? 'Journal de bord' : 'Ship’s log'}
      </h2>
      <span
        >Hunter × Hunter ·
        {$locale === 'fr' ? 'Chapitres' : 'Chapters'}
        {data.coverage.first}–{data.coverage.last}</span
      >
    </header>
    <div class="spread">
      <HunterEarthFeature />
      <div class="register">
        {#if data.latestChapter}
          <a class="latest" href={$link('/timeline')}>
            <span>{$t.home.latestChapter}</span>
            <strong>{data.latestChapter.number} · {data.latestChapter.title}</strong>
            {#if data.latestChapter.date}<small
                >{$t.home.published(formatDate(data.latestChapter.date))}</small
              >{/if}
          </a>
        {/if}
        <a href={$link('/characters')}>
          <span>{$t.home.living.label}</span>
          <strong>{$t.home.living.count(data.living.alive, data.living.total)}</strong>
          <small
            >{data.living.asOfChapter === null
              ? $t.home.living.latest
              : $t.home.living.asOf(data.living.asOfChapter)}{data.living.unknown
              ? ` · ${$t.home.living.unknown(data.living.unknown)}`
              : ''}</small
          >
        </a>
      </div>
    </div>
    <section class="rooms" aria-labelledby="home-rooms-title">
      <header>
        <h3 id="home-rooms-title">{$t.nav.virtualTour}</h3>
        <a href={`${$link('/tour/sources')}#rooms`}
          >{$locale === 'fr' ? 'Toutes les vues' : 'All room photos'}
          <VoyageIcon name="arrow" size={16} /></a
        >
      </header>
      <div class="panels">
        {#each featuredRooms as room (room.id)}
          {@const photo = roomPhoto(room.id)}
          {#if photo}
            <a href={`${$link('/tour')}?space=${room.id}`}>
              <img src={photo} alt="" width="640" height="360" loading="lazy" decoding="async" />
              <span>{room[$locale]}</span>
            </a>
          {/if}
        {/each}
      </div>
    </section>
    <HomeEntrances />
    <p class="scope-copy">{$t.discovery.homeScope(data.coverage.first, data.coverage.last)}</p>
  </div>
</section>

<style>
  .hero {
    position: relative;
    isolation: isolate;
    display: flex;
    min-height: max(34rem, calc(100svh - var(--header-height)));
    align-items: center;
    padding: 3rem 0 max(7.5rem, 20svh);
    color: #fafbfd;
    background: #080f15;
  }
  .hero-copy {
    width: min(39vw, 38rem);
    margin-left: 6.5vw;
  }
  h1 {
    width: 91%;
    margin: 0 auto clamp(1.5rem, 3.6vh, 2.5rem);
    filter: drop-shadow(0 3px 4px #07111b45);
  }
  h1 span {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  .hero-actions,
  .hero-actions > *,
  .open-archive {
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .hero-actions {
    gap: clamp(1.25rem, 2.6vw, 2.5rem);
    margin-top: 0.8rem;
  }
  .hero-actions > *,
  .open-archive {
    min-height: 44px;
    padding: 0;
    gap: 0.5rem;
    color: inherit;
    border: 0;
    background: none;
    text-decoration: none;
    font: 600 0.9rem/1.35 var(--font-sans);
    text-shadow: 0 1px 5px #071018;
    cursor: pointer;
  }
  .hero-actions > :is(:hover, :focus-visible),
  .open-archive:is(:hover, :focus-visible) {
    color: #ffda89;
    text-decoration: underline;
    text-underline-offset: 0.35em;
  }
  .duration {
    font-size: 0.75rem;
    font-weight: 400;
  }
  .open-archive {
    position: absolute;
    bottom: 1.65rem;
    left: 50%;
    transform: translateX(-50%);
    font-size: 0.85rem;
  }
  @media (max-width: 1000px) {
    .hero-copy {
      margin-left: 4.5vw;
      width: 46vw;
    }
    .duration {
      display: none;
    }
  }
  @media (max-width: 760px), (max-aspect-ratio: 11/10) {
    .hero {
      justify-content: center;
      align-items: flex-start;
      padding: clamp(10.5rem, 31svh, 27rem) 0 4.75rem;
      min-height: 0;
    }
    .hero-copy {
      width: min(90vw, 32rem);
      margin: 0;
    }
    h1 {
      width: 91%;
      margin-bottom: 1.35rem;
    }
    .hero-actions {
      gap: 1.4rem;
      margin-top: 0.45rem;
    }
    .hero-actions > * {
      font-size: clamp(0.75rem, 3.5vw, 0.9rem);
      gap: 0.35rem;
    }
    .open-archive {
      bottom: 0.85rem;
    }
  }
  @media (max-height: 500px) and (orientation: landscape) {
    .hero {
      padding-block: 1rem 5rem;
      min-height: clamp(16.5rem, calc(100svh - var(--header-height)), 20rem);
      justify-content: flex-start;
      align-items: center;
    }
    .hero-copy {
      width: clamp(17.5rem, 42vw, 32rem);
      margin-left: 4.5vw;
    }
    h1 {
      width: 85%;
      margin: 0 auto 1rem;
    }
    .hero-actions {
      gap: 1rem;
      margin-top: 0.25rem;
    }
    .hero-actions > * {
      font-size: 0.75rem;
    }
  }
  .log {
    scroll-margin-top: var(--header-height);
    background: #080f15;
    color: #f0f3f4;
    --font-sans: system-ui;
    font-family: var(--font-sans);
    --journal-muted: #aab8c3;
    --journal-line: #b0c4d533;
  }
  .paper {
    margin: auto;
    max-width: 82rem;
    padding: clamp(2rem, 3.2vw, 3rem) var(--page-gutter) 3rem;
  }
  .masthead,
  .rooms header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .masthead {
    padding-bottom: 1.5rem;
  }
  .masthead h2 {
    margin: 0;
    font-size: clamp(1.6rem, 2.25vw, 2.1rem);
    font-weight: 600;
    letter-spacing: -0.035em;
    line-height: 1.25;
  }
  .masthead span,
  .register span,
  .register small {
    color: var(--journal-muted);
    font-size: 0.875rem;
    line-height: 1.5;
  }
  .spread {
    display: grid;
    grid-template-columns: minmax(0, 2.3fr) minmax(14rem, 1fr);
    align-items: center;
    gap: clamp(1.5rem, 4vw, 4rem);
    margin-bottom: clamp(2rem, 3.4vw, 3.25rem);
  }
  .register {
    display: grid;
    gap: 1.2rem;
  }
  .register > * {
    display: grid;
    align-content: start;
    gap: 0.4rem;
    margin: 0;
    text-decoration: none;
  }
  .register a + a {
    padding-top: 1.2rem;
    border-top: 1px solid var(--journal-line);
  }
  .register strong {
    font: 600 clamp(1.3rem, 1.75vw, 1.7rem)/1.2 var(--font-sans);
    letter-spacing: -0.035em;
  }
  .register a:is(:hover, :focus-visible) strong,
  .rooms a:hover span,
  .rooms header a:hover {
    color: var(--accent-gold-bright);
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }
  .rooms {
    margin-bottom: clamp(2rem, 3vw, 3rem);
  }
  .rooms h3 {
    margin: 0;
    font: 600 1.35rem/1.35 var(--font-sans);
    letter-spacing: -0.02em;
  }
  .rooms header a {
    display: inline-flex;
    gap: 0.45rem;
    align-items: center;
    min-height: 44px;
    font-size: 0.85rem;
    color: var(--journal-muted);
    text-decoration: none;
  }
  .panels {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: clamp(0.75rem, 1.75vw, 1.5rem);
    margin-top: 0.55rem;
  }
  .panels a {
    display: grid;
    align-content: start;
    gap: 0.65rem;
    text-decoration: none;
  }
  .panels img {
    width: 100%;
    height: auto;
    aspect-ratio: 2.05;
    object-fit: cover;
    border-radius: 0.4rem;
    filter: brightness(1.4) contrast(0.94);
  }
  .panels span {
    font-size: 0.95rem;
    font-weight: 500;
    line-height: 1.4;
    color: #e3eaf0;
  }
  .scope-copy {
    max-width: 78ch;
    margin: 2rem 0 0;
    line-height: 1.7;
    color: var(--journal-muted);
    font-size: 0.85rem;
  }
  @media (max-width: 760px) {
    .paper {
      padding-top: 1.45rem;
    }
    .masthead {
      padding-bottom: 1rem;
    }
    .masthead span,
    .register span,
    .register small {
      font-size: 0.8rem;
    }
    .spread {
      grid-template-columns: minmax(0, 1fr);
      margin-bottom: 1.25rem;
      gap: 1.4rem;
    }
    .register {
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }
    .register a + a {
      border: 0;
      padding: 0;
    }
    .register strong {
      font-size: clamp(1.1rem, 4.8vw, 1.55rem);
    }
    .register small {
      font-size: 0.75rem;
    }
    .panels {
      grid-template-columns: 1fr 1fr;
      gap: 1rem 0.75rem;
    }
    .panels a:first-child {
      grid-column: span 2;
    }
    .panels img {
      aspect-ratio: 16/9;
    }
    .panels a:first-child img {
      aspect-ratio: 2.2;
    }
    .panels span {
      font-size: 0.8rem;
    }
  }
</style>
