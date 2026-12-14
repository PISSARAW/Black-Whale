<script lang="ts">
  import { locale } from '$lib/i18n'
  let { resources }: { resources: { site: string; url: string; title: string }[] } = $props()
  const fr = $derived($locale === 'fr')
</script>

{#if resources.length}
  <details data-hatsu-pass>
    <summary>{fr ? 'Ressources externes' : 'External resources'} · {resources.length}</summary>
    <p>
      {fr
        ? 'Ces sites en anglais peuvent révéler la suite du manga, même si vous avez fixé une limite de lecture.'
        : 'These English-language sites may reveal later events regardless of your reading limit.'}
    </p>
    {#each resources as item (item.url)}
      <a href={item.url} target="_blank" rel="noopener noreferrer">{item.site} · {item.title} ↗</a>
    {/each}
  </details>
{/if}

<style>
  details {
    margin: 1.75rem 0;
    padding: 1rem 0;
    border-block: 1px solid var(--line-default);
  }
  summary {
    cursor: pointer;
    color: var(--text-primary);
  }
  a {
    display: block;
    color: #a7dce3;
    padding: 0.55rem 0;
  }
  p {
    color: var(--accent-gold-bright);
    line-height: 1.55;
  }
</style>
