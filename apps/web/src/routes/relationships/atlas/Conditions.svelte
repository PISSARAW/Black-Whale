<script lang="ts">
  import type { Graph } from './graph'
  import type { QueryPlan } from './queries'
  import { labels } from './labels'
  import { locale } from '$lib/i18n'
  let {
    plan,
    graph,
    clear,
    chapter,
  }: { plan: QueryPlan; graph: Graph; clear: () => void; chapter: number } = $props()
  const fr = $derived($locale === 'fr')
  const w = $derived(labels[$locale])
  const via = $derived(graph.nodes.get(plan.via ?? ''))
  const omit = $derived(graph.nodes.get(plan.omit ?? ''))
</script>

{#if plan.from || via || omit || plan.shared || plan.negative}
  <div class="scope-note">
    {#if plan.from}<span>Ch. {plan.from} – {chapter}</span>{/if}
    {#if via}<span>Via {via.name}</span>{/if}
    {#if omit}<span>{fr ? 'Sans' : 'Excluding'} {omit.name}</span>{/if}
    {#if plan.shared}<span>{w[plan.filter]} · {fr ? 'En commun' : 'In common'}</span>{/if}
    {#if plan.negative}<span
        >{fr
          ? 'Aucune négation explicite ne permet de répondre à cette question.'
          : 'No explicit negative evidence supports this query.'}</span
      >{/if}
    <button onclick={clear}>{fr ? 'Effacer les critères' : 'Clear filters'}</button>
  </div>
{/if}
{#if plan.filter === 'unaware'}
  <p>
    {fr
      ? 'Seuls les passages qui précisent ce que le personnage ignorait à cet instant sont retenus.'
      : 'Only passages explicitly stating what was unknown at the time are included.'}
  </p>
{:else if plan.filter === 'review'}
  <p>
    {fr
      ? 'Les sources portant sur le même événement sont rapprochées par ordre de publication. Une précision ultérieure peut lever une contradiction apparente.'
      : 'Sources about the same event are paired in publication order. A later account may clarify an apparent contradiction.'}
  </p>
{/if}

<style>
  .scope-note {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 18px;
    font-size: 13px;
    border-bottom: 1px solid var(--rule);
    padding: 10px 0;
  }
  .scope-note button {
    color: var(--blue);
    font-weight: 550;
    margin-left: auto;
  }
  p {
    color: var(--dim);
    line-height: 1.55;
    font-size: 13px;
    margin: 12px 0;
  }
</style>
