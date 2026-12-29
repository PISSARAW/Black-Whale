<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import Icon from './Icon.svelte'
  const fr = $derived($locale === 'fr')
  let ping = $state(300)
  const queues = $derived([
    [
      'ranked',
      fr ? 'Classé' : 'Ranked',
      fr ? 'Adversaire de niveau proche' : 'Similar skill level',
    ],
    ['casual', fr ? 'Amical' : 'Casual', fr ? 'Sans effet sur la cote' : 'No rating change'],
    [
      'tournament',
      fr ? 'Tournois' : 'Tournaments',
      fr ? 'Créer ou rejoindre un tableau' : 'Create or join a bracket',
    ],
  ])
</script>

<section class="deck competition">
  <header>
    <h2>{fr ? 'Compétition Clash' : 'Clash competition'}</h2>
    <label
      >{fr ? 'Latence cumulée max.' : 'Combined latency limit'}
      <select bind:value={ping}
        >{#each [100, 200, 300, 500] as value (value)}<option {value}>{value} ms</option
          >{/each}</select
      >
    </label>
  </header>
  <nav aria-label={fr ? 'Files et tournois' : 'Queues and tournaments'}>
    {#each queues as [id, title, sub] (id)}
      <a
        href={$link(
          '/fighting/pvp/online?queue=' + id + (id === 'tournament' ? '' : '&rtt=' + ping),
        )}
      >
        <span><b>{title}</b><small>{sub}</small></span><Icon name="arrow" size={18} />
      </a>
    {/each}
  </nav>
</section>

<style>
  .competition {
    padding-bottom: 0;
  }
  header,
  nav,
  a,
  label {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.8rem;
  }
  header {
    flex-wrap: wrap;
    margin-bottom: 0.75rem;
  }
  nav {
    gap: 2.2rem;
  }
  a {
    flex: 1;
    padding: 1rem 0;
    border-block: 1px solid var(--stroke);
    color: var(--accent);
  }
  a:hover {
    border-color: var(--accent);
  }
  b {
    font-size: 1.04rem;
    color: #fcf9ef;
  }
  small,
  label {
    font-size: 0.875rem;
    color: var(--muted);
  }
  small {
    display: block;
    margin-top: 0.25rem;
  }
  select {
    padding: 0.35rem 0.7rem;
    border: 1px solid var(--stroke);
    background: #15232f;
    border-radius: 4px;
    color: #eff3f9;
  }
  @media (max-width: 700px) {
    nav {
      display: block;
    }
    a + a {
      border-top: none;
    }
    header {
      margin-bottom: 1rem;
    }
  }
</style>
