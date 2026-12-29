<script lang="ts">
  import { browser } from '$app/environment'
  import EarthLink from '$lib/earth/bridge/EarthLink.svelte'
  import { loadingInterlude } from '$lib/components/interludes/loading'
  import Seo from '$lib/components/Seo.svelte'
  import { portugueseWalk, spanishWalk, arabicWalk, link, t } from '$lib/i18n'
  import { breadcrumbSchema } from '$lib/seo/schema'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()

  /** Keep the blueprint and geometry behind the route's hydration boundary. */
  const experience = browser ? import('./TourPageExperience.svelte') : Promise.resolve(null)
</script>

{#await experience}
  <Seo
    title={$t.tour.seoTitle}
    description={$t.tour.seoDescription}
    jsonLd={breadcrumbSchema([
      { name: $t.common.home, path: $link('/') },
      { name: $t.nav.virtualTour, path: $link('/tour') },
    ])}
  />

  <main class="tour-loading" use:loadingInterlude aria-busy="true" aria-live="polite">
    <p class="eyebrow">{$t.nav.virtualTour}</p>
    <h1>{$t.tour.title}</h1>
    {#if $portugueseWalk}<p>{$t.tour.seoDescription}</p>
      <a href="/pt-br/black-whale/tour">Guia e pontos de partida</a>{:else if $spanishWalk}<p>
        {$t.tour.seoDescription}
      </p>
      <a href="/es/black-whale/tour">Guía y puntos de partida</a>{:else if $arabicWalk}
      <p>{$t.tour.seoDescription}</p>
      <a href="/ar/black-whale/tour">دليل الجولة وأماكن الانطلاق</a>
    {/if}
    <p>{$t.tour.loading}</p>
  </main>
{:then module}
  {#if module}
    {@const Experience = module.default}
    <Experience {data} />
    <EarthLink source={data.earthSource} parameter="eventId" />
  {/if}
{/await}

<style>
  .tour-loading {
    display: grid;
    min-height: 55vh;
    place-content: center;
    gap: 0.7rem;
    padding: 2rem;
    text-align: center;
  }

  .tour-loading h1,
  .tour-loading p {
    margin: 0;
  }

  .tour-loading h1 {
    color: var(--ivory, #fffff0);
    font-family: var(--font-display, serif);
    font-size: clamp(2rem, 6vw, 4rem);
  }

  .tour-loading p:not(.eyebrow) {
    color: rgb(255 255 240 / 0.65);
  }

  .eyebrow {
    color: var(--gold, #ffd700);
    font-size: 0.72rem;
    letter-spacing: 0.18em;
    text-transform: uppercase;
  }
</style>
