<script lang="ts">
  import { favorites, temporary, toggleFavorite } from './favorites'
  import { locale } from '$lib/i18n'
  let { id, title }: { id: string; title: string } = $props()
  const saved = $derived($favorites.includes(id))
  const label = $derived($locale === 'fr' ? 'Favori' : 'Favorite')
</script>

<button
  type="button"
  aria-pressed={saved}
  aria-label={label + ' · ' + title}
  onclick={() => toggleFavorite(id)}
  ><span aria-hidden="true">{saved ? '★' : '☆'}</span> {label}</button
>
{#if $temporary && saved}<small role="status"
    >{$locale === 'fr'
      ? 'Stockage indisponible, favori temporaire.'
      : 'Storage unavailable, temporary favorite.'}</small
  >{/if}

<style>
  button {
    background: transparent;
    color: inherit;
    border: 1px solid currentColor;
    border-radius: 1.5rem;
    padding: 0.45rem 0.8rem;
    cursor: pointer;
    min-height: 44px;
  }
  button[aria-pressed='true'] {
    color: #ffce85;
    background: #ffce8510;
  }
</style>
