<script lang="ts">
  import { link, locale } from '$lib/i18n'
  let {
    links,
    inference,
  }: { inference?: 'position' | 'nen'; links?: { href: string; label: string }[] } = $props()
</script>

{#if inference}
  <small
    ><strong
      >{$locale === 'fr' ? 'Déduction automatique' : 'Automatic inference'} · {inference === 'nen'
        ? 'Nen'
        : $locale === 'fr'
          ? 'Positions'
          : 'Locations'}</strong
    ></small
  >
{/if}
{#if links?.length}
  <small>
    {$locale === 'fr' ? 'Voir aussi' : 'See also'}
    {#each links as source}
      <a href={$link(source.href)}>{source.label} ↗</a>
    {/each}
  </small>
{/if}

<style>
  small {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
    margin-top: 0.4rem;
  }
  a {
    color: inherit;
    text-decoration: underline;
  }
</style>
