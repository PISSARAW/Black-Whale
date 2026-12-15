<script lang="ts">
  import { link } from '$lib/i18n'
  import { opening } from '$lib/clash/timing'
  import type { PageData } from './$types'
  let { pair, fr }: { pair: NonNullable<PageData['pair']>; fr: boolean } = $props()
  let selections = $state([0, 0])
  let delay = $state(0)
  const result = $derived(
    opening(pair.left.moves[selections[0]].startup, pair.right.moves[selections[1]].startup, delay),
  )
  const leader = $derived(result.first === 'left' ? pair.left.name : pair.right.name)
</script>

<div class="clash-grid">
  {#each [pair.left, pair.right] as fighter, i (i)}
    {@const move = fighter.moves[selections[i]]}
    <article>
      <a href={$link('/clash/' + fighter.id)}>{fighter.name} ↗</a>
      <label
        >{fr ? 'Technique' : 'Move'}
        {i + 1}
        <select bind:value={selections[i]}>
          {#each fighter.moves as option, j (option.slot)}
            <option value={j}>{option.name}</option>
          {/each}
        </select>
      </label>
      <p>{move.input} · {fr ? 'Coût en aura' : 'Aura cost'} {move.aura}</p>
      <p>{fr ? 'Démarrage' : 'Startup'} · {move.startup} {fr ? 'images' : 'frames'}</p>
    </article>
  {/each}
</div>
<label
  >{fr ? 'Retard du deuxième combattant' : 'Second fighter delay'} · {delay}
  {fr ? 'images' : 'frames'}
  <input type="range" min="0" max="60" step="1" bind:value={delay} />
</label>
<p class="clash-result" aria-live="polite">
  {#if result.first === 'tie'}{fr
      ? 'Les deux attaques deviennent actives en même temps.'
      : 'Both attacks become active at the same time.'}
  {:else}{fr
      ? `Avance de ${leader} en images · ${result.gap}`
      : `${leader} leads by ${result.gap} frame(s)`}{/if}
</p>
<p>
  {fr
    ? 'Le calcul suppose les techniques disponibles et les deux joueurs à portée. Il compare la première image active de chaque coup. Garde, déplacements et conditions de Nen peuvent changer le résultat du duel.'
    : 'Both moves must be available and in range. This compares the first active frame of each attack. Blocking, movement and Nen conditions can change the outcome.'}
</p>
<div class="clash-actions">
  <a href={$link('/arena?fighter=' + pair.left.id + '&enemy=' + pair.right.id)}
    >{fr ? 'Jouer avec ces combattants en 3D' : 'Play this pair in 3D'} →</a
  ><a href={$link('/abilities#compare')}
    >{fr ? 'Comparer les pouvoirs du manga' : 'Compare manga abilities'}</a
  >
</div>
