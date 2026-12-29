<script lang="ts">
  import { untrack } from 'svelte'
  import Icon from '../desk/Icon.svelte'
  import type { Atlas } from './atlas.svelte'
  let { atlas, fr, change }: { atlas: Atlas; fr: boolean; change: (n: number) => void } = $props()
  const event = $derived(atlas.preview)
  const range = $derived(atlas.range)
  let value = $state(untrack(() => atlas.range.chapter))
  const count = $derived(range.max - range.since)
  const dates = $derived(Array.from({ length: count + 1 }, (_, i) => range.since + i))
  const marks = $derived(
    new Set(atlas.graph.edges.filter((e) => atlas.types.includes(e.type)).map((e) => e.chapter)),
  )
  const percent = (n: number) => (100 * (n - range.since)) / Math.max(count, 1) + '%'
  const label = $derived(fr ? 'Chapitre' : 'Chapter')
</script>

<div class="net-ruler">
  {#if atlas.mode !== 'compare' && atlas.actor}
    {#if event}
      <button class="net-reading" onclick={() => atlas.inspect(event)}>
        <span>
          {atlas.people.get(event.a)?.short} · {atlas.people.get(event.b)?.short}
          <small>Ch. {event.chapter}</small>
        </span>
        <span>{event.label} <Icon name="right" size={14} /></span>
      </button>
    {:else if atlas.mode === 'map'}
      <button class="net-reading" onclick={() => (atlas.indexOpen = true)}>
        <span>{atlas.actor.short}</span>
        <span
          >{fr ? 'Aucun lien dans cette sélection' : 'No ties in this selection'}
          <Icon name="right" size={14} /></span
        >
      </button>
    {/if}
  {/if}
  {#snippet controls()}
    <button
      aria-label={fr ? 'Chapitre précédent' : 'Previous chapter'}
      disabled={value <= range.since}
      onclick={() => change(value - 1)}><Icon name="back" /></button
    >
    <label class="net-pick"
      ><Icon name="book" size={17} /><span>Ch. {value}</span><Icon name="down" size={14} />
      <select {value} aria-label={label} onchange={(e) => change(Number(e.currentTarget.value))}>
        {#each [...dates].reverse() as n (n)}<option value={n}>{label} {n}</option>{/each}
      </select>
    </label>
    <button
      aria-label={fr ? 'Chapitre suivant' : 'Next chapter'}
      disabled={value >= range.max}
      onclick={() => change(value + 1)}><Icon name="right" /></button
    >
  {/snippet}
  <div class="net-scale" style:--progress={percent(value)}>
    {#each dates as n (n)}
      <span
        class:documented={marks.has(n)}
        class:past={n <= value}
        class:major={n % 10 === 0}
        style:left={percent(n)}
      >
        {#if n % 10 === 0}<small>{n}</small>{/if}
      </span>
    {/each}
    {#if atlas.mode === 'compare'}<i style:left={percent(atlas.before)}></i>{/if}
    <input
      type="range"
      min={range.since}
      max={range.max}
      disabled={!count}
      bind:value
      aria-label={fr ? 'Parcourir les chapitres' : 'Browse chapters'}
      onchange={(e) => change(Number(e.currentTarget.value))}
    />
  </div>
  {@render controls()}
</div>
