<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import { TOUR_MODE_PATHS } from '$lib/tour/modePaths'
  import Recommendations from '$lib/cinema/Recommendations.svelte'
  import type { clashConnections } from '$lib/server/clashConnections'
  let {
    name = '',
    connections = null,
    capped,
  }: {
    name?: string
    connections?: Awaited<ReturnType<typeof clashConnections>>
    capped: boolean
  } = $props()
  const fr = $derived($locale === 'fr')
  const q = $derived(encodeURIComponent(name))
  const archive = $derived(
    connections?.entry
      ? '/nen-archive?entry=' + encodeURIComponent(connections.entry)
      : '/nen-archive',
  )
</script>

<section id="explore" aria-labelledby="explore-heading">
  <h2 id="explore-heading">{name || 'Clash'} · Explore Black Whale</h2>
  {#if connections}
    <div class="ar-actions">
      <a href={$link('/characters/' + connections.slug)}
        >{fr ? 'Fiche du personnage' : 'Character profile'}</a
      >
      <a href={$link('/war?view=positions&q=' + q)}>{fr ? 'Déplacements' : 'Movements'}</a>
      {#each connections.abilities as ability (ability.id)}
        <a href={$link('/abilities/' + ability.id)}>{ability.name}</a>
      {/each}
    </div>
  {/if}
  <nav aria-labelledby="explore-heading">
    <div>
      <strong>{fr ? 'À bord' : 'On board'}</strong>
      <a href={$link(name ? '/results?q=' + q : '/')}
        >{fr ? 'Recherche' : 'Search'}{name ? ' · ' + name : ''}</a
      >
      <a href={$link('/ship')}>{fr ? 'Carte interactive' : 'Interactive map'}</a>
      <a href={$link(TOUR_MODE_PATHS.free)}>{fr ? 'Visite libre en 3D' : 'Free 3D tour'}</a>
      <a href={$link('/timeline')}>{fr ? 'Chronologie' : 'Timeline'}</a>
    </div>
    <div>
      <strong>{fr ? 'Comprendre le Nen' : 'Understand Nen'}</strong>
      {#if !capped}<a href={$link(archive)}>NenDex</a>{:else}<a href={$link('/abilities')}
          >{fr ? 'Pouvoirs visibles' : 'Visible abilities'}</a
        >{/if}
      <a href={$link('/nen-academy')}>{fr ? 'Académie du Nen' : 'Nen Academy'}</a>
      <a href={$link(name ? '/theories?q=' + q : '/theories')}
        >{fr ? 'Théories de fans' : 'Fan theories'}</a
      >
      <a href={$link('/hunter')}>{fr ? 'Profil Hunter' : 'Hunter profile'}</a>
    </div>
    <div>
      <strong>{fr ? 'Vidéos' : 'Videos'}</strong>
      <a href={$link('/cinema')}>{fr ? 'Cinéma' : 'Cinema'}</a>
      <a href={$link('/shorts')}>YouTube Shorts</a>
      <a href={$link('/tiktok')}>TikTok</a>
    </div>
  </nav>
  {#if connections}<Recommendations character={connections.slug} social={connections.social} />{/if}
</section>

<style>
  section {
    margin-top: clamp(40px, 6vw, 80px);
  }
  nav {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr));
    gap: 22px;
    border-block: 1px solid var(--edge);
    margin-top: 24px;
    padding: 24px 0;
  }
  nav div {
    display: grid;
    align-content: start;
  }
  nav strong {
    margin-bottom: 8px;
    font-size: 17px;
  }
  nav a {
    padding: 6px 0;
    font-size: 15px;
  }
</style>
