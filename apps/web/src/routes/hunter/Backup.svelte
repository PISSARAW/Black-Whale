<script lang="ts">
  import { favorites, temporary } from '../theories/favorites'
  import type { Profile } from './account'
  import { compareBackup } from './backup'
  import ArchiveIcon from './ArchiveIcon.svelte'
  import Icon from './Icon.svelte'

  export let profile: Profile
  export let limit: number | null
  export let fr: boolean
  $: status = compareBackup({ chapter: limit, favorites: $favorites }, profile, fr)
  $: current = !$temporary && status.current
  $: manual = fr ? 'Sauvegarde manuelle' : 'Manual backup'
</script>

<a href="#sync" class:current>
  <ArchiveIcon name={current ? 'saved' : 'disk'} />
  <span class="title">
    <span class="mobile-only">{manual}</span>
    <span class="desktop-only">
      {#if current}
        {fr ? 'Favoris et limite de lecture à jour' : 'Favorites and reading limit up to date'}
      {:else}
        {$temporary ? manual : status.title}
      {/if}
    </span>
  </span>
  <span class="action-label">
    {#if $temporary}
      {fr ? 'Détails' : 'Details'}
    {:else if current}
      <span class="mobile-only">{fr ? 'À jour' : 'Up to date'}</span>
      <span class="desktop-only">{fr ? 'Détails' : 'Details'}</span>
    {:else}
      {fr ? 'Comparer' : 'Compare'}
    {/if}
    <Icon name="next" size={18} />
  </span>
  {#if $temporary}
    <span class="hint">{fr ? 'Stockage local indisponible' : 'Local storage unavailable'}</span>
  {:else if !current}
    <span class="values">
      {#each status.rows as row (row.label)}
        <span class="source">{row.label}</span>
        <span>{row.limit}</span>
        <span class="total">{row.favorites}</span>
      {/each}
    </span>
    {#if status.sameSizeMismatch}
      <span class="hint">{fr ? 'Listes de favoris différentes' : 'Different favorites lists'}</span>
    {/if}
  {/if}
</a>

<style>
  a {
    display: grid;
    grid-template-columns: var(--row-icon) minmax(0, 1fr) auto;
    gap: 0.9375rem var(--row-gap);
    align-items: start;
    color: var(--sky);
    padding: 1.375rem var(--row-pad);
  }
  a > :global(svg) {
    justify-self: center;
    color: #efc47e;
  }
  a.current > :global(svg) {
    color: var(--sky);
  }
  a.current {
    align-items: center;
  }
  .title {
    color: #f4f7fb;
    font-weight: 600;
    line-height: 1.5rem;
  }
  .action-label {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    min-height: 1.5rem;
    font-size: 0.9375rem;
    font-weight: 600;
  }
  .values,
  .hint {
    grid-column: 2 / -1;
    color: #c1d0df;
    font-size: 0.9375rem;
    line-height: 1.55;
  }
  .values {
    display: grid;
    grid-template-columns: 1fr 1fr auto;
    gap: 0.375rem 1.625rem;
    max-width: 24.7rem;
    font-variant-numeric: tabular-nums;
  }
  .source {
    color: #ecf2fa;
    font-weight: 500;
  }
  .total {
    text-align: right;
  }
  @media (max-width: 700px) {
    a.current {
      padding-block: 1.0625rem;
    }
    a {
      row-gap: 0.5rem;
      padding-block: 0.9375rem;
    }
    .title {
      font-size: 0.9375rem;
    }
    .action-label {
      gap: 0.4375rem;
      font-size: 0.8125rem;
    }
    .values,
    .hint {
      font-size: 0.84375rem;
      line-height: 1.5;
    }
    .values {
      gap: 0.25rem 0.5rem;
      padding-right: 0.125rem;
    }
  }
  @media (max-width: 360px) {
    a {
      row-gap: 0.375rem;
      padding-block: 0.625rem;
    }
    .title {
      font-size: 0.875rem;
    }
    .action-label {
      font-size: 0.75rem;
    }
    .values,
    .hint {
      font-size: 0.78125rem;
    }
  }
</style>
