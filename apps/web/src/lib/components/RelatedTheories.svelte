<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import type { TheoryLink } from '$lib/server/theories/connections'
  let { items }: { items: TheoryLink[] } = $props()
  const fr = $derived($locale === 'fr')
</script>

{#if items.length}
  <section aria-labelledby="related-theories">
    <h2 id="related-theories">
      {fr ? 'Théories de fans associées' : 'Related fan theories'} <small>({items.length})</small>
    </h2>
    <p>
      {fr
        ? 'Ces interprétations de fans peuvent se contredire. Chaque fiche présente ses sources et les indices du manga.'
        : 'These fan interpretations may disagree. Each entry includes its sources and evidence from the manga.'}
    </p>
    <ul>
      {#each items as item (item.path)}
        <li>
          <a href={$link(item.path)}>{item.title[$locale]}</a>
          <small>· <a href={$link(item.profile)}><bdi>{item.author}</bdi></a></small>
        </li>
      {/each}
    </ul>
  </section>
{/if}

<style>
  section {
    margin: 2rem 0;
    padding: 1.2rem;
    border: 1px solid var(--line-subtle);
    border-radius: 0.75rem;
    color: var(--text-primary);
    overflow-wrap: anywhere;
  }
  h2 {
    margin: 0;
    font: 1.55rem/1.2 var(--font-display);
  }
  p,
  small {
    color: var(--text-secondary);
  }
  ul {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  li {
    padding: 0.6rem 0;
    border-top: 1px solid var(--line-subtle);
  }
  a {
    color: var(--accent-gold-bright);
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }
</style>
