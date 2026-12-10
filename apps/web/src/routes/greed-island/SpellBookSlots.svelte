<script lang="ts">
  import {
    accompanimentSpellId,
    analysisSpellId,
    guideSpellId,
    contactSpellId,
    departureSpellId,
    visionSpellId,
    traceSpellId,
    magneticSpellId,
    listSpellId,
    lotterySpellId,
    recycleSpellId,
    returnSpellId,
    spells,
    type SpellId,
  } from './masadora'

  import type { TeleportDestination } from './teleport'

  let {
    cards,
    onReturn,
    onDeparture,
    companionDestinations,
    onAccompany,
    onContact,
    onRecycle,
    onList,
    onAnalysis,
    onGuide,
    onVision,
    onTrace,
    onMagnetic,
    onLottery,
  }: {
    cards: SpellId[]
    onReturn?: () => void
    onDeparture?: () => void
    companionDestinations: TeleportDestination[]
    onAccompany: (destination: TeleportDestination) => void
    onContact?: () => void
    onRecycle?: () => void
    onList?: () => void
    onAnalysis?: () => void
    onGuide?: () => void
    onVision?: () => void
    onTrace?: () => void
    onMagnetic?: () => void
    onLottery?: () => void
  } = $props()
</script>

<section aria-labelledby="spell-book-title">
  <h3 id="spell-book-title">Cartes de sort</h3>
  <ul class="spell-slots">
    {#each cards as id (id)}
      {@const spell = spells[id]}
      <li class="island-slot">
        <span>Nº {id} · rang {spell.rank}</span>
        <strong>{spell.name}</strong>
        <small>{spell.effect}</small>
        {#if id === returnSpellId && onReturn}
          <small>Destination · Antokiba. La carte est consommée à l’utilisation.</small>
          <button class="island-primary" onclick={onReturn}>Utiliser Retour</button>
        {:else if id === departureSpellId && onDeparture}
          <small>Destination · Accueil d’Eta. La carte est consommée à l’arrivée.</small>
          <button class="island-primary" onclick={onDeparture}>Utiliser Départ</button>
        {:else if id === accompanimentSpellId && companionDestinations.length}
          <small>Gon t’accompagne. La carte est consommée au départ.</small>
          <div class="island-actions" role="group" aria-label="Destination d’Accompagnement">
            {#each companionDestinations as destination (destination)}
              <button class="island-primary" onclick={() => onAccompany(destination)}>
                Aller à {destination} avec Gon
              </button>
            {/each}
          </div>
        {:else if id === recycleSpellId}
          {#if onRecycle}
            <small>Le Collier rejoint le classeur. Recyclage est consommé.</small>
            <button class="island-primary" onclick={onRecycle}>
              Utiliser Recyclage sur le Collier du Paladin
            </button>
          {:else}
            <small>Matérialise le Collier du Paladin avec Gain pour le recycler.</small>
          {/if}
        {:else if id === lotterySpellId && onLottery}
          <small>Un tirage parmi trois cartes objet dans cette démo.</small>
          <button class="island-primary" onclick={onLottery}>Utiliser Loterie</button>
        {:else if id === magneticSpellId && onMagnetic}
          <button class="island-primary" onclick={onMagnetic}>Utiliser Force magnétique</button>
        {:else if id === traceSpellId && onTrace}
          <button class="island-primary" onclick={onTrace}>Utiliser Trace</button>
        {:else if id === visionSpellId && onVision}
          <button class="island-primary" onclick={onVision}>Utiliser Sup’vision</button>
        {:else if id === guideSpellId && onGuide}
          <button class="island-primary" onclick={onGuide}>Utiliser Guide</button>
        {:else if id === analysisSpellId && onAnalysis}
          <button class="island-primary" onclick={onAnalysis}>Utiliser Analyse</button>
        {:else if id === listSpellId && onList}
          <button class="island-primary" onclick={onList}>Utiliser Liste</button>
        {:else if id === contactSpellId && onContact}
          <button class="island-primary" onclick={onContact}>Utiliser Contact</button>
        {/if}
      </li>
    {/each}
  </ul>
</section>

<style>
  .spell-slots {
    list-style: none;
    padding: 0;
    display: grid;
    gap: 0.4rem;
  }
  .spell-slots li {
    display: grid;
    gap: 0.15rem;
    min-width: 0;
  }
</style>
