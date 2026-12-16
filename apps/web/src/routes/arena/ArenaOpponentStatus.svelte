<script lang="ts">
  import { t } from '$lib/i18n'
  import { auraPercent } from '$lib/arena/controls'
  import type { FighterState } from '$lib/combat/types'
  import type { AuraReading } from '$lib/combat/perception'
  let {
    opponent,
    opponentDisplayName,
    reading,
    gyo,
    hideOpponentIntent,
  }: {
    opponent: FighterState
    opponentDisplayName: string
    reading: AuraReading
    gyo: boolean
    hideOpponentIntent: boolean
  } = $props()
</script>

<article class="status-card opponent-card expanded" class:bound={opponent.bound > 0}>
  <header>
    <strong>{opponentDisplayName}</strong>
    <span>{reading.concealed ? $t.arena.state.concealed : $t.arena.mode[opponent.mode]}</span>
  </header>
  <div class="meter enemy">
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
