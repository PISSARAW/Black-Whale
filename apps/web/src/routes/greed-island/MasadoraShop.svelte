<script lang="ts">
  import { spellPackPrice, spells, type DiscoverySpellId, type SpellId } from './masadora'

  let {
    cards,
    onEnter,
    packBought,
    onBuy,
    offers,
    onClaim,
    onBook,
    onLeave,
  }: {
    cards: SpellId[]
    onEnter?: () => void
    packBought: boolean
    onBuy: () => void
    offers: DiscoverySpellId[]
    onClaim: (spell: DiscoverySpellId) => void
    onBook: () => void
    onLeave: () => void
  } = $props()

  const price = spellPackPrice.toLocaleString('fr-FR')
</script>

{#if onEnter}
  <h2>Bienvenue à Masadora</h2>
  <p>La boutique de cartes de sort est au bout de la rue.</p>
  <button class="island-primary" onclick={onEnter}>Entrer dans la boutique</button>
{:else}
  <span class="island-marker">Masadora</span>
  <h2>Boutique de cartes de sort</h2>

  {#if cards.length}
    <p role="status">Sorts dans ton classeur : {cards.map((id) => spells[id].name).join(', ')}.</p>
  {:else if packBought}
    <p>Tu as déjà acheté ton sachet de départ.</p>
  {:else}
    <p>Un sachet de trois cartes de sort tirées au hasard coûte {price} jénis.</p>
    <p>Crédit de départ de la démo : {price} jénis.</p>
  {/if}
  {#if offers.length}
    <p>Exemplaires de découverte offerts par la boutique.</p>
  {/if}
  <div class="island-actions">
    {#each offers as spell (spell)}
      <button class="island-primary" onclick={() => onClaim(spell)}
        >Obtenir {spells[spell].name}</button
      >
    {/each}
    {#if cards.length}
      <button class="island-primary" onclick={onBook}>Voir les sorts dans le classeur</button>
    {:else if !packBought}
      <button class="island-primary" onclick={onBuy}>Acheter le sachet de cartes de sort</button>
    {/if}
    <button class="island-quiet" onclick={onLeave}>Retour à Antokiba</button>
  </div>
{/if}
