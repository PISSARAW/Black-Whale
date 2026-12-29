<script lang="ts">
  import AppIcon from './AppIcon.svelte'
  import { link, locale, routePath, t } from '$lib/i18n'
  import { catalogueUrl } from '$lib/reading/citation'
  type Destination = { href: string; label: string }
  let { close, additional }: { close: () => void; additional: Destination[] } = $props()
  const apps = [
    ['/hunter', 'Hunter ID', 'Hunter ID'],
    ['/discover/feed', 'Discover', 'Découvrir'],
    ['/news', 'Hunter News', 'Hunter News'],
    ['/alerts', 'Hunter Alerts', 'Hunter Alerts'],
    ['/', 'Search', 'Recherche'],
    ['/journeys', 'Journeys', 'Parcours'],
    ['/earth', 'Hunter Earth', 'Hunter Earth'],
    ['/ship', 'Map', 'Carte'],
    ['/my-maps', 'Hunter My Maps', 'Mes cartes'],
    ['/tour', 'Tour', 'Visite'],
    ['/characters', 'Characters', 'Personnages'],
    ['/timeline', 'Timeline', 'Chronologie'],
    ['/relationships', 'Factions', 'Factions'],
    ['/nen-academy', 'Nen Academy', 'Nen Academy'],
    ['/nen-archive', 'NenDex', 'NenDex'],
    ['/war', 'Recap', 'Résumé'],
    ['/war?view=knowledge', 'Who knows?', 'Qui sait quoi ?'],
    ['/theories', 'Theories', 'Théories'],
    ['/war?view=cases', 'Mysteries', 'Mystères'],
    ['/war?view=council', 'Council', 'Conseil'],
    ['/war?view=positions', 'Movements', 'Déplacements'],
    ['/cinema', 'Cinema', 'Cinéma'],
    ['/tour/modes', 'Play', 'Jouer'],
    ['/results', 'Assistant', 'Assistant'],
    ['/archive-coverage', 'Coverage', 'Couverture'],
    ['/war?view=network', 'Relations', 'Relations'],
    ['/scenarios', 'Scenarios', 'Scénarios'],
    ['/simulations', 'Lab', 'Labo'],
  ] as const
  const first = [
    '/hunter',
    '/',
    '/earth',
    '/ship',
    '/characters',
    '/timeline',
    '/tour',
    '/nen-archive',
    '/cinema',
    '/discover/feed',
    '/journeys',
    '/my-maps',
    '/war',
    '/relationships',
    '/tour/modes',
  ]

  function destinations() {
    const all: Destination[] = apps.map(([href, en, fr]) => ({
      href,
      label: $locale === 'fr' ? fr : en,
    }))
    for (const entry of additional) {
      if (!all.some((item) => item.href === entry.href)) all.push(entry)
    }
    const featured = first.flatMap((href) => all.filter((item) => item.href === href))
    return [featured, all.filter((item) => !first.includes(item.href))]
  }
  const groups = $derived(destinations())
</script>

{#if $routePath === '/about'}
  <nav class="about-shortcuts" aria-label={$locale === 'fr' ? 'Accès rapides' : 'Quick links'}>
    <a href={$link('/')} onclick={close}>{$t.common.home}</a>
    <a href={$link('/tour/sources')} onclick={close}>{$t.discovery.about.register}</a>
    <a href={$link('/community')} onclick={close}>{$locale === 'fr' ? 'Communauté' : 'Community'}</a
    >
    <a href={catalogueUrl} rel="noreferrer" target="_blank" onclick={close}>
      {$locale === 'fr' ? 'Dépôt GitHub' : 'GitHub repository'}
    </a>
  </nav>
{/if}

<nav aria-label="Applications">
  {#each groups as group, i (i)}
    <div class="apps">
      {#each group as app (app.href)}
        {@const search = $routePath === '/' && app.href === '/'}
        <a
          href={search ? '#home-search' : $link(app.href)}
          onclick={(event) => {
            close()
            if (!search || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
            event.preventDefault()
            const input = document.getElementById('home-search')
            input?.focus({ preventScroll: true })
            input?.scrollIntoView({ block: 'center', behavior: 'instant' })
          }}
        >
          <AppIcon href={app.href} />
          <span>{app.label}</span>
          {#if app.href === '/news'}<small
              >{$locale === 'fr' ? 'Bientôt disponible' : 'Coming soon'}</small
            >{/if}
        </a>
      {/each}
    </div>
  {/each}
</nav>

<style>
  .about-shortcuts {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    background: #17222f;
    border-radius: 1.2rem;
    padding: 0.25rem;
  }
  .about-shortcuts a {
    min-height: 44px;
    justify-content: center;
    font-weight: 500;
    font-size: 0.8125rem;
    padding: 0.25rem;
    color: #dbe9ff;
  }
  .about-shortcuts a:is(:hover, :focus-visible) {
    background: #37516f;
  }
  .apps {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    padding: 0.5rem 0.25rem;
    border-radius: 1.4rem;
    background: #f8fafd;
  }
  .apps + .apps {
    margin-top: 0.5rem;
  }
  a {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    text-decoration: none;
    overflow-wrap: anywhere;
    padding: 0.85rem 0.12rem 0.55rem;
    min-height: 5.85rem;
    gap: 0.45rem;
    color: #20252b;
    font: 400 0.875rem/1.25 system-ui;
    border-radius: 1rem;
    hyphens: auto;
  }
  a:is(:hover, :focus-visible) {
    background: #e2edff;
  }
  a:focus-visible {
    outline: 2px solid #2966b0;
    outline-offset: -2px;
  }
  small {
    font-size: 0.71rem;
    line-height: 1.25;
    margin-top: -0.25rem;
    color: #64522b;
  }
  @media (max-width: 370px) {
    a {
      font-size: 0.78rem;
      min-height: 5.25rem;
    }
  }
</style>
