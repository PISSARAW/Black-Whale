<script lang="ts">
  import { locale, t } from '$lib/i18n'
  import type { BodyZone, CombatState } from '$lib/combat/types'
  import type { AuraReading } from '$lib/combat/perception'
  import { guardArrow } from '$lib/arena/duel/timing'
  let {
    state,
    visible,
    near,
    aimed,
    reading,
    guardKey,
    lightKey,
  }: {
    state: CombatState
    visible: boolean
    near: boolean
    aimed: BodyZone
    reading: AuraReading | null
    guardKey: string
    lightKey: string
  } = $props()
  const fr = $derived($locale === 'fr')
  const event = $derived(state.lastEvent)
  const parry = $derived(
    event?.attacker === 'opponent' && event.parried && state.clock - event.at < 0.56,
  )
  const guarding = $derived(state.player.guardWindow > 0)
  const guard = $derived(state.player.ryuShift?.guard ?? state.player.guard)
  const threat = $derived(reading?.intentZone ?? reading?.koZone)
  const charge = $derived(
    reading?.intentZone
      ? (reading.intentRemaining ?? 0) / 0.62
      : (state.opponent.ko?.remaining ?? 0) / 0.8,
  )
</script>

<div
  class="reticle"
  class:near
  class:locked={near}
  class:warning={visible && !!threat}
  class:parry={visible && parry}
>
  <svg aria-hidden="true" viewBox="-25 -25 50 50">
    <path d="M-5 0 0-5 5 0 0 5Z" fill="none" stroke="currentColor" stroke-width="1.8" />
    {#if near || (visible && threat)}
      {#each [0, 90, 180, 270] as angle (angle)}
        <path
          transform={'rotate(' + angle + ')'}
          d="M-8 -15 0 -18 8 -15 0 -21Z"
          fill="currentColor"
        />
      {/each}
    {/if}
  </svg>
  {#if near && !threat}<b>{$t.arena.zone[aimed]}</b>{/if}
</div>
{#if visible}
  <div class="cue" class:parry class:threat={threat && !parry} role="status">
    {#if parry}
      <small>{fr ? 'Parade parfaite' : 'Perfect parry'}</small>
      <strong><kbd class="keyboard">{lightKey}</kbd> {fr ? 'Riposte' : 'Counter'}</strong>
    {:else if threat}
      <small>{reading?.intentZone ? $t.arena.ui.intentRead : $t.arena.ui.koRead}</small>
      <strong
        ><kbd>{guardArrow[threat]} <span class="keyboard">+ {guardKey}</span></kbd>
        {$t.arena.zone[threat]}</strong
      >
      <i style:transform={'scaleX(' + Math.min(1, Math.max(0, 1 - charge)) + ')'}></i>
    {:else if guarding}
      <small>{fr ? 'Garde · Ryu' : 'Ryu guard'}</small>
      <strong>{guardArrow[guard]} {$t.arena.zone[guard]}</strong>
    {/if}
  </div>
{/if}

<style>
  .reticle.reticle {
    width: 38px;
    height: 38px;
    border: 0;
    box-shadow: none;
    background: none;
    transform: translate(-50%, -50%);
    color: #fff9dd;
    filter: drop-shadow(0 1px 2px #0e0908);
  }
  .reticle.locked {
    color: #ffd778;
  }
  .reticle.warning {
    color: #ff8268;
  }
  .reticle.parry {
    color: #99edff;
  }
  .reticle b {
    position: absolute;
    top: 100%;
    left: 50%;
    transform: translateX(-50%);
    white-space: nowrap;
    letter-spacing: 0.11em;
    text-transform: uppercase;
    font: 700 10px var(--font-mono);
  }
  .cue {
    --ink: #ffdda0;
    position: absolute;
    top: 23%;
    left: 50%;
    z-index: 11;
    transform: translateX(-50%);
    text-align: center;
    pointer-events: none;
    color: var(--ink);
    text-shadow: 0 2px 3px #160c00;
    text-transform: uppercase;
    background: linear-gradient(90deg, transparent, #040912e3 25% 75%, transparent);
    padding: 5px 48px;
    white-space: nowrap;
  }
  .cue:empty {
    display: none;
  }
  .cue.threat {
    --ink: #ffb29c;
  }
  .cue.parry {
    --ink: #9df2ff;
  }
  .cue small {
    display: block;
    font: 600 10px var(--font-mono);
    letter-spacing: 0.2em;
  }
  .cue strong {
    display: block;
    font: italic 700 22px var(--font-condensed);
    color: #fff7e2;
  }
  .cue kbd {
    font: 600 15px var(--font-mono);
    color: var(--ink);
  }
  .cue i {
    position: absolute;
    bottom: 0;
    left: 15%;
    width: 70%;
    height: 2px;
    background: var(--ink);
    box-shadow: 0 0 8px var(--ink);
  }
  @media (pointer: coarse) {
    .keyboard {
      display: none;
    }
  }
  @media (max-width: 739px) {
    .cue {
      top: 26%;
      padding: 5px 20px;
    }
    .cue strong {
      font-size: 18px;
    }
  }
</style>
