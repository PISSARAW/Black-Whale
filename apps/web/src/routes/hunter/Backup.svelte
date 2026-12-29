<script lang="ts">
  import { favorites, temporary } from '../theories/favorites'
  import type { Profile } from './account'
  import { compareBackup } from './backup'
  import Icon from './Icon.svelte'

  export let profile: Profile
  export let limit: number | null
  export let fr: boolean
  $: status = compareBackup({ chapter: limit, favorites: $favorites }, profile, fr)
  $: storageMessage = fr ? 'Stockage local indisponible' : 'Local storage unavailable'
  $: current = !$temporary && status.current
</script>

<a href="#sync" class:current>
  <Icon name={current ? 'check' : 'sync'} size={23} />
  <span class="state">
    <span class="mobile-only">{fr ? 'Sauvegarde manuelle' : 'Manual backup'}</span>
    <span class="desktop-only"
      >{$temporary ? (fr ? 'Sauvegarde manuelle' : 'Manual backup') : status.title}</span
    >
    <span class="hint mobile-only">{$temporary ? storageMessage : status.short}</span>
    <span class="hint desktop-only">{$temporary ? storageMessage : status.hint}</span>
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
  </span>
  <Icon name="next" size={18} />
</a>

<style>
  a {
    display: grid;
    grid-template-columns: 2rem minmax(0, 1fr) auto 1.15rem;
    gap: 0.9375rem;
    align-items: center;
    border-block: 1px solid var(--outline);
    padding: 1.25rem 0.1rem;
    color: var(--sky);
  }
  a:hover {
    background: var(--sheet);
  }
  a :global(svg:first-child) {
    color: #deb978;
    justify-self: center;
  }
  a.current :global(svg:first-child) {
    color: var(--sky);
  }
  .state {
    display: grid;
    gap: 0.3125rem;
    font-weight: 600;
    color: #f4f7fb;
  }
  .hint {
    max-width: 48ch;
    font-size: 0.90625rem;
    line-height: 1.6;
    font-weight: 400;
    color: var(--secondary);
    overflow-wrap: anywhere;
  }
  .action-label {
    font-size: 0.9375rem;
    font-weight: 600;
  }
  @media (max-width: 900px) {
    a {
      gap: 0.5625rem;
      padding: 0.9375rem 0;
    }
    .state {
      gap: 0.125rem;
      font-size: 0.9375rem;
      font-weight: 500;
    }
    .hint,
    .action-label {
      font-size: 0.8125rem;
    }
  }
  @media (max-width: 360px) {
    a {
      gap: 0.3125rem;
    }
    .state {
      font-size: 0.875rem;
    }
    .hint,
    .action-label {
      font-size: 0.75rem;
    }
  }
</style>
