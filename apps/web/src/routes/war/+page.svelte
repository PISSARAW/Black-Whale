<script lang="ts">
  import Movements from '$lib/war/movements/Movements.svelte'
  import Desk from '$lib/war/desk/Desk.svelte'
  import Seo from '$lib/components/Seo.svelte'
  import { warPages } from '$lib/war/pages'
  import { collectionSchema } from '$lib/seo/schema'
  import { SvelteURLSearchParams } from 'svelte/reactivity'
  import { link, locale } from '$lib/i18n'
  import { warTabs, warViews, type WarTab } from '$lib/war/tabs'
  import { readingCopy } from '$lib/reading/copy'
  import Journal from './journal/Journal.svelte'
  import type { PageData } from './$types'
  import './war.css'
  let { data }: { data: PageData } = $props()
  const panel = $derived(data.panel)
  const documentPage = $derived(warPages[panel.view])
  const heading = $derived(documentPage.title[$locale])
  const description = $derived(documentPage.description[$locale])
  const fr = $derived($locale === 'fr')
  const copy = $derived(readingCopy[$locale])
  const title = (tab: WarTab) => warTabs[tab][fr ? 1 : 0]
  const empty = $derived(
    fr ? 'Aucune entrée documentée pour cette sélection.' : 'No records for this selection.',
  )
  const range = $derived(!['council', 'cases'].includes(panel.view))
  function jump(view: WarTab, actor = '') {
    const params = new SvelteURLSearchParams({
      chapter: String(data.chapter),
      since: String(data.since),
    })
    if (actor) params.set('actor', actor)
    return $link(warPages[view].path + '?' + params)
  }
</script>

<Seo
  title={heading}
  {description}
  canonicalPath={documentPage.path}
  jsonLd={collectionSchema({
    name: heading,
    path: $link(documentPage.path),
    description,
    items:
      panel.view === 'council'
        ? panel.princes.map((prince) => ({
            name: prince.name,
            path: $link('/characters/' + prince.id),
          }))
        : undefined,
  })}
/>
{#snippet navigation()}
  <nav aria-label={fr ? 'Analyses' : 'Analysis'}>
    {#each warViews.filter((view) => panel.view !== 'recap' || view !== 'recap') as tab (tab)}
      <a href={jump(tab)} aria-current={tab === panel.view ? 'page' : undefined}>{title(tab)}</a>
    {/each}
    <a href={$link('/scenarios?chapter=' + data.chapter)}>{fr ? 'Scénarios' : 'Scenarios'}</a>
  </nav>
{/snippet}
{#if panel.view === 'positions'}
  {#key data}
    <Movements atlas={panel.positions} range={data} {fr}>{@render navigation()}</Movements>
  {/key}
{:else if panel.view === 'council'}
  {#key data.chapter}
    <panel.RoyalCouncil
      princes={panel.princes}
      chapter={data.chapter}
      max={data.max}
      since={data.since}
      {fr}
    />
  {/key}
{:else if panel.view === 'cases'}
  <Desk files={panel.files} chapter={data.chapter} max={data.max} />
{:else if panel.view === 'recap'}
  {#key data}
    <Journal {panel} {fr} range={data}>{@render navigation()}</Journal>
  {/key}
{:else}
  <div class="war-desk" data-hatsu-pass>
    <header>
      <small>Black Whale 01 / {fr ? 'Guerre de succession' : 'Succession War'}</small>
      <h1>{heading}</h1>
      {@render navigation()}
    </header>
    {#key data}
      <form action={$link(documentPage.path)} method="GET">
        {#if range}<label
            >{fr ? 'Du chapitre' : 'From chapter'}<input
              type="number"
              min={Math.min(340, data.max)}
              max={data.max}
              name="since"
              value={data.since}
            /></label
          >{/if}
        <label
          >{range ? (fr ? 'Au chapitre' : 'Through chapter') : copy.chapter}<input
            type="number"
            min={Math.min(340, data.max)}
            max={data.max}
            name="chapter"
            value={data.chapter}
          /></label
        >
        {#if panel.view === 'knowledge'}
          <label
            >{fr ? 'Recherche' : 'Search'}<input
              name="q"
              value={data.query}
              maxlength="120"
              placeholder={fr ? 'Nom ou fait' : 'Name or fact'}
            /></label
          >
        {/if}
        {#if panel.view === 'knowledge'}
          <label
            >{fr ? 'Point de vue' : 'Viewpoint'}<select name="actor" value={panel.knowledge.actor}
              ><option value="">{fr ? 'Lecteur' : 'Reader'}</option>
              {#each panel.knowledge.actors as actor (actor.id)}<option value={actor.id}
                  >{actor.name}</option
                >{/each}</select
            ></label
          >
        {:else if panel.view === 'network'}
          <label
            >{fr ? 'Centrer sur' : 'Focus on'}<select name="actor" value={panel.graph.focus}
              ><option value="">{fr ? 'Tous' : 'All'}</option>
              {#each panel.graph.nodes as node (node)}<option value={node}>{node}</option
                >{/each}</select
            ></label
          >
        {/if}
        <button type="submit">{fr ? 'Afficher' : 'Show'}</button>
        <a href={$link(documentPage.path)}>{fr ? 'Réinitialiser' : 'Reset'}</a>
      </form>
    {/key}
    {#if panel.view === 'network'}
      <p>
        {fr
          ? 'Sélectionnez un nom pour suivre ses relations. Chaque ligne décrit un changement documenté à cette date.'
          : 'Select a name to trace its connections. Each row records a change at that chapter.'}
      </p>
      {#each panel.graph.edges as edge, i (i)}
        <article class="edge">
          <a href={jump('network', edge.from)}>{edge.from}</a>
          {#if edge.href}
            <a href={$link(edge.href)}><small>Ch. {edge.chapter}</small>{edge.label} →</a>
          {:else}
            <details>
              <summary><small>Ch. {edge.chapter}</small>{edge.label} →</summary>
              <p>{edge.evidence}</p>
            </details>
          {/if}
          <a href={jump('network', edge.to)}>{edge.to}</a>
        </article>
      {:else}<p>{empty}</p>{/each}
    {:else if panel.view === 'knowledge'}
      <p>
        {fr
          ? 'Seuls les faits attribués à un témoin dans les intrigues annotées sont retenus pour son point de vue.'
          : 'Each viewpoint includes only facts attributed to that observer in annotated storylines.'}
      </p>
      {#if panel.knowledge.unavailable}
        <p>
          {fr
            ? 'Ce point de vue est indisponible au chapitre choisi.'
            : 'This viewpoint is unavailable at the selected chapter.'}
        </p>
      {/if}
      {#each panel.knowledge.facts as fact (fact.id)}
        <article>
          <h2>{fact.label}</h2>
          {#each fact.edges as edge (edge.id)}
            <p>
              <a href={jump('knowledge', edge.actor.id)}>{edge.actor.name}</a> · {copy.states[
                edge.state
              ]} · <a href={$link(edge.source.href)}>Ch. {edge.chapter} ↗</a>
            </p>
            {#if fact.label !== edge.fact}<p>{edge.fact}</p>{/if}
          {/each}
        </article>
      {:else}{#if !panel.knowledge.reader.length}<p>{empty}</p>{/if}{/each}
      {#each panel.knowledge.reader as edge (edge.id)}
        <article>
          <small>{copy.states.reader}</small>
          <p>{edge.fact} <a href={$link(edge.source.href)}>Ch. {edge.chapter} ↗</a></p>
        </article>
      {/each}
    {/if}
  </div>
{/if}
