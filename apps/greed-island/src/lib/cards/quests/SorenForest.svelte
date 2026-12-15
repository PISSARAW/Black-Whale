<script lang="ts">
  import NenEncounter from '../../NenEncounter.svelte'
  import type { EncounterReaction } from '../../three/nenEncounter'
  import type { TourCharacterId } from '../../tourCharacters'
  import type { Book } from '../book'
  import { titleOf } from '../catalogue'
  import {
    barterForestStake,
    claimForestDuel,
    forestDuel,
    forestStake,
    forestTradeOffers,
    meetSorenAtGarden,
    playForestExchange,
    sorenExchanges,
    startForestDuel,
    type ForestMove,
  } from './sorenForest'

  let {
    book,
    site,
    report,
    character,
  }: { book: Book; site: string; report: (message: string) => void; character: TourCharacterId } =
    $props()
  let stake = $derived(forestStake(book))
  let offers = $derived(forestTradeOffers(book))
  let duel = $derived(forestDuel(book))
  let share = $state(50)
  let offeredKey = $state<number>()
  let reaction = $state<EncounterReaction>()
  let reactionTimer: ReturnType<typeof setTimeout> | undefined
  $effect(() => () => clearTimeout(reactionTimer))

  function exchange(move: ForestMove) {
    const current = duel?.exchange
    if (current === undefined || reaction) return
    const message = playForestExchange(book, site, { move, share })
    if (!message) return
    reaction = {
      at: performance.now(),
      exchange: current,
      move,
      success: (forestDuel(book)?.exchange ?? 0) > current,
    }
    reactionTimer = setTimeout(() => {
      reaction = undefined
    }, 1150)
    report(message)
  }
</script>

<section
  class="forest-encounter"
  class:with-nen-scene={Boolean(duel || reaction)}
  aria-label="Soren au Jardin du dieu de la montagne"
>
  <h4>Soren et la Parcelle de forêt</h4>
  {#if duel || reaction}
    <NenEncounter
      field={book.field}
      encounter={{ kind: 'duel', character }}
      frame={{ share, reaction, won: duel?.exchange === sorenExchanges.length }}
      label="Vue 3D · Duel contre Soren"
    />
  {/if}
  <div>
    {#if !stake}
      <p>Les traces mènent au seuil. Soren est arrivé avant toi.</p>
      <button onclick={() => report(meetSorenAtGarden(book, site))}>Parler à Soren</button>
    {:else if duel?.exchange === sorenExchanges.length}
      <p>Soren a perdu l’échange. Il te tend la carte promise.</p>
      <button onclick={() => report(claimForestDuel(book, site))}
        >Recevoir l’exemplaire de Soren</button
      >
    {:else}
      <p>
        Soren cherche une créature qu’il ne possède pas encore. Il accepte aussi de mettre la 001 en
        jeu dans un duel au premier coup net.
      </p>
      {#if offers.length}
        <label
          >Carte à proposer
          <select bind:value={offeredKey}>
            <option value={undefined}>Choisir dans les poches libres</option>
            {#each offers as { key, id } (key)}
              <option value={key}>{id} · {titleOf(id)}</option>
            {/each}
          </select>
        </label>
        <button
          disabled={offeredKey === undefined || !offers.some(({ key }) => key === offeredKey)}
          onclick={() =>
            offeredKey !== undefined && report(barterForestStake(book, site, offeredKey))}
        >
          Conclure le troc
        </button>
      {:else}
        <p>
          Range une carte de créature recherchée par Soren dans tes poches libres. Tu peux en
          retrouver dans la zone rocheuse.
        </p>
      {/if}
      {#if !duel}
        <button disabled={Boolean(reaction)} onclick={() => report(startForestDuel(book, site))}
          >Défier Soren</button
        >
      {:else}
        <p>Échange {duel.exchange + 1} sur {sorenExchanges.length} · Aura {duel.aura}</p>
        <p>{sorenExchanges[duel.exchange]}</p>
        <label
          >Ryû · Bras droit {share} % · Tronc {100 - share} %
          <input type="range" min="0" max="100" step="5" bind:value={share} />
        </label>
        <div>
          <button disabled={Boolean(reaction)} onclick={() => exchange('ken')}
            >Tenir le Ken · 28 aura</button
          >
          <button disabled={Boolean(reaction)} onclick={() => exchange('ryu')}
            >Répartir avec le Ryû · 12 aura</button
          >
          <button disabled={Boolean(reaction)} onclick={() => exchange('ko')}
            >Riposter au Kô · 20 aura</button
          >
        </div>
      {/if}
    {/if}
  </div>
</section>

<style>
  .forest-encounter {
    border-block: 1px solid #878370;
    margin-block: 0.7rem;
    padding: 0.65rem 0;
  }
  h4 {
    margin: 0;
  }
  label {
    display: grid;
    gap: 0.25rem;
    margin-block: 0.5rem;
  }
</style>
