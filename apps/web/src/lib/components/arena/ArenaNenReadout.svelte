<script lang="ts">
  import { locale, t } from '$lib/i18n'
  import type { BodyZone, FighterState } from '$lib/combat/types'
  import { clashAuraFlow } from '$lib/combat/clashNen'
  import {
    activePrinciples,
    focusPrinciple,
    signature,
    tacticalHint,
  } from '$lib/arena/nenPerception'
  import { commandLabel, type CommandAnimation } from '$lib/arena/nenCommands'
  let {
    note,
    player,
    command,
    guard,
    clash,
    sequence,
  }: {
    note?: string[] | null
    player: FighterState
    command: CommandAnimation | null
    guard: BodyZone | null
    sequence: number
    clash: boolean
  } = $props()
  const active = $derived(activePrinciples(player))
  const focus = $derived(focusPrinciple(active, command))
  const mark = $derived(signature(focus))
  const flow = $derived(clashAuraFlow(player))
  const french = $derived($locale === 'fr')
  const hint = $derived(tacticalHint(player, focus, french))
</script>

{#key sequence}
  {#if command}
    <div class="command-fx {command}" aria-hidden="true">
      <i class="command-ring"></i>
      <i class="command-core"></i>
      <b
        >{commandLabel(
          command,
          $t.arena.zone,
          player.ryuShift?.attackShare ?? player.attackShare,
        )}</b
      >
    </div>
  {/if}
{/key}

<aside
  class="nen-readout"
  data-nen-focus={focus}
  style:--aura={mark.colour}
  style:--cycle={mark.seconds + 's'}
  aria-label={$t.arena.aura}
>
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={mark.path} /></svg>
  <div>
    <div class="line">
      {#each active as id (id)}
        <span class:focus={focus === id}>{id}</span>
      {/each}
      {#if clash}<b class:drain={flow < 0}>{flow > 0 ? '+' : ''}{Number(flow.toFixed(1))}/s</b>{/if}
    </div>
    <div class="detail">
      {#if note}<strong role="status">{note[french ? 0 : 1]}</strong>
      {:else if player.ko}
        {$t.arena.zone[player.ko.zone]} · {player.ko.remaining.toFixed(1)} s · {hint}
      {:else if focus === 'gyo' && guard}
        {french ? 'Garde adverse' : 'Enemy guard'} · {$t.arena.zone[guard]}
      {:else if focus === 'ryu'}
        {hint} · {$t.arena.zone[player.ryuShift?.guard ?? player.guard]}
      {:else}
        {hint}
      {/if}
    </div>
  </div>
</aside>

<style>
  .nen-readout {
    position: absolute;
    pointer-events: none;
    z-index: 8;
    left: clamp(1rem, 4vw, 4rem);
    top: 8.75rem;
    display: flex;
    align-items: center;
    gap: 0.6rem;
    padding: 0.48rem 0.7rem;
    border-left: 2px solid var(--aura);
    background: linear-gradient(100deg, #050c12f2, #091118d9);
    color: #edf5f7;
    font:
      600 0.72rem/1.35 system-ui,
      sans-serif;
    max-width: calc(100% - 1rem);
  }
  svg {
    width: 1.55rem;
    flex: none;
    fill: none;
    stroke: color-mix(in srgb, var(--aura) 60%, white);
    stroke-linejoin: round;
    stroke-linecap: round;
    stroke-width: 1.65;
  }
  .line {
    display: flex;
    gap: 0.45rem;
    align-items: center;
    flex-wrap: wrap;
  }
  span {
    text-transform: uppercase;
    font-size: 0.65rem;
    letter-spacing: 0.05em;
    color: #a6bbc9;
  }
  .focus {
    color: color-mix(in srgb, var(--aura) 55%, white);
  }
  b {
    margin-left: auto;
    color: #8ce4c7;
    font-variant-numeric: tabular-nums;
  }
  b.drain {
    color: #ffd48c;
  }
  .detail {
    font-weight: 450;
    font-variant-numeric: tabular-nums;
  }
  @media (prefers-reduced-motion: no-preference) {
    svg {
      animation: pulse var(--cycle) ease-in-out infinite alternate;
    }
  }
  @keyframes pulse {
    from {
      opacity: 0.72;
    }
    to {
      opacity: 1;
    }
  }
  @media (max-width: 800px) {
    .nen-readout {
      top: auto;
      bottom: calc(15.85rem + env(safe-area-inset-bottom));
      left: 8.5rem;
      right: 0.5rem;
      padding: 0.3rem 0.55rem;
    }
  }
  @media (max-height: 580px) {
    .nen-readout {
      top: 6.7rem;
      right: auto;
      bottom: auto;
      left: 50%;
      transform: translateX(-50%);
    }
    .detail:not(:has(strong)) {
      display: none;
    }
  }
</style>
