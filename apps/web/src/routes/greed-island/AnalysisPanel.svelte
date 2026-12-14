<script lang="ts">
  import { onMount } from 'svelte'
  import { prizeEffects } from './analysisSpell'
  import type { PlayableContest } from './course'
  import PrizeCardPicker from './PrizeCardPicker.svelte'
  import { prizeCards } from './prizeCards'

  let {
    target,
    onCast,
    onBack,
  }: {
    target: PlayableContest | null
    onCast: (contest: PlayableContest) => void
    onBack: () => void
  } = $props()

  let selectedCard = $derived(prizeCards.find((card) => card.contest === target))
  let heading: HTMLHeadingElement

  onMount(() => heading.focus({ preventScroll: true }))
</script>

<h2 bind:this={heading} tabindex="-1">Analyse</h2>

{#if target && selectedCard}
  <article aria-live="polite">
    <h3>{selectedCard.name}</h3>
    <p>Nº {selectedCard.code}</p>
    <p>{prizeEffects[target]}</p>
  </article>
{:else}
  <p>Choisis un prix d’Antokiba pour révéler son effet. Analyse sera consommée au lancement.</p>
  <PrizeCardPicker label="Carte à analyser" action="Analyser la carte" onSelect={onCast} />
{/if}
<button class="island-quiet" onclick={onBack}
  >{target ? 'Retour aux cartes' : 'Annuler l’analyse'}</button
>
