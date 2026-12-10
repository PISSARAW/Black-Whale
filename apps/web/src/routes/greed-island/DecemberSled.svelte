<script lang="ts">
  import { tick } from 'svelte'
  import { contestCheckpoint } from './contestCheckpoint'

  let { onWin, onBook, onLeave }: { onWin: () => void; onBook: () => void; onLeave: () => void } =
    $props()

  type Route = { name: string; seconds: number; effort: number }

  const sections: { name: string; routes: Route[] }[] = [
    {
      name: 'Pente gelée',
      routes: [
        { name: 'Descendre en ligne droite', seconds: 2, effort: 2 },
        { name: 'Suivre la lisière', seconds: 4, effort: 0 },
      ],
    },
    {
      name: 'Bois des lanternes',
      routes: [
        { name: 'Couper par la neige profonde', seconds: 2, effort: 2 },
        { name: 'Prendre le chemin damé', seconds: 5, effort: -2 },
      ],
    },
    {
      name: 'Crête exposée',
      routes: [
        { name: 'Traverser la crête', seconds: 3, effort: 2 },
        { name: 'Passer sous les sapins', seconds: 5, effort: -2 },
      ],
    },
    {
      name: 'Pont des clochettes',
      routes: [
        { name: 'Prendre la rampe du pont', seconds: 2, effort: 2 },
        { name: 'Contourner par le hameau', seconds: 5, effort: 0 },
      ],
    },
  ]
  const rivalTime = 16
  const maxFatigue = 4
  const slowdown = 4
  const checkpoint = contestCheckpoint('december')
  const saved = checkpoint.saved
  let section = $state(saved?.section ?? 0)
  let time = $state(saved?.time ?? 0)
  let fatigue = $state(saved?.fatigue ?? 0)
  let feedback = $state(saved?.feedback ?? '')
  let options = $state<HTMLDivElement>()
  let retryButton = $state<HTMLButtonElement>()
  let rewardButton = $state<HTMLButtonElement>()
  let finished = $derived(section === sections.length)
  let won = $derived(finished && time < rivalTime)

  function routeTime(route: Route) {
    return route.seconds + (fatigue + route.effort > maxFatigue ? slowdown : 0)
  }

  function routeFatigue(route: Route) {
    return Math.max(0, Math.min(maxFatigue, fatigue + route.effort))
  }

  async function race(route: Route) {
    if (finished) return

    const spent = routeTime(route)
    time += spent
    fatigue = routeFatigue(route)
    feedback =
      spent > route.seconds
        ? `${route.name} · ${spent} s. Les rennes ralentissent sous l’effort.`
        : `${route.name} · ${spent} s.`
    section += 1
    if (won) onWin()

    await tick()
    if (won) rewardButton?.focus()
    else if (finished) retryButton?.focus()
    else options?.querySelector('button')?.focus()
  }

  async function retry() {
    section = 0
    time = 0
    fatigue = 0
    feedback = ''
    await tick()
    options?.querySelector('button')?.focus()
  }
  $effect(() => checkpoint.write({ section, time, fatigue, feedback }))
</script>

<span class="island-marker">15 décembre · Concours d’Antokiba</span>
<h2>Course de traîneaux à rennes</h2>
<p class="provenance">
  La course et son prix figurent sur le panneau de l’anime de 2011. La ligne de décembre est lisible
  dans un plan du quiz final. Le trajet et le chronomètre sont propres à la démo.
</p>
<p>
  Choisis ton itinéraire sur quatre tronçons et termine en moins de {rivalTime} secondes. Si un raccourci
  fait dépasser la limite de fatigue, les rennes ralentissent et tu perds {slowdown} secondes.
</p>

<div class="sled-board" role="status">
  <div class="sled-readout">
    <span>Ton temps <strong>{time} s</strong></span>
    <span>Temps à battre <strong>{rivalTime} s</strong></span>
    <span>Fatigue <strong>{fatigue} / {maxFatigue}</strong></span>
  </div>
  <progress max={sections.length} value={section} aria-label="Tronçons terminés"></progress>
  {#if feedback}<p>{feedback}</p>{/if}
  {#if won}
    <p>Victoire · Bonbons du perroquet obtenus. La carte nº 032 a rejoint ton classeur.</p>
  {:else if finished}
    <p>
      {time === rivalTime
        ? 'Égalité. Rejoue pour battre le temps de référence.'
        : 'Défaite. Ton temps dépasse celui du traîneau adverse.'}
    </p>
  {:else}
    <p class="sled-section">
      <strong>{sections[section].name}</strong> · Tronçon {section + 1} sur {sections.length}
    </p>
  {/if}
</div>

<div class="sled-actions">
  {#if won}
    <button class="island-primary" bind:this={rewardButton} onclick={onBook}
      >Voir les Bonbons dans le classeur</button
    >
  {:else if finished}
    <button class="island-primary" bind:this={retryButton} onclick={retry}
      >Retenter la course de décembre</button
    >
  {:else}
    <div class="sled-routes" role="group" aria-label="Itinéraires du traîneau" bind:this={options}>
      {#each sections[section].routes as route (route.name)}
        {@const spent = routeTime(route)}
        {@const fatigueChange = routeFatigue(route) - fatigue}
        <button class="island-primary" onclick={() => race(route)}>
          {route.name}
          <span>
            {spent} s
            {#if spent > route.seconds}· Ralentissement{/if}
            {#if fatigueChange > 0}
              · +{fatigueChange} de fatigue
            {:else if fatigueChange < 0}
              · −{Math.abs(fatigueChange)} de fatigue
            {/if}
          </span>
        </button>
      {/each}
    </div>
  {/if}
  <button class="island-quiet" onclick={onLeave}>Retour au panneau des concours</button>
</div>

<style>
  .provenance {
    font-size: 0.82rem;
  }
  .sled-board {
    margin: 0.75rem 0;
    padding: 0.65rem 0.8rem;
    border: 1px solid #aa947c;
    border-radius: 0.45rem;
    background: #232d3b;
  }
  .sled-readout,
  .sled-actions,
  .sled-routes {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem 0.7rem;
  }
  .sled-readout strong,
  .sled-section strong {
    color: var(--island-accent);
  }
  .sled-board progress {
    display: block;
    width: 100%;
    margin-top: 0.45rem;
    accent-color: var(--island-accent);
  }
  .sled-routes {
    flex-basis: 100%;
  }
  .sled-routes button span {
    display: block;
    font-size: 0.77rem;
    font-weight: normal;
  }
</style>
