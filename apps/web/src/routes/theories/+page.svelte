<script lang="ts">
  import { locale, link } from '$lib/i18n'
  import type { PageData } from './$types'
  type Revision = PageData['entries'][number]['current']

  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
  const title = $derived(fr ? 'Théories de fans' : 'Fan theories')
  const date = $derived(new Intl.DateTimeFormat($locale, { dateStyle: 'long', timeZone: 'UTC' }))

  function context(actors: string[]) {
    const params = new URLSearchParams({ chapter: String(data.chapter) })
    for (const actor of actors) params.append('actor', actor)
    return '/theories/context?' + params
  }
</script>

<svelte:head><title>{title} · Explore Black Whale</title></svelte:head>

{#snippet revision(row: Revision, version: number)}
  <header>
    <span>V{version} · {fr ? 'Dès le chapitre' : 'From chapter'} {row.chapter}</span>
    <h2>{row.title[$locale]}</h2>
    {#each row.sources as source}
      <a href={source.url} rel="noreferrer">{source.author} · {source.platform} ↗</a>
      <time datetime={source.published}>{date.format(new Date(source.published))}</time>
    {/each}
  </header>
  <p>{row.summary[$locale]}</p>
  <h3>{fr ? 'Hypothèses à vérifier' : 'Claims to test'}</h3>
  <ol>
    {#each row.hypotheses as hypothesis}
      <li>
        <strong>{hypothesis.claim[$locale]}</strong>
        <p>{hypothesis.test[$locale]}</p>
        <a href={$link(context(hypothesis.actors))} data-sveltekit-reload>
          {fr ? 'Consulter les données' : 'View evidence'} · Ch. {data.chapter} (JSON)
        </a>
      </li>
    {/each}
  </ol>
{/snippet}

<section>
  <span>Black Whale 01</span>
  <h1>{title}</h1>
  <p>
    {fr
      ? 'Les fiches résument des propositions de fans. La rédaction propose les critères de vérification. Les sources externes peuvent contenir des spoilers.'
      : 'These entries summarize fan proposals. The editorial team adds the tests. External sources may contain spoilers.'}
  </p>
  {#if data.max >= 359}
    <form method="get" action={$link('/theories')}>
      <label
        >{fr ? 'Théorie, auteur ou personnage' : 'Theory, author or character'}
        <input
          type="search"
          name="q"
          maxlength="100"
          value={data.query}
          placeholder={fr ? 'Rechercher…' : 'Search…'}
        />
      </label>
      <label
        >{fr ? 'Chapitre' : 'Chapter'}
        <input
          type="number"
          name="chapter"
          min="359"
          max={data.max}
          value={data.chapter}
          required
        />
      </label>
      <button>{fr ? 'Filtrer' : 'Filter'}</button>
    </form>
  {/if}
  {#each data.entries as entry (entry.id)}
    <article id={entry.id}>
      {@render revision(entry.current, entry.previous.length + 1)}
      {#if entry.previous.length}
        <details>
          <summary
            >{fr ? 'Versions précédentes' : 'Earlier versions'} ({entry.previous.length})</summary
          >
          {#each entry.previous as prior, i}
            {@render revision(prior, entry.previous.length - i)}
          {/each}
        </details>
      {/if}
    </article>
  {:else}
    <p role="status">
      {fr
        ? 'Aucune fiche pour cette recherche à ce chapitre.'
        : 'No entries match this search at this chapter.'}
    </p>
  {/each}
</section>

<style>
  section {
    max-width: 52rem;
    margin: auto;
    padding: 3rem 1.25rem 6rem;
    color: var(--text-primary);
    line-height: 1.6;
    overflow-wrap: anywhere;
  }
  span,
  h3 {
    font: 600 0.78rem/1.5 monospace;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    color: var(--accent-gold-bright);
  }
  h1,
  h2 {
    font-family: var(--font-display);
    line-height: 1.15;
    margin: 0.55rem 0 1rem;
  }
  h1 {
    font-size: clamp(2.4rem, 7vw, 4.6rem);
  }
  h2 {
    font-size: clamp(1.5rem, 4vw, 2.1rem);
  }
  h3 {
    margin-top: 1.7rem;
  }
  p,
  time,
  label {
    color: var(--text-secondary);
  }
  time,
  a {
    font-size: 0.9rem;
    display: inline-block;
    margin-right: 1rem;
  }
  a {
    color: var(--accent-gold-bright);
    text-decoration: underline;
    text-underline-offset: 0.22em;
  }
  form {
    display: flex;
    flex-wrap: wrap;
    gap: 0.9rem;
    align-items: end;
    margin: 2rem 0;
  }
  label {
    display: grid;
    gap: 0.35rem;
    font-size: 0.86rem;
    min-width: 0;
  }
  label:first-child {
    flex: 1 1 17rem;
  }
  input,
  button {
    box-sizing: border-box;
    height: 2.9rem;
    border-radius: 0.4rem;
    font: inherit;
    padding: 0 0.9rem;
  }
  input {
    min-width: 0;
    width: 100%;
    background: var(--surface-void);
    color: var(--text-primary);
    border: 1px solid var(--text-muted);
  }
  button {
    background: var(--accent-gold-bright);
    color: #171512;
    font-weight: 700;
    border: 0;
  }
  summary,
  button {
    cursor: pointer;
  }
  article {
    padding: 2rem 0;
    border-top: 1px solid var(--line-subtle);
    scroll-margin-top: 6rem;
  }
  ol {
    padding-left: 1.5rem;
  }
  li {
    margin: 1rem 0;
    padding-left: 0.4rem;
  }
  li p {
    margin: 0.25rem 0;
  }
  details header {
    margin-top: 1.6rem;
  }
</style>
