<script lang="ts">
  import { base } from '$app/paths'
  import { link } from '$lib/i18n'
  import { neighbors } from './reading'
  import Portrait from '../theories/workspace/Portrait.svelte'
  import type { Reel } from './reel.svelte'
  let { book }: { book: Reel } = $props()
  const d = $derived(book.data),
    fr = $derived(book.fr),
    scene = $derived(book.current)
  const related = $derived(scene ? neighbors(d, scene, fr) : [])
  const ties = $derived(d.ties.filter((t) => t.event === scene?.id))
  const facts = $derived(d.facts.filter((t) => t.eventId === scene?.id))
</script>

{#if scene}
  <div class="scene-notes">
    <button class="map-main" onclick={() => book.jump(scene)}>
      <img src={base + scene.still} alt="" />
      <span><small>Ch. {scene.issue}</small>{scene.name}</span>
    </button>
    {#if book.panel === 'detail'}
      <p>{scene.body}</p>
      {#if scene.issue !== scene.number}<small
          >{fr ? 'Scène du chapitre' : 'Scene from chapter'}
          {scene.number} · {fr ? 'révélée au' : 'revealed in'}
          {scene.issue}</small
        >{/if}
    {/if}
    <nav>
      <a href={$link(scene.href)}>Source ↗</a>
      {#if scene.number >= 358}<a href={$link(scene.ship)}
          >{scene.where || (fr ? 'Sur le navire' : 'On the ship')} ↗</a
        >{/if}
      <a href={$link('/war?chapter=' + d.chapter + '&entry=' + scene.id)}
        >{fr ? 'Journal de bord' : 'Ship’s log'} ↗</a
      >
    </nav>
    {#if related.length}
      <div class="branches">
        {#each related as edge (edge.shot.id)}
          <button onclick={() => book.jump(edge.shot, true)}>
            <small>{edge.label} · Ch. {edge.shot.issue}</small>
            <strong>{edge.shot.name}</strong><span>{edge.why}</span>
          </button>
        {/each}
      </div>
    {/if}
    <div class="players">
      {#each scene.people as p (p.id)}
        <button onclick={() => book.choose('actor:' + p.id)}
          ><Portrait actor={p.id} size={33} />{p.name}</button
        >
      {/each}
    </div>
    {#each ties as tie (tie.id)}
      <h3>{tie.from} → {tie.to}</h3>
      <p>{tie.evidence}</p>
    {/each}
    {#each facts as fact (fact.id)}
      <h3>{fact.actor?.name ?? (fr ? 'Le lecteur' : 'The reader')}</h3>
      <p>{fact.fact}</p>
      <a href={$link(fact.source.href)}>{fact.source.label} ↗</a>
    {/each}
    {#each d.cases.filter((c) => c.events.includes(scene.id)) as file (file.key)}
      <a href={$link('/war/mysteries?chapter=' + d.chapter + '&case=' + file.key)}
        >{file.question} ↗</a
      >
    {/each}
  </div>
{/if}
