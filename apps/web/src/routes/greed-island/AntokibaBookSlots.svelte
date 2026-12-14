<script lang="ts">
  import type { CalendarContest } from './course'
  import { prizeCards } from './prizeCards'

  let {
    rewards,
    swordOwned,
    paladinNecklaceMaterialized,
    onMaterializeNecklace,
  }: {
    rewards: Record<CalendarContest, boolean>
    swordOwned: boolean
    paladinNecklaceMaterialized: boolean
    onMaterializeNecklace: () => void
  } = $props()
</script>

{#each prizeCards as card (card.contest)}
  {@const owned = card.contest === 'september' ? swordOwned : rewards[card.contest]}
  {@const materialized = card.contest === 'january' && paladinNecklaceMaterialized}
  {#if (owned && !materialized) || card.contest === 'september'}
    <div class="island-slot" class:island-owned={owned}>
      <span>Nº {card.code}</span>
      <strong>{owned ? card.name : 'Emplacement libre'}</strong>
      {#if card.contest === 'january'}
        <button class="island-quiet" onclick={onMaterializeNecklace}>
          Matérialiser le Collier du Paladin (Gain)
        </button>
      {/if}
    </div>
  {/if}
{/each}
