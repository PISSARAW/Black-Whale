<script lang="ts">
  import { link } from '$lib/i18n'
  import type { Atlas } from './atlas.svelte'
  import { adjacent, other, typeNames, kinds, type Edge } from './model'
  import { place, timeline, ship } from './places'
  import { brief } from './captions'
  import Icon from '../desk/Icon.svelte'
  import Portrait from './Portrait.svelte'
  import Search from './Search.svelte'
  let { atlas, fr, change }: { atlas: Atlas; fr: boolean; change: (n: number) => void } = $props()
  const scene = $derived(place(atlas.focus, atlas.range.chapter, fr))
  const steps = $derived(
    Array.from(
      { length: atlas.range.chapter - atlas.range.since + 1 },
      (_, i) => atlas.range.chapter - i,
    ),
  )
  const relations = $derived(atlas.mode === 'path' ? atlas.path : atlas.direct)
  const person = $derived(atlas.actor)
  let ledger: HTMLElement
  $effect(() => {
    const active = atlas.selected?.id || atlas.focus + atlas.mode
    if (!active || !ledger) return
    if (atlas.mode !== 'compare' || !atlas.selected) ledger.scrollTo(0, 0)
    if (atlas.ready) revealPanel()
  })
  function revealPanel() {
    if (!window.matchMedia('(max-width:810px)').matches) return
    const page = ledger.closest('.network-page')
    if (!page) return
    if (page.getBoundingClientRect().top < 0) page.scrollIntoView({ block: 'start' })
    if (atlas.full) page.scrollTo(0, 0)
  }
  function visit(id: string) {
    atlas.visit(id)
  }
</script>

{#snippet entry(edge: Edge, both = false)}
  {@const id = other(edge, atlas.focus)}
  {@const actor = atlas.people.get(id)!}
  <button
    class="net-row"
    title={edge.label}
    aria-current={atlas.mode === 'compare' && atlas.comparison?.edge.id === edge.id
      ? 'true'
      : undefined}
    style:--tone={'var(--' + edge.type + ')'}
    onclick={() => atlas.inspect(edge)}
    onmouseenter={() => (atlas.hovered = id)}
    onmouseleave={() => (atlas.hovered = '')}
  >
    {#if !both}<span class="mini"><Portrait {actor} /></span>{/if}
    <span class="row-desc"
      ><strong
        >{both
          ? atlas.people.get(edge.a)?.short + ' · ' + atlas.people.get(edge.b)?.short
          : actor.short}</strong
      >
      <span class="row-label"><i></i>{brief(edge, fr)}</span></span
    >
    <small>Ch. {edge.chapter}</small>
  </button>
{/snippet}
{#snippet record(edge: Edge)}
  <article class="net-proof" style:--tone={'var(--' + edge.type + ')'}>
    <div>
      <small>Ch. {edge.chapter}</small><span
        >{edge.ended ? (fr ? 'Rupture' : 'Ended') : typeNames[edge.type][fr ? 1 : 0]}</span
      >
    </div>
    <h3>{edge.label}</h3>
    <p>{edge.evidence}</p>
    <footer>
      <a href={$link('/events/' + edge.event)}
        >{fr ? 'Événement' : 'Event'} <Icon name="out" size={13} /></a
      >
      <a href={$link(timeline(edge))}
        >{fr ? 'Chronologie' : 'Timeline'} <Icon name="out" size={13} /></a
      >
      {#if edge.chapter >= 358}<a href={$link(ship(edge))}
          >{fr ? 'Carte' : 'Map'} <Icon name="out" size={13} /></a
        >{/if}
    </footer>
  </article>
{/snippet}
<aside
  class="net-ledger"
  bind:this={ledger}
  aria-label={fr ? 'Détail des relations' : 'Relationship details'}
>
  {#if atlas.selected && atlas.mode !== 'compare'}
    {@const edge = atlas.selected}
    <button
      class="net-return"
      onclick={() => {
        atlas.selected = undefined
        atlas.hovered = ''
      }}><Icon name="back" size={16} /> {fr ? 'Retour' : 'Back'}</button
    >
    <div class="net-duo">
      {#each [edge.a, edge.b] as id (id)}
        {@const actor = atlas.people.get(id)!}
        <button onclick={() => visit(id)}
          ><span class="mini"><Portrait {actor} /></span>{actor.short}</button
        >
      {/each}
    </div>
    {@render record(edge)}
    {#if atlas.history.length > 1}
      <h3 class="net-index">{fr ? 'Autres événements' : 'Other events'}</h3>
      {#each atlas.history.filter((item) => item.id !== edge.id) as item (item.id)}{@render record(
          item,
        )}{/each}
    {/if}
  {:else if atlas.mode === 'compare'}
    <div class="net-intro">
      <h2>{fr ? 'Évolution des liens' : 'Changes in ties'}</h2>
      <div class="net-dates">
        <select
          aria-label={fr ? 'Chapitre de départ' : 'Starting chapter'}
          bind:value={atlas.before}
        >
          {#each steps as step (step)}<option value={step}>Ch. {step}</option>{/each}
        </select>
        <Icon name="arrow" />
        <select
          aria-label={fr ? 'Chapitre de fin' : 'Ending chapter'}
          value={atlas.range.chapter}
          onchange={(e) => change(Number(e.currentTarget.value))}
        >
          {#each Array.from({ length: atlas.range.max - atlas.before + 1 }, (_, i) => atlas.range.max - i) as step (step)}<option
              value={step}>Ch. {step}</option
            >{/each}
        </select>
      </div>
    </div>
    {#each ['end', 'change', 'new'] as state, i (state)}
      {@const rows = atlas.diff.filter((d) => d.state === state)}
      {#if rows.length}
        <h3 class="net-index">
          {(fr ? ['Ruptures', 'Changements', 'Nouveaux liens'] : ['Breaks', 'Changes', 'New ties'])[
            i
          ]} <small>{rows.length}</small>
        </h3>
        {#each rows as row (row.edge.id)}{@render entry(row.edge, true)}{/each}
      {/if}
    {/each}
    {#if !atlas.diff.length}<p class="net-message">
        {fr
          ? 'Aucun changement documenté sur cet intervalle.'
          : 'No documented changes in this interval.'}
      </p>{/if}
  {:else if atlas.mode === 'path'}
    <div class="net-intro">
      <h2>{fr ? 'Trouver un chemin' : 'Find a path'}</h2>
      <div class="net-start">
        {#if person}<span class="mini"><Portrait actor={person} /></span>{person.short}{/if}
        {#if atlas.target}
          <button
            aria-label={fr ? 'Inverser le chemin' : 'Reverse path'}
            onclick={() => {
              const start = atlas.focus
              atlas.center(atlas.target)
              atlas.target = start
            }}><Icon name="rotate" /></button
          >
        {/if}
      </div>
      {#if atlas.target}
        {@const target = atlas.people.get(atlas.target)!}
        <div class="net-start">
          <span class="mini"><Portrait actor={target} /></span>{target.short}<button
            aria-label={fr ? 'Changer la destination' : 'Change destination'}
            onclick={() => {
              atlas.target = ''
              atlas.reset()
            }}><Icon name="close" /></button
          >
        </div>
      {:else}
        <Search {atlas} {fr} arrival />
      {/if}
    </div>
    {#if atlas.target}
      {#if relations.length}
        <h3 class="net-index">
          {fr ? 'Chemin le plus court' : 'Shortest path'} <small>{relations.length}</small>
        </h3>
        {#each relations as edge (edge.id)}{@render entry(edge, true)}{/each}
      {:else}<p class="net-message">
          {fr
            ? 'Aucun chemin documenté avec ces filtres à ce chapitre.'
            : 'No path found with these filters at this chapter.'}
        </p>{/if}
    {:else}<p class="net-message">
        {fr
          ? 'Choisissez une destination. La recherche principale permet de changer le point de départ.'
          : 'Choose a destination. Use the main search to change the starting point.'}
      </p>{/if}
  {:else if person}
    <div class="net-scene">
      <img src={'/photos/timeline/' + scene.photo + '.webp'} alt="" />
      {#if scene.href}<a
          href={$link(scene.href + (atlas.current ? '&eventId=' + atlas.current.event : ''))}
          ><Icon name="plan" size={16} />{scene.label}</a
        >
      {:else}<span>{scene.label}</span>{/if}
    </div>
    <div class="net-title">
      <h1>{person.short}</h1>
      {#if !person.group}<a
          aria-label={fr ? 'Fiche du personnage' : 'Character profile'}
          title={person.name}
          href={$link('/characters/' + person.id)}><Icon name="out" size={20} /></a
        >{/if}
    </div>
    <h3 class="net-index">
      {fr ? 'Liens directs' : 'Direct ties'} <small>{atlas.direct.length}</small>
    </h3>
    {#each atlas.direct as edge (edge.id)}{@render entry(edge)}{:else}
      <p class="net-message">
        {fr
          ? 'Aucun lien documenté dans cette sélection.'
          : 'No documented ties in this selection.'}
      </p>
      {#if adjacent(atlas.all, atlas.focus).length}<button
          class="net-return"
          onclick={() => (atlas.types = [...kinds])}
          >{fr ? 'Afficher tous les liens' : 'Show all ties'}</button
        >{/if}
    {/each}
  {:else}
    <p class="net-message">
      {fr ? 'Aucun lien documenté à ce chapitre.' : 'No ties documented by this chapter.'}
    </p>
  {/if}
</aside>
