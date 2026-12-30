<script lang="ts">
  import { earthTheoryPath } from '$lib/earthTheory'
  import Favorite from './Favorite.svelte'
  import Filters from './Filters.svelte'
  import Icon from './workspace/Icon.svelte'
  import ScoreHistory from './ScoreHistory.svelte'
  import { SvelteURLSearchParams } from 'svelte/reactivity'
  import type { Snippet } from 'svelte'
  import { theoryChapter, theoryEdition, locale, link } from '$lib/i18n'
  import { passengerPhoto, isApproximatePortrait } from '$lib/photos'
  import type { PageData } from './$types'
  type Entry = PageData['entries'][number]
  let {
    data,
    details,
    rating,
  }: {
    data: PageData
    details: Snippet<[Extract<Entry, { previous: unknown }>]>
    rating: Snippet<[Entry['assessment']]>
  } = $props()
  const fr = $derived($locale === 'fr')
  let filtersOpen = $state(false)
  const filterCount = $derived(Object.keys(data.filters).length)
  const modes = { grid: ['Grille', 'Grid'], list: ['Liste', 'List'], detail: ['Détail', 'Detail'] }
  function route(page: number, view = data.view) {
    const params = new SvelteURLSearchParams(data.params)
    params.set('page', String(page))
    params.set('view', view)
    return $link('/theories?' + params + '#results')
  }
  function portrait(entry: Entry) {
    const actor = entry.current.hypotheses
      .flatMap((h) => h.actors)
      .find((id) => passengerPhoto(id) && !isApproximatePortrait(id))
    return actor && passengerPhoto(actor)
  }
</script>

<div id="results" tabindex="-1">
  <header>
    <strong role="status">
      {fr ? 'Résultats' : 'Results'} · {data.total + Number(data.earthStudy)}
    </strong>
    {#if !$theoryEdition && data.max >= 359}
      <button
        class="filter-toggle"
        aria-expanded={filtersOpen}
        onclick={() => (filtersOpen = !filtersOpen)}
      >
        <Icon name="sort" size={16} />
        {fr ? 'Filtres et tri' : 'Filters and sorting'}{filterCount ? ' · ' + filterCount : ''}
      </button>
    {/if}
    <nav aria-label={fr ? 'Affichage' : 'View'}>
      {#each Object.entries(modes) as [key, label] (key)}
        <a href={route(data.page, key)} aria-current={key === data.view ? 'true' : undefined}>
          {label[fr ? 0 : 1]}
        </a>
      {/each}
    </nav>
  </header>
  {#if filtersOpen}
    <div class="filter-drawer">
      <Filters {data} />
    </div>
  {/if}
  <div class={data.view}>
    {#if data.earthStudy && data.page === 1}
      <article id="hunter-earth">
        <small>Hunter Earth · Bruney · {$theoryChapter(359)}</small>
        <h2>
          <a
            data-sveltekit-reload
            href={$link(earthTheoryPath + (data.historical ? '?chapter=' + data.chapter : ''))}
          >
            {fr ? 'Le monde au milieu du lac' : 'The world in the middle of the lake'}
          </a>
        </h2>
        <p>
          {fr
            ? 'Comment les cartes de Greed Island et la traversée du Black Whale nous aident à reconstruire le monde de Hunter × Hunter. Comparez les trois échelles du lac Mobius.'
            : 'How Greed Island maps and the Black Whale voyage inform our reconstruction of the Hunter × Hunter world. Compare three scales for Lake Mobius.'}
        </p>
      </article>
    {/if}
    {#each data.entries as entry (entry.id)}
      {@const row = entry.current}
      {@const source = row.sources[0]}
      {@const suffix = data.historical ? '?chapter=' + data.chapter : ''}
      {@const path = $link(entry.path + suffix)}
      {@const profile = $link('/theories/creators/' + entry.creator + suffix)}
      {@const photo = portrait(entry)}
      {@const delta = entry.history[0].delta}
      <article id={entry.id}>
        {#if data.view === 'detail' && 'previous' in entry}
          {@render details(entry)}
        {:else}
          <div class="intro">
            {#if photo}<img src={photo} loading="lazy" alt="" width="58" height="68" />{/if}
            <div>
              <small>{row.topic?.[$locale] ?? entry.id} · {$theoryChapter(row.chapter)}</small>
              <h2><a href={path}>{row.title[$locale]}</a></h2>
            </div>
          </div>
          <p>{row.summary[$locale]}</p>
          <div class="meta">
            <a href={profile}><bdi>{source.author}</bdi></a> · {source.platform} ·
            <time datetime={source.published}>{source.published}</time>
          </div>
          <div class="score">
            {@render rating(entry.assessment)}
            {#if delta}<strong>{delta > 0 ? '↑ +' : '↓ '}{delta}</strong>{/if}
          </div>
          {#if data.view === 'list' && 'previous' in entry}<ScoreHistory
              compact
              history={entry.history}
              chapter={data.chapter}
              assessment={entry.assessment}
            />{/if}
        {/if}
        <footer>
          <Favorite id={entry.id} title={row.title[$locale]} />
          <a href={path}>{fr ? 'Voir la fiche' : 'View theory'} →</a>
          <a href={$link('/theories/arena?chapter=' + data.chapter + '&a=' + entry.id)}>
            {fr ? 'Comparer' : 'Compare'}
          </a>
          {#snippet more()}
            <a href={$link(entry.path + '?chapter=' + data.chapter + '&whatif=1#whatif')}>
              {fr ? 'Et si…' : 'What if…'}
            </a>
            <a href={profile + '#' + entry.id}>
              {fr ? 'Voter et suivre' : 'Vote and follow'}
            </a>
            {#if entry.discussionCount}<a href={path + '#discussion-x'}>
                X ({entry.discussionCount})
              </a>{/if}
          {/snippet}
          {#if $theoryEdition}
            {@render more()}
          {:else}
            <details><summary>{fr ? 'Plus' : 'More'}</summary>{@render more()}</details>
          {/if}
        </footer>
      </article>
    {/each}
    {#if !data.entries.length && !data.earthStudy}
      <p role="status">{fr ? 'Aucun résultat à ce chapitre.' : 'No results at this chapter.'}</p>
    {/if}
  </div>
  {#if data.pages > 1}
    <nav class="pages" aria-label="Pagination">
      {#if data.page > 1}<a rel="prev" href={route(data.page - 1)}>
          ← {fr ? 'Précédent' : 'Previous'}
        </a>{/if}
      <b>{data.page} / {data.pages}</b>
      {#if data.page < data.pages}<a rel="next" href={route(data.page + 1)}>
          {fr ? 'Suivant' : 'Next'} →
        </a>{/if}
    </nav>
  {/if}
</div>

<style>
  #results:focus-visible,
  a:focus-visible {
    outline: 3px solid var(--accent-gold-bright);
    outline-offset: 3px;
  }
  footer a,
  nav a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
  }
  .grid article {
    content-visibility: auto;
    contain-intrinsic-size: auto 26rem;
  }

  #results,
  article {
    scroll-margin-top: 6rem;
  }
  header,
  nav,
  footer,
  .intro,
  .score {
    display: flex;
    align-items: center;
    gap: 0.7rem;
    flex-wrap: wrap;
  }
  header {
    justify-content: space-between;
    margin: 1.4rem 0 1rem;
  }
  nav {
    gap: 0.25rem;
  }
  a {
    color: var(--accent-gold-bright);
    text-decoration: none;
  }
  a:hover {
    text-decoration: underline;
  }
  nav a {
    padding: 0.5rem 0.75rem;
    border-radius: 0.4rem;
    font-size: 0.9rem;
  }
  nav a[aria-current] {
    background: var(--accent-gold-bright);
    color: #171512;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
    gap: 1rem;
  }
  article {
    min-width: 0;
    padding: 1.35rem 0;
    border-top: 1px solid var(--line-subtle);
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
  }
  .grid article {
    border: 1px solid var(--line-subtle);
    border-radius: 0.85rem;
    padding: 1.15rem;
    background: linear-gradient(145deg, #ffffff08, transparent);
    max-width: 36rem;
  }
  .grid article:hover {
    border-color: var(--accent-gold-bright);
  }
  .detail {
    max-width: 52rem;
    margin: auto;
  }
  .intro {
    flex-wrap: nowrap;
  }
  img {
    object-fit: cover;
    border-radius: 0.45rem;
  }
  small {
    font: 600 0.72rem/1.35 monospace;
    text-transform: uppercase;
    letter-spacing: 0.065em;
    color: var(--accent-gold-bright);
  }
  h2 {
    font: 1.45rem/1.18 var(--font-display);
    margin: 0.35rem 0 0;
  }
  h2 a {
    color: inherit;
  }
  p,
  .meta {
    color: var(--text-secondary);
    margin: 0;
  }
  .meta {
    margin-top: auto;
    font-size: 0.83rem;
  }
  .score,
  footer {
    font-size: 0.87rem;
  }
  footer {
    border-top: 1px solid var(--line-subtle);
    padding-top: 0.7rem;
  }
  .pages {
    justify-content: center;
    gap: 0.6rem;
    margin: 2rem 0;
  }
</style>
