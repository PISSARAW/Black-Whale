<script lang="ts">
  import { onMount } from 'svelte'
  import DemoPlayerPicker from './DemoPlayerPicker.svelte'
  import { demoPlayerOptions, demoPlayers, type DemoPlayerId } from './demoPlayers'
  import { spells, type SpellId } from './masadora'
  import { prizeCards } from './prizeCards'

  let {
    target,
    onCast,
    onBack,
  }: {
    target: DemoPlayerId | null
    onCast: (player: DemoPlayerId) => void
    onBack: () => void
  } = $props()

  let reading = $derived(target ? demoPlayers[target] : null)
  let fixedCards = $derived(prizeCards.filter((card) => reading?.prizes[card.contest]))
  let spellCards = $derived(reading ? (Object.keys(reading.spells) as SpellId[]) : [])
  let heading: HTMLHeadingElement

  onMount(() => heading.focus({ preventScroll: true }))
</script>

<h2 bind:this={heading} tabindex="-1">Sup’vision</h2>

{#if reading}
  <article aria-live="polite">
    <h3>{reading.name}</h3>
    <p>Inventaire simulé de la démo.</p>
    <h4>Emplacements fixes</h4>
    <ul>
      {#each fixedCards as card (card.contest)}
        <li>Nº {card.code} · {card.name} × {reading.prizes[card.contest]}</li>
      {/each}
    </ul>
    <h4>Emplacements libres</h4>
    <ul>
      {#each spellCards as id (id)}
        <li>Nº {id} · {spells[id].name} × {reading.spells[id]}</li>
      {/each}
    </ul>
  </article>
{:else}
  <p>
    Choisis un joueur pour voir son classeur. Sup’vision sera consommée quand l’inventaire
    s’affichera.
  </p>
  <DemoPlayerPicker
    options={demoPlayerOptions.map(({ id }) => id)}
    label="Joueur à observer"
    action="Observer le classeur"
    onSelect={onCast}
  />
{/if}
<button class="island-quiet" onclick={onBack}
  >{reading ? 'Retour aux cartes' : 'Annuler l’observation'}</button
>
