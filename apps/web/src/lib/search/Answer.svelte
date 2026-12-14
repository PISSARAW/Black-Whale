<script lang="ts">
  import { locale, link } from '$lib/i18n'
  import type { answer } from '$lib/server/answers'
  let { result }: { result: NonNullable<Awaited<ReturnType<typeof answer>>> } = $props()
  const fr = $derived($locale === 'fr')
</script>

<section aria-label={fr ? 'Réponse documentée' : 'Sourced answer'}>
  <header>{fr ? 'Assistant de lecture' : 'Reading assistant'} · Ch. {result.chapter}</header>
  {#if result.blocked}
    <p>
      {fr
        ? 'Ce chapitre dépasse votre limite de lecture ou la couverture actuelle.'
        : 'This chapter is beyond your reading limit or our coverage.'}
    </p>
  {:else if !result.total}
    <p>
      {fr
        ? 'Je ne trouve pas de source assez précise pour répondre à cette question dans les chapitres accessibles.'
        : 'I could not find a sufficiently precise source in the available chapters.'}
    </p>
  {:else}
    {#if result.kind === 'world' && result.citations.some((c) => c.text.startsWith('#'))}
      <p>
        {fr
          ? 'Les conclusions valent pour chaque scène citée. Le numéro # indique son ordre dans le chapitre.'
          : 'Conclusions apply to each cited scene. # indicates its order within the chapter.'}
      </p>
    {/if}
    {#if result.kind === 'allies'}<p>
        {fr
          ? 'Relations documentées, y compris les rivalités.'
          : 'Documented ties, including rivalries.'}
      </p>{/if}
    {#each result.citations as citation, i (i)}
      <p>
        {citation.text} <a href={$link(citation.href)}>[Ch. {citation.chapter} ↗]</a>
        {#each citation.sources ?? [] as source, index (source)}
          <a href={$link(source)}>[{fr ? 'Observation' : 'Sighting'} {index + 1} ↗]</a>
        {/each}
      </p>
    {/each}
    {#if result.total > result.citations.length}<small
        >{result.citations.length} / {result.total}
        {fr ? 'références affichées' : 'references shown'}</small
      >{/if}
  {/if}
  <footer>
    <a href={$link('/archive-coverage')}
      >{fr ? 'Consulter la couverture des sources' : 'Review source coverage'}</a
    >
  </footer>
</section>

<style>
  section {
    margin: 1rem 0;
    padding: 1.35rem;
    background: var(--surface-panel);
    border-left: 3px solid #e6bf77;
  }
  header {
    color: var(--accent-gold-bright);
    font-size: 0.88rem;
  }
  p {
    line-height: 1.6;
    margin: 1rem 0;
    color: var(--text-primary);
  }
  a {
    color: #a7dce3;
    text-underline-offset: 0.2em;
  }
  footer {
    margin-top: 1rem;
    font-size: 0.85rem;
  }
</style>
