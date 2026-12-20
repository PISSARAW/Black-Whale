<script lang="ts">
  import Recommendations from '$lib/cinema/Recommendations.svelte'
  import { page } from '$app/stores'
  import Seo from '$lib/components/Seo.svelte'
  import { link, locale, t } from '$lib/i18n'
  import { breadcrumbSchema } from '$lib/seo/schema'
  import { MORENA_MODE_CHAPTER, TOUR_MODE_PATHS } from '$lib/tour/modePaths'
  import { GUIDE_PATH, guideLabel } from '$lib/seo/discovery'

  const readerLimit = $derived($page.data.spoilerFilter?.limit ?? null)
  const modes = $derived([
    {
      key: 'free',
      href: TOUR_MODE_PATHS.free,
      number: '01',
      accent: '#FFD700',
      copy: $t.tour.modes.free,
    },
    {
      key: 'meteor',
      href: TOUR_MODE_PATHS.meteor,
      copy: $t.tour.modes.meteor,
    },
    {
      key: 'clash',
      href: TOUR_MODE_PATHS.clash,
      number: '02',
      accent: '#d6ae48',
      copy: $t.tour.modes.clash,
    },
    {
      key: 'morena',
      href: TOUR_MODE_PATHS.morena,
      number: '03',
      accent: '#d94f68',
      copy: $t.tour.modes.morena,
    },
    {
      key: 'reconstruction',
      href: TOUR_MODE_PATHS.reconstruction,
      number: '04',
      accent: '#79b8ff',
      copy: $t.tour.modes.reconstruction,
    },
    {
      key: 'infiltration',
      href: TOUR_MODE_PATHS.infiltration,
      number: '05',
      accent: '#6ee7b7',
      copy: $t.tour.modes.infiltration,
    },
    {
      key: 'hunt',
      href: TOUR_MODE_PATHS.hunt,
      number: '06',
      accent: '#fb923c',
      copy: $t.tour.modes.hunt,
    },
    {
      key: 'arena',
      href: TOUR_MODE_PATHS.arena,
      number: '07',
      accent: '#ef4444',
      copy: $t.tour.modes.arena,
    },
    {
      key: 'investigation',
      href: TOUR_MODE_PATHS.investigation,
      number: '08',
      accent: '#c4b5fd',
      copy: $t.tour.modes.investigation,
    },
    {
      key: 'strategy',
      href: TOUR_MODE_PATHS.strategy,
      number: '09',
      accent: '#facc15',
      copy: $t.tour.modes.strategy,
    },
  ])
</script>

<Seo
  title={$t.tour.modes.seoTitle}
  description={$t.tour.modes.seoDescription}
  jsonLd={breadcrumbSchema([
    { name: $t.common.home, path: $link('/') },
    { name: $t.nav.virtualTour, path: $link('/tour') },
    { name: $t.nav.tourModes, path: $link('/tour/modes') },
  ])}
/>

<main class="modes-shell">
  <header>
    <nav aria-label="Breadcrumb" class="breadcrumb">
      <a href={$link('/tour')}>{$t.nav.virtualTour}</a><span>/</span><span>{$t.nav.tourModes}</span>
    </nav>
    <h1>{$t.tour.modes.title}</h1>
    <a href="/pt-br/black-whale/tour" hreflang="pt-BR" lang="pt-BR" data-sveltekit-reload
      >Visita em português</a
    >
    <a href="/es/black-whale/tour" hreflang="es" lang="es" data-sveltekit-reload
      >Visita en español</a
    >
    <a href="/ar/black-whale/tour" hreflang="ar" lang="ar" dir="rtl" data-sveltekit-reload
      >دليل الجولة ثلاثية الأبعاد بالعربية</a
    >
    <p class="intro">{$t.tour.modes.intro}</p>
    <a href={$link(GUIDE_PATH + '#tour-modes')}>{guideLabel[$locale]}</a>
  </header>

  <section class="mode-grid" aria-label={$t.nav.tourModes}>
    {#each modes.filter(({ key }) => key !== 'morena' || readerLimit === null || readerLimit >= MORENA_MODE_CHAPTER) as mode (mode.key)}
      <a class="mode-card" href={$link(mode.href)}>
        <span class="tag">{mode.copy.tag}</span>
        <h2>{mode.copy.title}</h2>
        <p>{mode.copy.description}</p>
        <span class="action"
          >{mode.key === 'clash' ? $t.tour.modes.clash.play : $t.tour.modes.open}<span
            aria-hidden="true"
          >
            →</span
          ></span
        >
      </a>
    {/each}
  </section>
  <a href={$link('/clash')}
    >Black Whale Clash · {$locale === 'fr' ? 'Combattants et techniques' : 'Fighters and moves'} →</a
  >
  <Recommendations target="/fighting" />
</main>

<style>
  .modes-shell {
    max-width: 1280px;
    margin: auto;
    padding: clamp(2rem, 4vw, 3.5rem) var(--page-gutter) 5rem;
  }
  header {
    margin-bottom: 2.5rem;
  }
  .breadcrumb {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
    margin-bottom: 1.5rem;
    color: var(--text-muted);
    font-size: 0.75rem;
  }
  .breadcrumb a {
    color: var(--text-secondary);
    text-decoration: none;
  }
  h1 {
    margin: 0;
    font-size: clamp(2.5rem, 5vw, 3.5rem);
    font-weight: 500;
    line-height: 1.1;
    letter-spacing: -0.02em;
  }
  .intro {
    max-width: 48rem;
    margin-top: 0.8rem;
    color: var(--text-secondary);
    font-size: 0.9rem;
    line-height: 1.75;
  }
  .mode-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: 3rem;
  }
  .mode-card {
    display: flex;
    flex-direction: column;
    align-items: start;
    min-width: 0;
    padding: 1.5rem 0;
    border-top: 1px solid var(--line-default);
    text-decoration: none;
  }
  .tag {
    color: var(--text-muted);
    font-size: 0.75rem;
  }
  h2 {
    margin: 0.5rem 0;
    font: 500 1.1rem/1.5 var(--font-sans);
  }
  .mode-card p {
    margin: 0 0 0.75rem;
    color: var(--text-secondary);
    font-size: 0.85rem;
    line-height: 1.75;
  }
  .action {
    display: inline-flex;
    min-height: 44px;
    align-items: center;
    gap: 1rem;
    color: var(--accent-gold-bright);
    font-size: 0.8rem;
  }
  .mode-card:hover h2 {
    color: var(--accent-gold-bright);
  }
  @media (max-width: 700px) {
    .mode-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
