<script lang="ts">
  import { t } from '$lib/i18n'
  import { auraPercent } from '$lib/arena/controls'
  import type { FighterState } from '$lib/combat/types'
  import type { AuraReading } from '$lib/combat/perception'
  let {
    expanded,
    opponent,
    opponentDisplayName,
    reading,
    gyo,
    hideOpponentIntent,
  }: {
    expanded: boolean
    opponent: FighterState
    opponentDisplayName: string
    reading: AuraReading
    gyo: boolean
    hideOpponentIntent: boolean
  } = $props()
</script>

<article class="status-card opponent-card" class:expanded class:bound={opponent.bound > 0}>
  <header>
    <strong>{opponentDisplayName}</strong>
    <span>{reading.concealed ? $t.arena.state.concealed : $t.arena.mode[opponent.mode]}</span>
  </header>
  <div class="meter enemy" class:veiled={!gyo}>
    <i style:width={`${gyo ? auraPercent(opponent.aura, opponent.capacity) : 0}%`}></i>
  </div>
  <p>
    {#if gyo}{$t.arena.aura} · {Math.ceil(opponent.aura)}{:else}—{/if}
  </p>
  <div class="tags">
    {#if reading.guard}<span>Gyo · {$t.arena.zone[reading.guard]}</span>{/if}
    {#if reading.ken}<span>{$t.arena.state.ken}</span>{/if}
    {#if reading.koZone}<span>{$t.arena.state.ko} · {$t.arena.zone[reading.koZone]}</span>{/if}
    {#if reading.intentZone && !hideOpponentIntent}
      <span class="threat-tag">
        {$t.arena.ui.attack} · {$t.arena.zone[reading.intentZone]}
      </span>
    {/if}
  </div>
</article>

<style>
  .opponent-card:not(.expanded) {
    right: clamp(11.25rem, 13vw, 14rem);
    width: min(28rem, calc(50% - 17rem));
  }
  .opponent-card .meter.veiled {
    background: repeating-linear-gradient(-55deg, #d07776aa 0px 3px, #431b2c77 3px 6px);
  }
  @media (max-width: 900px) {
    .opponent-card:not(.expanded) {
      right: 5rem;
      width: calc(50% - 9rem);
    }
    .opponent-card:not(.expanded) header span {
      display: none;
    }
  }
  @media (max-width: 579px) {
    .opponent-card:not(.expanded) {
      right: 3.85rem;
      width: calc(50% - 7.1rem);
    }
    .opponent-card:not(.expanded) strong {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }
</style>
