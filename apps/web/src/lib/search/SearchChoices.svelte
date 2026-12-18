<script lang="ts">
  import { remember } from './recent'
  import { choiceHref, choicePrompt } from '$lib/search/choice'
  import { link, locale } from '$lib/i18n'
  import type { SearchResult } from './types'
  import { resultMeta } from './resultMeta'
  import type { Section } from './sections'
  let {
    items,
    query,
    section,
    page = 1,
    nav,
  }: {
    items: SearchResult[]
    query: string
    section: Section
    page?: number
    nav?: string
  } = $props()
  const fr = $derived($locale === 'fr')
</script>

<section aria-labelledby="search-choices">
  <h2 id="search-choices">
    {choicePrompt(items, $locale)}
  </h2>
  <ul>
    {#each items as item (item.id)}
      <li>
        <a class="pick" href={$link(choiceHref(query, item.id, { tab: section, page, nav }))}>
          <span>{item.title}</span>
          <small>{resultMeta(item, $locale)}</small>
          <small>{fr ? 'Choisir' : 'Select'} →</small>
        </a>
        <a
          class="open"
          onclick={() => remember(item.id)}
          href={$link(item.href)}
          aria-label={(fr ? 'Ouvrir ' : 'Open ') + item.title + ' · ' + resultMeta(item, $locale)}
          >{fr ? 'Ouvrir' : 'Open'} ↗</a
        >
      </li>
    {/each}
  </ul>
</section>

<style>
  section {
    margin: 1rem 0 1.5rem;
  }
  h2 {
    font-size: 1rem;
    margin: 0 0 0.75rem;
    color: var(--text-secondary);
  }
  ul {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr));
    gap: 0.6rem;
    list-style: none;
    padding: 0;
    margin: 0;
  }
  li {
    display: flex;
    flex-direction: column;
  }
  .open {
    align-self: flex-end;
    padding: 0.5rem;
    color: var(--text-secondary);
    font-size: 0.875rem;
  }
  .pick {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    justify-content: center;
    flex: 1;
    box-sizing: border-box;
    padding: 0.95rem 1rem;
    background: var(--surface-panel);
    border: 1px solid var(--line-strong);
    border-radius: 0.5rem;
    color: var(--text-primary);
    text-decoration: none;
  }
  a:hover,
  a:focus-visible {
    border-color: var(--accent-gold-bright);
    background: rgba(200, 169, 86, 0.08);
  }
  span {
    font-weight: 600;
  }
  small {
    color: var(--accent-gold-bright);
    line-height: 1.5;
  }
</style>
