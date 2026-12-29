<script lang="ts">
  import { locale, link } from '$lib/i18n'
  import { onMount } from 'svelte'
  import type { Archive } from '../model'
  import {
    readPlan,
    writePlan,
    journey,
    resultRows,
    candidatesFor,
    type QueryPlan,
  } from './queries'
  import { revisions } from './review'
  import Conditions from './Conditions.svelte'
  import Icon from '../Icon.svelte'
  import Badge from './Badge.svelte'
  import { labels } from './labels'
  import {
    indexGraph,
    interpret,
    findNodes,
    matches,
    type Graph,
    type Filter,
    type Category,
    type RecordNode,
    type Hop,
  } from './graph'
  import './investigation.css'

  let {
    data,
    params,
    fallback,
    change,
    pin,
    back,
  }: {
    data: Archive
    params: URLSearchParams
    fallback: string
    change: (values: Record<string, string | undefined>) => void
    pin: (nodes: RecordNode[]) => void
    back: (group: string, person?: string) => void
  } = $props()
  const fr = $derived($locale === 'fr')
  const w = $derived(labels[$locale])
  const types: Category[] = [
    'person',
    'group',
    'ability',
    'place',
    'scene',
    'fact',
    'question',
    'object',
  ]
  const filters: Filter[] = [
    'all',
    ...types,
    'official',
    'hidden',
    'uncertain',
    'leader',
    'unaware',
    'review',
    'ally',
    'enemy',
    'guard',
    'betrayal',
  ]
  let graph = $state.raw<Graph>()
  let failed = $state(false)
  let query = $state(''),
    target = $state(''),
    linking = $state(false)
  let kind = $state<Category>()
  let strict = $state(false)
  let drawer = $state(false)
  let rail = $state<HTMLElement>()
  let results = $state<HTMLElement>()
  const focus = $derived(graph?.nodes.get(params.get('focus') ?? fallback))
  const end = $derived(graph?.nodes.get(params.get('to') ?? ''))
  const filter = $derived(filters.find((f) => f === params.get('scope')) ?? 'all')
  const plan = $derived(readPlan(params, filter))
  const matchesQuery = $derived.by(() => {
    if (!graph) return []
    const hits = findNodes(graph, query, kind)
    if (hits.length || kind || !answer?.focus) return hits
    const ids = new Set([answer.focus, answer.end])
    return graph.index.flatMap(({ node }) => (ids.has(node.id) ? [node] : []))
  })
  const answer = $derived(graph && query.trim() ? interpret(graph, query) : undefined)
  const related = $derived(graph && focus ? candidatesFor(graph, focus.id, plan) : [])
  const counts = $derived(revisions(related).flat().length)
  const shared = $derived(plan.shared && !!end)
  const direct = $derived(!!end && !shared && filter !== 'all')
  const path = $derived(graph && focus && end && !shared ? journey(graph, plan, strict) : undefined)
  const rows: Hop[] = $derived.by(() => {
    if (!graph || plan.negative || (!end && plan.end)) return []
    if (end && !shared) return path ?? []
    return resultRows(graph, { ...plan, focus: focus?.id })
  })
  const candidates = $derived(
    graph && linking
      ? findNodes(graph, target)
          .filter((n) => n !== focus)
          .slice(0, 8)
      : [],
  )
  const idFor = $derived(focus?.kind === 'group' ? focus.id.slice(2) : focus?.group)
  function show(id: string, to?: string, scope: Filter = 'all') {
    submit({ focus: id, end: to, filter: scope })
  }
  function submit(q: QueryPlan) {
    const chapter = q.until && q.until < data.chapter ? String(q.until) : undefined
    change({ ...writePlan(q), ...(chapter ? { chapter } : {}) })
    linking = false
    drawer = false
    target = ''
    if (results) results.scrollTop = 0
  }
  function ask() {
    if (!answer?.focus) return
    submit(answer)
    rail?.querySelector('input')?.blur()
  }
  function source(row: Hop) {
    const ch = row.edge.chapter
    return row.edge.href ?? (ch && ch >= 359 ? '/chapters/' + ch : undefined)
  }
  function linkedRecord({ node, edge }: Hop): RecordNode {
    return { ...node, chapter: edge.chapter, via: w[edge.status] + ' · ' + edge.label }
  }
  function pinTrail() {
    if (!focus) return
    if (shared && end && rows.length) {
      pin([focus, linkedRecord(rows[0]), end])
      return
    }
    pin([focus, ...(direct ? rows.slice(0, 1) : (path ?? [])).map(linkedRecord)])
  }
  async function load(signal?: AbortSignal) {
    failed = false
    try {
      const response = await fetch($link('/relationships/atlas?chapter=' + data.chapter), {
        signal,
      })
      if (!response.ok) throw Error()
      graph = indexGraph(await response.json())
    } catch {
      if (!signal?.aborted) failed = true
    }
  }
  onMount(() => {
    const abort = new AbortController()
    void load(abort.signal)
    return () => abort.abort()
  })
</script>

<div class="investigation">
  {#if failed}
    <button class="load-index" onclick={() => load()}
      >{fr ? 'Réessayer de charger les archives' : 'Retry loading the archive'}</button
    >
  {:else if graph && !focus}
    <div class="load-index">
      <button onclick={() => show(fallback)}
        >{fr
          ? 'Fiche indisponible à ce chapitre. Revenir au répertoire'
          : 'Unavailable at this chapter. Return to directory'}</button
      >
    </div>
  {:else if !graph || !focus}
    <div class="load-index" role="status">
      {fr ? 'Ouverture des archives…' : 'Opening archive…'}
    </div>
  {:else}
    {#if drawer}<button
        class="veil"
        aria-label={fr ? 'Fermer' : 'Close'}
        onclick={() => (drawer = false)}
      ></button>{/if}
    <aside class:drawer bind:this={rail}>
      <form
        onsubmit={(e) => {
          e.preventDefault()
          ask()
        }}
      >
        <label
          ><Icon name="search" /><input
            type="search"
            maxlength="160"
            placeholder={fr ? 'Nom, lieu ou question' : 'Name, place or question'}
            bind:value={query}
            oninput={() => {
              if (rail) rail.scrollTop = 0
              kind = undefined
            }}
            aria-label={fr ? 'Interroger les archives' : 'Search the archive'}
          />
          <button class="tool" disabled={!answer?.focus} aria-label={fr ? 'Rechercher' : 'Search'}
            ><Icon name="right" /></button
          ></label
        >
        {#if !query && !kind && data.chapter >= 380}
          <details class="examples">
            <summary>{fr ? 'Exemples de recherches' : 'Example searches'}</summary>
            {#each fr ? ['Qui dirige la Brigade fantôme ?', 'Quelles scènes réunissent Kurapika et Bill ?', 'Où est Kurapika depuis le chapitre 380 ?'] : ['Who leads the Phantom Troupe?', 'Which scenes do Kurapika and Bill have in common?', 'Where is Kurapika since chapter 380?'] as example (example)}
              <button
                type="button"
                onclick={() => {
                  query = example
                  ask()
                }}>{example}</button
              >
            {/each}
          </details>
        {/if}
        <select aria-label={fr ? 'Catégorie' : 'Category'} bind:value={kind}>
          <option value={undefined}>{fr ? 'Toutes les catégories' : 'All categories'}</option>
          {#each types as type (type)}<option value={type}>{w[type]}</option>{/each}
        </select>
      </form>
      {#if answer?.focus && (answer.end || answer.filter !== 'all')}
        <button class="interpretation" onclick={ask}
          ><Icon name={answer.end ? 'route' : 'search'} />{graph.nodes.get(answer.focus)?.name}
          {answer.end
            ? ' → ' + graph.nodes.get(answer.end)?.name
            : ' · ' + w[answer.filter]}</button
        >
      {/if}
      <div class="match-count">{matchesQuery.length} {fr ? 'résultats' : 'results'}</div>
      {#each matchesQuery as n (n.id)}
        <button
          class="hit"
          aria-current={n.id === focus.id ? 'true' : undefined}
          onclick={() => show(n.id)}
          ><Badge node={n} {data} size={32} /><span
            ><b>{n.name}</b><small>{w[n.kind]}{n.chapter ? ' · Ch. ' + n.chapter : ''}</small></span
          ></button
        >
      {:else}{#if !answer?.focus}<p class="zero">
            {fr
              ? 'Aucun résultat dans les chapitres consultables.'
              : 'No results in the available chapters.'}
          </p>{/if}{/each}
    </aside>
    <section class="records" bind:this={results}>
      <header>
        <button
          class="tool find"
          aria-label={fr ? 'Rechercher' : 'Search'}
          onclick={() => (drawer = true)}><Icon name="search" /></button
        >
        <button
          class="trace"
          class:tracing={end || linking}
          onclick={() => {
            if (end) show(focus!.id)
            else linking = !linking
          }}
          ><Icon name={end ? 'close' : 'route'} />{end
            ? fr
              ? 'Quitter le trajet'
              : 'End path'
            : fr
              ? 'Trouver un lien'
              : 'Find a path'}</button
        >
        <button class="trace add" disabled={!!end && !rows.length} onclick={pinTrail}
          ><Icon name="board" />{fr ? 'Au tableau' : 'To board'}</button
        >
      </header>
      {#if linking}
        <div class="targets">
          <input
            type="search"
            placeholder={fr ? 'Relier à…' : 'Connect to…'}
            aria-label={fr ? 'Destination' : 'Destination'}
            maxlength="120"
            bind:value={target}
            onkeydown={(e) => {
              if (e.key === 'Enter' && candidates.length) show(focus!.id, candidates[0].id)
              if (e.key === 'Escape') linking = false
            }}
          />
          {#each candidates as n (n.id)}<button class="hit" onclick={() => show(focus!.id, n.id)}
              ><Badge node={n} {data} size={26} /><b>{n.name}</b><small>{w[n.kind]}</small></button
            >{/each}
        </div>
      {/if}
      <div class="ledger">
        <div class="subject">
          <Badge node={focus} {data} size={66} />
          <div>
            <small>{w[focus.kind]}{focus.chapter ? ' · Ch. ' + focus.chapter : ''}</small>
            <h2>{focus.name}</h2>
            <div class="sources">
              {#if idFor}<button
                  onclick={() =>
                    back(idFor!, focus?.kind === 'person' ? focus.id.slice(2) : undefined)}
                  >{fr ? 'Ouvrir la faction' : 'Open faction'}</button
                >{/if}
              {#if focus.href}<a href={$link(focus.href)}
                  >{focus.kind === 'place'
                    ? fr
                      ? 'Plan du navire'
                      : 'Ship map'
                    : fr
                      ? 'Consulter la source'
                      : 'Open source'} ↗</a
                >{/if}
              {#if focus.kind === 'person'}<a
                  href={$link('/knowledge?chapter=' + data.chapter + '&actor=' + focus.id.slice(2))}
                  >{fr ? 'Qui sait quoi ?' : 'Who knows what?'}</a
                >{/if}
              {#if focus.chapter && focus.chapter >= 359}<a
                  href={$link('/timeline#chapter-' + focus.chapter)}
                  >{fr ? 'Chronologie' : 'Timeline'} ↗</a
                >{/if}
            </div>
          </div>
        </div>
        {#if focus.answer}<p class="archive-answer">{focus.answer}</p>{/if}
        <Conditions {graph} {plan} chapter={data.chapter} clear={() => show(focus!.id)} />
        {#if end}
          <div class="path-summary">
            <span
              >{direct ? w[filter] + ' ·' : shared ? (fr ? 'Avec' : 'With') : fr ? 'Vers' : 'To'}
              <strong>{end.name}</strong>
              · {rows.length}
              {shared ? (fr ? 'points communs' : 'in common') : fr ? 'liens' : 'links'}</span
            >{#if !shared}<label><input type="checkbox" bind:checked={strict} />{w.confirmed}</label
              >{/if}
          </div>
          <p class="caveat">
            {fr
              ? 'Un passage par une scène ou un lieu indique un point commun. Une alliance exige une source explicite.'
              : 'A shared scene or place indicates a common reference. Alliances require explicit evidence.'}
          </p>
        {:else}
          <div class="tabs">
            {#each filters as f (f)}
              {@const count = f === 'review' ? counts : related.filter((r) => matches(r, f)).length}
              {#if count || f === filter || f === 'all'}<button
                  aria-pressed={filter === f}
                  onclick={() => show(focus!.id, undefined, f)}
                  >{w[f]} <small>{count}</small></button
                >{/if}
            {/each}
          </div>
        {/if}
        <div class="connections" class:chain={!!end && !shared && !direct}>
          {#each rows as row, i (i + '/' + row.node.id)}
            {@const href = source(row)}
            <article>
              <button class="go" onclick={() => show(row.node.id)}>
                <Badge node={row.node} {data} size={42} />
                <span
                  ><small>{end ? i + 1 + ' · ' : ''}{w[row.node.kind]}</small><b>{row.node.name}</b
                  ></span
                ><Icon name="right" size={16} />
              </button>
              <div class="evidence">
                <p>{row.edge.label}</p>
                {#if row.also && end}
                  <small>{focus.name} · {end.name}</small>
                  {#if row.also.chapter && row.also.chapter !== row.edge.chapter}
                    <a href={$link(row.also.href ?? '/chapters/' + row.also.chapter)}
                      >Ch. {row.also.chapter} ↗</a
                    >
                  {/if}
                {/if}
                <small class={row.edge.status}>{w[row.edge.status]}</small>
                {#if href}<a href={$link(href)}>Ch. {row.edge.chapter} ↗</a
                  >{:else if row.edge.chapter}<small>Ch. {row.edge.chapter}</small>{/if}
                {#if shared && end}<button onclick={() => pin([focus!, linkedRecord(row), end!])}
                    >{fr ? 'Épingler le point commun' : 'Pin shared evidence'}</button
                  >{/if}
                {#if !end}<button onclick={() => pin([focus!, linkedRecord(row)])}
                    >{fr ? 'Épingler ce lien' : 'Pin link'}</button
                  >{/if}
              </div>
            </article>
          {:else}
            <p class="zero">
              {end && !direct
                ? fr
                  ? 'Aucun chemin avec ces critères.'
                  : 'No path with these filters.'
                : fr
                  ? 'Aucun lien documenté pour ces critères.'
                  : 'No documented link at this chapter.'}
            </p>
            {#if filter === 'fact'}<p class="caveat">
                {fr
                  ? 'L’absence de témoignage ne prouve pas que le personnage ignore un fait.'
                  : 'Missing testimony does not establish that a character is unaware.'}
              </p>{/if}
          {/each}
        </div>
      </div>
    </section>
  {/if}
</div>
