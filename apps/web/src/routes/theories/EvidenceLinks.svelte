<script lang="ts">
  import { link, locale } from '$lib/i18n'
  let { links, suffix = '' }: { suffix?: string; links?: { href: string; label: string }[] } =
    $props()
</script>

{#if links?.length}
  <small>
    {$locale === 'fr' ? 'Voir aussi' : 'See also'}
    {#each links as source (source.href)}
      <a href={$link(source.href + suffix)}>{source.label} ↗</a>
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
