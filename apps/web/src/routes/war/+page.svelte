<script lang="ts">
  import Hideout from '$lib/war/Hideout.svelte'
  import Seo from '$lib/components/Seo.svelte'
  import { warPages } from '$lib/war/pages'
  import { collectionSchema } from '$lib/seo/schema'
  import { SvelteURLSearchParams } from 'svelte/reactivity'
  import { link, locale } from '$lib/i18n'
  import { warTabs, warViews, type WarTab } from '$lib/war/tabs'
  import { readingCopy } from '$lib/reading/copy'
  import { recapPath } from '$lib/reading/storylines'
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
  function status(key: string) {
    if (key === 'body') return fr ? 'Mort du corps d’origine' : 'Original body deceased'
    if (key === 'rights')
      return fr ? 'Droits maintenus malgré la mort du corps' : 'Rights retained after bodily death'
    return fr ? 'Décès confirmé' : 'Death confirmed'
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
<div class="war-desk" data-hatsu-pass>
  <header>
    <small>Black Whale 01 / {fr ? 'Guerre de succession' : 'Succession War'}</small>
    <h1>{heading}</h1>
    <nav aria-label={fr ? 'Analyses' : 'Analysis'}>
      {#each warViews as tab (tab)}
        <a href={jump(tab)} aria-current={tab === panel.view ? 'page' : undefined}>{title(tab)}</a>
      {/each}
      <a href={$link('/scenarios?chapter=' + data.chapter)}>{fr ? 'Scénarios' : 'Scenarios'}</a>
    </nav>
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
      {#if panel.view === 'positions' || panel.view === 'knowledge'}
        <label
          >{fr ? 'Recherche' : 'Search'}<input
            name="q"
            value={data.query}
            maxlength="120"
            placeholder={panel.view === 'positions'
              ? 'Kurapika 1014'
              : fr
                ? 'Nom ou fait'
                : 'Name or fact'}
          /></label
        >
      {/if}
      {#if panel.view === 'positions'}
        <label
          >{fr ? 'Lieu' : 'Place'}<select name="room" value={panel.positions.room}
            ><option value="">{fr ? 'Tous les lieux' : 'All places'}</option>
            {#each panel.positions.rooms as room (room)}<option value={room}>{room}</option
              >{/each}</select
          ></label
        >
      {:else if panel.view === 'knowledge'}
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
  {#if panel.view === 'recap'}
    <p>
      {fr
        ? 'Les derniers changements de chaque intrigue dans la période choisie.'
        : 'Latest changes in each storyline for the selected period.'}
    </p>
    <div class="lanes">
      {#each panel.stories as story (story.id)}
        <section>
          <h2><a href={$link(recapPath(story.id, data.chapter))}>{story.title} ↗</a></h2>
          {#each story.chapters.slice(-2).reverse() as step (step.href)}
            <article>
              <small>Ch. {step.number}</small>
              <h3><a href={$link(step.href)}>{step.title}</a></h3>
              <p>{step.recap}</p>
            </article>
          {/each}
        </section>
      {:else}<p>{empty}</p>{/each}
    </div>
    {#if panel.crossings.length}<h2>{fr ? 'Croisements' : 'Intersections'}</h2>
      {#each panel.crossings as cross (cross.key)}
        <article>
          <small>Ch. {cross.chapter}</small>
          <p>
            <a href={$link(cross.from.href)}>{cross.from.title}</a> ↔
            <a href={$link(cross.to.href)}>{cross.to.title}</a>
          </p>
        </article>
      {/each}{/if}
    <a href={$link('/timeline/parallel?chapter=' + data.chapter)}
      >{fr ? 'Ouvrir la chronologie parallèle' : 'Open parallel timeline'} →</a
    >
  {:else if panel.view === 'network'}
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
  {:else if panel.view === 'council'}
    <p>
      {fr
        ? 'Ordre de succession et liens politiques documentés. Une absence de données laisse le statut ouvert.'
        : 'Royal order and recorded political ties. Missing evidence leaves the status open.'}
    </p>
    {#each panel.princes as prince (prince.id)}
      <article class="royal" id={prince.id}>
        <strong>{String(prince.rank).padStart(2, '0')}</strong>
        <div>
          <h2><a href={$link('/characters/' + prince.id)}>{prince.name}</a></h2>
          {#if prince.beast}<p>
              {fr ? 'Bête gardienne référencée' : 'Guardian beast recorded'} · Ch. {prince.beast}
            </p>{/if}
          {#if prince.status}<small
              >{status(prince.status.state)} · Ch. {prince.status.chapter}</small
            >{/if}
        </div>
        <div>
          {#each prince.ties as tie (tie.id)}<details>
              <summary>{tie.other} · Ch. {tie.chapter}</summary>
              <p>{tie.evidence}</p>
            </details>
          {:else}<p>{fr ? 'Aucun lien politique indexé' : 'No indexed political tie'}</p>{/each}
        </div>
      </article>
    {:else}<p>{empty}</p>{/each}
  {:else if panel.view === 'cases'}
    {#if panel.hideout.length}
      {#key panel.hideout}
        <Hideout clues={panel.hideout} {fr} />
      {/key}
    {/if}
    {#each panel.cases as file (file.key)}
      <article id={file.key}>
        <small
          >{file.resolved
            ? fr
              ? 'Résolu'
              : 'Resolved'
            : fr
              ? 'Question ouverte'
              : 'Open question'}</small
        >
        <h2>{file.question}</h2>
        <p><b>{fr ? 'Piste à examiner' : 'Hypothesis to test'}</b> · {file.hypothesis}</p>
        {#each file.evidence as clue (clue.id)}
          <p><a href={$link('/events/' + clue.id)}>Ch. {clue.chapter} ↗</a> · {clue.text}</p>
        {/each}
      </article>
    {:else}<p>{empty}</p>{/each}
  {:else if panel.view === 'positions'}
    <p>
      {panel.positions.hits.length} · {fr
        ? 'Étapes de déplacement documentées. Le chapitre indique la première observation de chaque étape.'
        : 'Recorded movements. Chapters mark the first observation of each stop.'}
    </p>
    {#each panel.positions.hits as hit, i (i)}
      <article class="move">
        <small>Ch. {hit.chapter}</small>
        <a href={$link('/characters/' + hit.id)}>{hit.name}</a>
        <div>
          {#if hit.space}<a href={$link('/tour?space=' + encodeURIComponent(hit.space))}
              >{hit.place} ↗</a
            >{:else}{hit.place}{/if}
          {#if hit.door}
            · {fr ? 'devant' : 'outside'} {hit.door}{/if}
          {#if hit.probable}
            · {fr ? 'probable' : 'probable'}{/if}
        </div>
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
