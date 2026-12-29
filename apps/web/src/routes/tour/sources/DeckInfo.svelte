<script lang="ts">
  import { t } from '$lib/i18n'
  import { proofs, type Library, type Entry } from './indexer'
  let {
    lib,
    entry,
    fr,
    goDeck,
  }: { lib: Library; entry: Entry; fr: boolean; goDeck: (id: string) => void } = $props()
</script>

<div class="deck-info">
  <select
    value={entry.deck.id}
    aria-label={fr ? 'Changer de pont' : 'Change deck'}
    onchange={(e) => goDeck(e.currentTarget.value)}
  >
    {#each lib.ship.decks as d (d.id)}<option value={d.id}>{lib.name(d)}</option>{/each}
  </select>
  <div>
    {#each proofs as p (p)}<span><i class={p}></i>{$t.tour.provenance[p]}</span>{/each}
  </div>
</div>

<style>
  .deck-info {
    position: absolute;
    top: 76px;
    left: 20px;
    right: 20px;
    display: flex;
    align-items: flex-start;
    gap: 15px;
    pointer-events: none;
  }
  .deck-info select {
    pointer-events: auto;
    font-size: 13px;
    border: 1px solid #fff3;
    background: #13212c;
    border-radius: 8px;
    padding: 7px;
  }
  .deck-info div {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 13px;
    color: #c7d7e3;
    font-size: 10px;
  }
  .deck-info span {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .deck-info i {
    height: 8px;
    width: 8px;
    border-radius: 50%;
    background: #61bcb3;
  }
  .deck-info .map {
    background: #7897cf;
  }
  .deck-info .plan {
    background: #b89c6b;
  }
  .deck-info .inferred {
    background: #956f95;
  }
  @media (max-width: 1190px) {
    .deck-info div {
      display: none;
    }
    .deck-info {
      top: 68px;
      left: 12px;
    }
  }
  @media (max-width: 950px) {
    .deck-info {
      top: 55px;
    }
    .deck-info select {
      font-size: 12px;
      padding: 4px;
    }
  }
</style>
