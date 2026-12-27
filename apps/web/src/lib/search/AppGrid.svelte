<script lang="ts">
  import MangaIcon from '$lib/components/icons/MangaIcon.svelte'
  import { link, locale } from '$lib/i18n'
  let { close }: { close: () => void } = $props()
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
</script>

<nav aria-label="Applications">
  {#each apps as app (app[0])}
    <a href={$link(app[0])} onclick={close}
      ><MangaIcon name={app[1]} size="1.65rem" />{app[$locale === 'fr' ? 3 : 2]}
      {#if app[0] === '/news'}<small
          >{$locale === 'fr' ? 'Bientôt disponible' : 'Coming soon'}</small
        >{/if}</a
    >
  {/each}
</nav>

<style>
  nav {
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
  a :global(svg) {
    color: #efc785;
  }
  a:nth-child(3n + 2) :global(svg) {
    color: #8fced8;
  }
  a:nth-child(3n) :global(svg) {
    color: #c3b9eb;
  }
</style>
