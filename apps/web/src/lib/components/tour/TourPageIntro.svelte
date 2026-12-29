<script lang="ts">
  import { arabicWalk, portugueseWalk, spanishWalk } from '$lib/i18n'
  import { page } from '$app/stores'
  import { MORENA_MODE_CHAPTER } from '$lib/tour/modePaths'
  import Seo from '$lib/components/Seo.svelte'
  import TourPageHeader from '$lib/components/tour/TourPageHeader.svelte'
  import { link, locale, t } from '$lib/i18n'
  import { breadcrumbSchema } from '$lib/seo/schema'
  import type { Ship } from '$lib/tour/blueprint'
  import { shipLength } from '$lib/tour/pagePresentation'

  interface Props {
    ship: Ship
    routeHref: string
    diningHref: string
  }

  let { ship, routeHref, diningHref }: Props = $props()
  const cap = $derived($page.data.spoilerFilter?.limit ?? Infinity)
</script>

<Seo
  title={$t.tour.seoTitle}
  description={$t.tour.seoDescription}
  jsonLd={breadcrumbSchema([
    { name: $t.common.home, path: $link('/') },
    { name: $t.nav.virtualTour, path: $link('/tour') },
  ])}
/>

<TourPageHeader
  title={$t.tour.title}
  intro={$t.tour.intro}
  counts={$t.tour.counts(
    ship.blueprint.spaces.length,
    ship.decks.length,
    ship.tiers.length - ship.decks.length,
  )}
  scale={$t.tour.scale(shipLength(ship))}
  morenaTitle={$t.tour.morena.title}
  morenaHref={cap >= MORENA_MODE_CHAPTER ? $link('/tour/morena') : null}
  modesTitle={$t.nav.tourModes}
  modesHref={$link('/tour/modes')}
/>

<div class="route-start">
  <a href={diningHref}>
    <strong
      >{$portugueseWalk
        ? 'Do nível 4 ao refeitório'
        : $spanishWalk
          ? 'Del nivel 4 al comedor'
          : $arabicWalk
            ? 'من الطابق الرابع إلى قاعة الطعام'
            : $locale === 'fr'
              ? 'Du pont 4 au réfectoire'
              : 'From deck 4 to the refectory'}</strong
    >
    <small>
      {$portugueseWalk
        ? 'Visita livre · cerca de 10 min · siga as placas e observe as rotinas recriadas'
        : $spanishWalk
          ? 'Visita libre · unos 10 min · sigue las señales y observa las rutinas recreadas'
          : $arabicWalk
            ? 'جولة حرة تستغرق نحو عشر دقائق. اتبع اللافتات وراقب الحياة اليومية المعاد بناؤها.'
            : $locale === 'fr'
              ? 'Vie libre · env. 10 min · suivez les panneaux et observez les routines reconstituées'
              : 'Free life · about 10 min · follow the signs and watch the reconstructed routines'}
    </small>
  </a>
  {#if cap >= 420}<a href={routeHref}>
      {$portugueseWalk
        ? 'Rota de Tserriednich (caps. 418–420)'
        : $spanishWalk
          ? 'Ruta de Tserriednich (caps. 418–420)'
          : $arabicWalk
            ? 'تتبّع مسار تسيريدنيخ (الفصول من 418 إلى 420)'
            : $locale === 'fr'
              ? 'Refaire le parcours de Tserriednich (chap. 418–420)'
              : 'Replay Tserriednich’s route (ch. 418–420)'}
    </a>{/if}
</div>

<style>
  :global(html.tour-immersive .tour-heading),
  :global(html.tour-immersive) .route-start {
    display: none;
  }
  .route-start {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    align-items: stretch;
    gap: 0.5rem;
    margin: -0.5rem 1rem 1.25rem;
  }
  .route-start a {
    padding: 0.55rem 0.8rem;
    border: 1px solid rgb(255 215 0 / 0.35);
    border-radius: 2px;
    color: var(--gold, #ffd700);
    font-size: 0.76rem;
    letter-spacing: 0.04em;
    text-decoration: none;
  }
  .route-start small {
    display: block;
    margin-top: 0.2rem;
    color: rgb(255 255 240 / 0.76);
    font-size: 0.72rem;
    letter-spacing: normal;
  }
  .route-start a:hover,
  .route-start a:focus-visible {
    border-color: rgb(255 215 0 / 0.75);
    background: rgb(255 215 0 / 0.06);
  }
</style>
