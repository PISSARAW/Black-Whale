<script lang="ts">
  import { link } from '$lib/i18n'
  import type { Atlas } from './atlas.svelte'
  import { typeNames, type Edge } from './model'
  import { ship, timeline } from './places'
  import Icon from '../desk/Icon.svelte'
  import Portrait from './Portrait.svelte'
  import './compare.css'
  import { faceOff } from './layout'
  import Pieces from './Pieces.svelte'
  let { atlas, fr }: { atlas: Atlas; fr: boolean } = $props()
  let rendered = $state(false)
  let width = $state(700),
    height = $state(224)
  const item = $derived(atlas.comparison)
</script>

{#snippet moment(chapter: number, edge?: Edge)}
  <article>
    <div class="net-stamp">
      <Icon name="book" size={16} />{fr ? 'Chapitre' : 'Chapter'}
      {chapter}
    </div>
    {#if edge}
      <h3>{edge.label}</h3>
      <p>{edge.evidence}</p>
      <div class="net-source">
        <a href={$link('/events/' + edge.event)}
          >Ch. {edge.event.slice(3, 6)} <Icon name="out" size={14} /></a
        >
        <a href={$link(timeline(edge))}
          >{fr ? 'Chronologie' : 'Timeline'} <Icon name="out" size={14} /></a
        >
        {#if edge.chapter >= 358}<a href={$link(ship(edge))}
            >{fr ? 'Carte' : 'Map'} <Icon name="out" size={14} /></a
          >{/if}
      </div>
    {:else}
      <p>
        {fr
          ? 'Aucun lien entre ces deux noms n’est encore documenté.'
          : 'No link between these two names has been documented yet.'}
      </p>
    {/if}
  </article>
{/snippet}
<div class="net-compare" aria-live="polite">
  {#if item}
    {@const edge = item.edge}
    <div
      class="net-pair"
      class:rendered
      class:cut={edge.ended}
      style:--tone={'var(--' + edge.type + ')'}
    >
      <div class="net-duet" bind:clientWidth={width} bind:clientHeight={height}>
        <Pieces bind:rendered frame={faceOff(atlas, edge, { width, height })} />
      </div>
      {#each [edge.a, edge.b] as id (id)}
        {@const actor = atlas.people.get(id)!}
        <button onclick={() => atlas.visit(id)}
          ><span class="stand"
            >{#if !rendered}<span class="medal"><Portrait {actor} /></span>{/if}</span
          >{actor.short}</button
        >
      {/each}
      <span class="net-change"
        >{edge.ended ? (fr ? 'Rupture' : 'Break') : typeNames[edge.type][fr ? 1 : 0]}</span
      >
    </div>
    <div class="net-split">
      {@render moment(atlas.before, item.previous)}
      {@render moment(atlas.range.chapter, edge)}
    </div>
  {:else}
    <p>
      {fr
        ? 'Aucun changement entre ces deux chapitres pour les liens sélectionnés.'
        : 'No changes between these chapters for the selected ties.'}
    </p>
  {/if}
</div>
