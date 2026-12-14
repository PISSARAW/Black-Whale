<script lang="ts">
  import { page } from '$app/stores'
  import { link, locale } from '$lib/i18n'
  import type { LayoutData } from '../../routes/$types'
  const fr = $derived($locale === 'fr')
  const items = $derived(($page.data as LayoutData).journeyLinks)
</script>

{#if items?.length}
  <nav aria-label={fr ? 'Parcours associés' : 'Related journeys'}>
    {#each items as item (item.href)}
      <div>
        <a class="title" href={$link(item.href)}>{fr ? 'Parcours' : 'Journey'} · {item.title} →</a>
        {#each [[item.archive, 'Ch. ' + item.chapter], [item.map, fr ? 'Carte' : 'Map'], [item.film, 'Film'], [item.game, fr ? 'Jeu' : 'Game'], [item.simulation, 'Simulation']] as [href, label] (label)}
          {#if href && $link(href.split('?')[0]) !== $page.url.pathname}
            <a href={$link(href)}>{label}</a>
          {/if}
        {/each}
      </div>
    {/each}
  </nav>
{/if}

<style>
  nav {
    grid-column: 1/-1;
    display: grid;
    gap: 1rem;
  }
  div {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.45rem 1rem;
    padding: 1rem;
    border-left: 2px solid var(--accent-gold-bright);
    background: #efc7850a;
  }
  a {
    color: var(--text-primary);
    text-underline-offset: 0.2em;
    padding-block: 0.3rem;
    font-size: 0.9rem;
  }
  .title {
    color: var(--accent-gold-bright);
    font-size: 1.04rem;
    margin-right: auto;
  }
</style>
