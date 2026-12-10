<script lang="ts">
  import { onMount } from 'svelte'
  import { listHolders, type CardListReading } from './cardList'
  import type { PlayableContest } from './course'
  import PrizeCardPicker from './PrizeCardPicker.svelte'
  import { prizeCards } from './prizeCards'

  let {
    reading,
    onCast,
    onBack,
  }: {
    reading: CardListReading | null
    onCast: (contest: PlayableContest) => void
    onBack: () => void
  } = $props()

  let selectedCard = $derived(prizeCards.find((card) => card.contest === reading?.contest))
  let holders = $derived(reading ? listHolders(reading) : [])
  let copies = $derived(holders.reduce((total, holder) => total + holder.copies, 0))
  let heading: HTMLHeadingElement

  onMount(() => heading.focus({ preventScroll: true }))
</script>

<h2 bind:this={heading} tabindex="-1">Liste</h2>

{#if reading && selectedCard}
  <h3>{selectedCard.name}</h3>
  <p role="status">
    {holders.length}
    {holders.length === 1 ? 'détenteur' : 'détenteurs'} ·
    {copies}
    {copies === 1 ? 'exemplaire' : 'exemplaires'}
  </p>
  {#if holders.length}
    <ul>
      {#each holders as holder (holder.name)}
        <li>
          {holder.name} · {holder.copies}
          {holder.copies === 1 ? 'exemplaire' : 'exemplaires'}
        </li>
      {/each}
    </ul>
  {/if}
  <p>Relevé de la démo au moment du lancement du sort.</p>
{:else}
  <p>Choisis un prix d’Antokiba à rechercher. Liste sera consommée au lancement.</p>
  <PrizeCardPicker label="Carte recherchée" action="Lancer la recherche" onSelect={onCast} />
{/if}
<button class="island-quiet" onclick={onBack}
  >{reading ? 'Retour aux cartes' : 'Annuler la recherche'}</button
>
