<script lang="ts">
  import { chapterAbbreviation, locale, link } from '$lib/i18n'
  import type { PageData } from './$types'
  type Match = NonNullable<PageData['match']>
  let { match, chapter, labels }: { match: Match; chapter: number; labels: string[][] } = $props()
  const fr = $derived($locale === 'fr')
  const [a, b] = $derived(match.sides)
  const lang = $derived(fr ? 0 : 1)
  let rank = $state(-1)
  let page = $state(0)
  const size = 5
  const branches = $derived(
    match.links.filter(
      (n) => rank === -1 || (rank === 7 ? n.rank < 4 || n.checks || n.prompt : n.rank === rank),
    ),
  )
  const pages = $derived(Math.ceil(branches.length / size))
  const nodes = $derived(branches.slice(page * size, (page + 1) * size))
  const kinds = $derived([...new Set(match.links.filter((n) => n.rank !== 6).map((n) => n.rank))])
  const evidence = $derived(match.scenes.filter((s) => s.a.length))
  function path(left: string, right: string) {
    return $link('/theories/arena?chapter=' + chapter + '&a=' + left + '&b=' + right)
  }
  function choose(value: number) {
    rank = value
    page = 0
  }
  function direction(node: Match['links'][number]) {
    if (node.rank >= 4 && node.checks)
      return (fr ? 'Liens entre hypothèses' : 'Claim links') + ' · ' + node.checks
    if (node.prompt) return fr ? 'Question de comparaison' : 'Comparison question'
    if (node.rank !== 1) return labels[node.rank][lang]
    if (node.requiredBy === 'a') return fr ? 'Condition requise par A' : 'Required by A'
    return fr ? 'Dépend de A' : 'Requires A'
  }
</script>

<nav aria-label={fr ? 'Graphe des théories' : 'Theory graph'}>
  <div class="filters">
    <button type="button" aria-pressed={rank === -1} onclick={() => choose(-1)}
      >{fr ? 'Tous les liens' : 'All links'} · {match.links.length}</button
    >
    {#if match.links.some((n) => n.rank < 4 || n.checks || n.prompt)}
      <button type="button" aria-pressed={rank === 7} onclick={() => choose(7)}
        >{fr ? 'Comparaisons ciblées' : 'Focused comparisons'}</button
      >
    {/if}
    {#each kinds as k (k)}
      <button type="button" aria-pressed={rank === k} onclick={() => choose(k)}
        >{labels[k][lang]} · {match.links.filter((n) => n.rank === k).length}</button
      >
    {/each}
  </div>
  <div class="tree">
    <div class="root">
      <small>{fr ? 'Théorie centrale' : 'Central theory'} · A</small>
      <a href={$link(a.path + '?chapter=' + chapter)}>{a.current.title[$locale]}</a>
      {#if evidence.length}
        <details>
          <summary>{fr ? 'Scènes citées' : 'Cited scenes'} · {evidence.length}</summary>
          {#each evidence as scene (scene)}
            <a href={$link(scene.href + '?chapter=' + chapter)}
              >{$chapterAbbreviation} {scene.chapter} · {scene.a[0].reason[$locale]}</a
            >
          {/each}
        </details>
      {/if}
    </div>
    <div class="branches">
      {#each nodes as node (node.id)}
        <div class="node" class:current={node.id === b.id} data-rank={node.rank}>
          <small>{direction(node)}</small>
          <strong>{node.title[$locale]}</strong>
          <div class="actions">
            <a href={path(a.id, node.id)} aria-current={node.id === b.id ? 'page' : undefined}
              >{fr ? 'Comparer' : 'Compare'} →</a
            >
            <a href={path(node.id, a.id) + '#graph'}>{fr ? 'Recentrer' : 'Recenter'} ◎</a>
          </div>
        </div>
      {:else}
        <p>{fr ? 'Aucun lien documenté à ce chapitre.' : 'No links documented at this chapter.'}</p>
      {/each}
    </div>
  </div>
  {#if pages > 1}
    <div class="filters">
      <button type="button" disabled={!page} onclick={() => page--}
        >← {fr ? 'Précédent' : 'Previous'}</button
      >
      <span aria-live="polite">{page + 1} / {pages}</span>
      <button type="button" disabled={page + 1 >= pages} onclick={() => page++}
        >{fr ? 'Suivant' : 'Next'} →</button
      >
    </div>
  {/if}
</nav>

<style>
  .filters,
  .actions {
    display: flex;
    align-items: center;
    gap: 0.55rem 1rem;
    flex-wrap: wrap;
    margin: 0.8rem 0;
  }
  .filters button {
    width: auto;
    height: auto;
    padding: 0.6rem 0.8rem;
    font-size: 0.86rem;
  }
  .filters button[aria-pressed='false'],
  .filters button:not([aria-pressed]) {
    background: transparent;
    color: inherit;
  }
  .filters button:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .tree {
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
    gap: 4rem;
    align-items: center;
    margin: 1.75rem 0;
  }
  .root,
  .node {
    position: relative;
    padding: 1rem 1.15rem;
    border: 1px solid var(--line);
    border-radius: 0.7rem;
    background: var(--surface-void);
  }
  .root {
    border-color: var(--gold);
    background: linear-gradient(125deg, #d9ab491c, transparent);
  }
  .root > a {
    display: block;
    color: inherit;
    font: 1.45rem/1.26 var(--font-display);
    margin: 0.65rem 0;
    text-decoration: none;
  }
  details a {
    display: block;
    margin: 0.75rem 0;
    font-size: 0.87rem;
  }
  summary {
    cursor: pointer;
  }
  .branches {
    display: grid;
    gap: 1rem;
    position: relative;
  }
  .node {
    --edge: #83cdd4;
    border-left: 3px solid var(--edge);
  }
  .node[data-rank='0'] {
    --edge: #ff998b;
  }
  .node[data-rank='1'] {
    --edge: #edc677;
  }
  .node[data-rank='2'],
  .node[data-rank='3'] {
    --edge: #99d69f;
  }
  .node small {
    color: var(--edge);
  }
  .current {
    background: #e8c98c0d;
    outline: 1px solid var(--gold);
  }
  .actions {
    font-size: 0.875rem;
    margin: 0.5rem 0 0;
  }
  .root::after,
  .node::before,
  .branches:has(.node)::before {
    content: '';
    position: absolute;
    top: 50%;
    width: 2.1rem;
    border-top: 1px solid var(--text-muted);
  }
  .root::after {
    left: 100%;
  }
  .node::before {
    right: 100%;
    border-color: var(--edge);
  }
  .branches:has(.node)::before {
    top: 0;
    bottom: 0;
    left: -2rem;
    width: 0;
    border-left: 1px solid var(--text-muted);
  }
  @media (max-width: 680px) {
    .tree {
      grid-template-columns: 1fr;
      gap: 1rem;
    }
    .branches {
      margin-left: 2.8rem;
    }
    .root::after {
      top: 100%;
      left: 0.75rem;
      height: 1rem;
      border-left: 1px solid var(--text-muted);
      width: 0;
    }
  }
</style>
