<script lang="ts">
  import MangaIcon from '$lib/components/icons/MangaIcon.svelte'
  import type { MangaIconName } from '$lib/components/icons/mangaIcons'
  import AppIcon from './AppIcon.svelte'
  import { link, locale, routePath } from '$lib/i18n'
  type Destination = { href: string; label: string }
  let { close, additional }: { close: () => void; additional: Destination[] } = $props()
  const apps = [
    ['/hunter', 'aura', 'Hunter ID', 'Hunter ID'],
    ['/discover/feed', 'compass', 'Discover', 'Découvrir'],
    ['/news', 'scroll', 'Hunter News', 'Hunter News'],
    ['/alerts', 'pendulum', 'Hunter Alerts', 'Hunter Alerts'],
    ['/', 'search', 'Search', 'Recherche'],
    ['/journeys', 'compass', 'Journeys', 'Parcours'],
    ['/earth', 'compass', 'Hunter Earth', 'Hunter Earth'],
    ['/ship', 'compass', 'Map', 'Carte'],
    ['/my-maps', 'compass', 'Hunter My Maps', 'Mes cartes'],
    ['/tour', 'whale', 'Tour', 'Visite'],
    ['/characters', 'book', 'Characters', 'Personnages'],
    ['/timeline', 'pendulum', 'Timeline', 'Chronologie'],
    ['/relationships', 'factions', 'Factions', 'Factions'],
    ['/nen-academy', 'aura', 'Nen Academy', 'Nen Academy'],
    ['/nen-archive', 'aura', 'NenDex', 'NenDex'],
    ['/war', 'scroll', 'Recap', 'Résumé'],
    ['/war?view=knowledge', 'eye', 'Who knows?', 'Qui sait quoi ?'],
    ['/theories', 'question', 'Theories', 'Théories'],
    ['/war?view=cases', 'scales', 'Mysteries', 'Mystères'],
    ['/war?view=council', 'crown', 'Council', 'Conseil'],
    ['/war?view=positions', 'pendulum', 'Movements', 'Déplacements'],
    ['/cinema', 'play', 'Cinema', 'Cinéma'],
    ['/tour/modes', 'swords', 'Play', 'Jouer'],
    ['/results', 'book', 'Assistant', 'Assistant'],
    ['/archive-coverage', 'scroll', 'Coverage', 'Couverture'],
    ['/war?view=network', 'factions', 'Relations', 'Relations'],
    ['/scenarios', 'scales', 'Scenarios', 'Scénarios'],
    ['/simulations', 'flask', 'Lab', 'Labo'],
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
    const all: (Destination & { icon?: MangaIconName })[] = apps.map(([href, icon, en, fr]) => ({
      href,
      icon,
      label: $locale === 'fr' ? fr : en,
    }))
    if ($routePath !== '/') return [all]
    for (const entry of additional) {
      if (!all.some((item) => item.href === entry.href)) all.push(entry)
    }
    const featured = first.flatMap((href) => all.filter((item) => item.href === href))
    return [featured, all.filter((item) => !first.includes(item.href))]
  }
  const groups = $derived(destinations())
</script>

<nav aria-label="Applications" class:landing={$routePath === '/'}>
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
          {#if $routePath === '/'}
            <AppIcon href={app.href} />
          {:else}
            <MangaIcon name={app.icon ?? 'book'} size="1.65rem" />
          {/if}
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
  .apps {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.35rem;
  }
  a {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 0.55rem;
    padding: 0.85rem 0;
    border-radius: 0.75rem;
    color: var(--text-primary);
    text-decoration: none;
    font-size: 0.81rem;
    overflow-wrap: anywhere;
  }
  small {
    color: #efc785;
    font-size: 0.71rem;
    line-height: 1.25;
    margin-top: -0.25rem;
  }
  a:is(:hover, :focus-visible) {
    background: #ffffff12;
  }
  nav:not(.landing) a :global(svg) {
    color: #efc785;
  }
  nav:not(.landing) a:nth-child(3n + 2) :global(svg) {
    color: #8fced8;
  }
  nav:not(.landing) a:nth-child(3n) :global(svg) {
    color: #c3b9eb;
  }
  .landing .apps {
    gap: 0;
    padding: 0.5rem 0.25rem;
    border-radius: 1.4rem;
    background: #f8fafd;
  }
  .landing .apps + .apps {
    margin-top: 0.5rem;
  }
  .landing a {
    padding: 0.85rem 0.12rem 0.55rem;
    min-height: 5.85rem;
    gap: 0.45rem;
    color: #20252b;
    font: 400 0.875rem/1.25 system-ui;
    border-radius: 1rem;
    hyphens: auto;
  }
  .landing a:is(:hover, :focus-visible) {
    background: #e2edff;
  }
  .landing a:focus-visible {
    outline: 2px solid #2966b0;
    outline-offset: -2px;
  }
  .landing small {
    color: #64522b;
  }
  @media (max-width: 370px) {
    .landing a {
      font-size: 0.78rem;
      min-height: 5.25rem;
    }
  }
</style>
