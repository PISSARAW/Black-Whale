<script lang="ts">
  import { browser } from '$app/environment'
  import { page } from '$app/stores'
  import { link, locale } from '$lib/i18n'
  import { SITE_URL } from '$lib/seo/config'
  import Cite from '$lib/reading/Cite.svelte'
  import type { PageData } from './$types'
  let { answers }: { answers: PageData['answers'] } = $props()
  const fr = $derived($locale === 'fr')
  const labels = {
    tool: ['Outil', 'Tool'],
    method: ['Méthode', 'Method'],
    manga: ['Manga', 'Manga'],
    theory: ['Théories de fans', 'Fan theories'],
    simulation: ['Simulation', 'Simulation'],
  }
</script>

<section id="answers">
  <h2>{fr ? 'Questions et sources' : 'Questions and sources'}</h2>
  <p>
    <a href={$link('/cite/answers.json')} data-sveltekit-reload>JSON</a> ·
    <a href={$link('/cite/answers.md')} data-sveltekit-reload>Markdown</a>
  </p>
  {#each answers as item (item.id)}
    <details id={'answer-' + item.id} open={browser && $page.url.hash === '#answer-' + item.id}>
      <summary><small>{labels[item.kind][fr ? 0 : 1]}</small> {item.question}</summary>
      <p>{item.answer}</p>
      <div>
        {#each item.citations as url (url)}
          <a href={url}>{url.slice(SITE_URL.length)}</a>
        {/each}
      </div>
      <Cite reference={{ title: item.question, path: $link(item.path), chapters: item.chapters }} />
    </details>
  {/each}
</section>

<style>
  section {
    margin-block: 2rem;
    scroll-margin-top: 6rem;
  }
  summary {
    cursor: pointer;
    padding: 0.85rem 0;
    font-weight: 600;
  }
  small {
    display: inline-block;
    margin-inline-end: 0.6rem;
    color: var(--accent-gold-bright);
  }
  section > details {
    border-bottom: 1px solid var(--line-subtle);
    scroll-margin-top: 6rem;
  }
  details:target {
    border-color: var(--accent-gold-bright);
  }
  div {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem 1rem;
    margin-bottom: 0.75rem;
    font-size: 0.95rem;
    overflow-wrap: anywhere;
  }
</style>
