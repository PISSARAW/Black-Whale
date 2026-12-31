<script lang="ts">
  import { onMount } from 'svelte'
  import type { FighterId } from '@black-whale/clash/types'
  import { fighterDefinition } from '@black-whale/clash/roster'
  import { readableRoster } from '$lib/fighting/readableRoster'
  import { page } from '$app/stores'
  import type { preview } from '$lib/arena/duel/preview'
  import FightPortrait from '$lib/components/fighting/FightPortrait.svelte'
  let {
    fighterId = $bindable(),
    opponentFighterId = $bindable(),
    fr,
  }: { fighterId: FighterId; opponentFighterId: FighterId; fr: boolean } = $props()
  let canvas = $state<HTMLCanvasElement>()
  let engine = $state.raw<ReturnType<typeof preview>>()
  let fallback = $state(false)
  const roster = $derived(readableRoster($page.data.playable?.fighters))
  onMount(() => {
    let gone = false
    void import('$lib/arena/duel/preview')
      .then(({ preview }) => {
        if (!gone && canvas) engine = preview(canvas)
      })
      .catch(() => {
        if (!gone) fallback = true
      })
    return () => {
      gone = true
      engine?.dispose()
    }
  })
  $effect(() => engine?.update(fighterId, opponentFighterId))
  function cycle(second: boolean, dir: number) {
    const at = roster.findIndex((x) => x.id === (second ? opponentFighterId : fighterId))
    const id = roster[(at + roster.length + dir) % roster.length].id
    if (second) opponentFighterId = id
    else fighterId = id
    engine?.reset()
  }
</script>

<div class="ring">
  {#if fallback}
    <div class="fallback">
      <FightPortrait id={fighterId} /><FightPortrait id={opponentFighterId} reverse />
    </div>
  {:else}
    <canvas
      bind:this={canvas}
      aria-label={fr
        ? 'Face-à-face en 3D, fais glisser pour tourner'
        : '3D face-off, drag to orbit'}
    ></canvas>
  {/if}
  <div class="lineup">
    {#each [fighterId, opponentFighterId] as id, i (i)}
      {@const who = fighterDefinition(id)}
      {@const role = i ? (fr ? 'Adversaire' : 'Opponent') : fr ? 'Ton combattant' : 'Your fighter'}
      {#if i}<em aria-hidden="true">VS</em>{/if}
      <div class:enemy={i === 1}>
        {#each [-1, 1] as dir (dir)}
          {#if dir === 1}<span><small>{role}</small>{who.name}</span>{/if}
          <button
            type="button"
            disabled={roster.length <= 1}
            onclick={() => cycle(!!i, dir)}
            aria-label={role +
              ' · ' +
              (dir < 0 ? (fr ? 'Précédent' : 'Previous') : fr ? 'Suivant' : 'Next')}
          >
            <svg
              viewBox="0 0 16 24"
              width="12"
              height="17"
              aria-hidden="true"
              style:transform={dir < 0 ? 'rotate(180deg)' : ''}
              ><path
                d="M2 2L13 12 2 22"
                fill="none"
                stroke="currentColor"
                stroke-width="2.5"
              /></svg
            >
          </button>
        {/each}
      </div>
    {/each}
  </div>
</div>

<style>
  .ring,
  .fallback,
  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .ring {
    background: linear-gradient(145deg, #071322, #3e3640 68%, #180f18);
    overflow: hidden;
  }
  canvas {
    touch-action: pan-y;
    cursor: grab;
  }
  canvas:active {
    cursor: grabbing;
  }
  .fallback {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 8% 0 8% 26%;
  }
  .ring:after {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    background:
      linear-gradient(90deg, #030711f7 0%, #050b17e8 17%, #05091685 31%, transparent 48%),
      linear-gradient(0deg, #060916f7, transparent 23%),
      radial-gradient(ellipse at 63% 51%, transparent 43%, #0606138a 92%);
  }
  .lineup {
    display: flex;
    align-items: center;
    justify-content: center;
    position: absolute;
    bottom: 4.4%;
    left: 63.2%;
    transform: translateX(-50%);
    z-index: 2;
    gap: clamp(10px, 2.4vw, 47px);
    max-width: 70%;
  }
  .lineup div {
    --shade: #96eaff;
    display: flex;
    gap: 4px;
    align-items: center;
    color: #fff4db;
  }
  .lineup .enemy {
    --shade: #ffa29f;
  }
  .lineup span {
    display: grid;
    min-width: clamp(106px, 13vw, 230px);
    text-align: center;
    font: italic 700 clamp(25px, 2.52vw, 50px)/1 var(--font-condensed);
    text-transform: uppercase;
    letter-spacing: 0.015em;
    text-shadow: 0 2px 6px #000;
  }
  .lineup small {
    font: 600 10px/1.5 var(--font-mono);
    color: var(--shade);
    letter-spacing: 0.17em;
  }
  .lineup em {
    color: #f5c780;
    font: italic 700 24px var(--font-condensed);
  }
  .lineup button {
    width: 38px;
    height: 48px;
    display: grid;
    place-items: center;
    color: #fff4dc;
    cursor: pointer;
    background: transparent;
    border: none;
  }
  .lineup button:hover,
  .lineup button:focus-visible {
    color: var(--shade);
    background: #ffffff1a;
  }
  @media (max-width: 739px) {
    .ring {
      position: relative;
      height: clamp(264px, 44dvh, 460px);
    }
    .lineup {
      left: 50%;
      bottom: 9px;
      max-width: none;
      width: 100%;
      gap: 3px;
    }
    .lineup div {
      width: 44%;
      gap: 0;
      justify-content: center;
    }
    .lineup span {
      min-width: 0;
      width: 100%;
      font-size: clamp(18px, 5.3vw, 26px);
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .lineup small {
      font-size: 8px;
      letter-spacing: 0.04em;
    }
    .lineup em {
      font-size: 17px;
    }
    .lineup button {
      width: 30px;
      flex-shrink: 0;
    }
    .ring:after {
      background:
        linear-gradient(0deg, #070e19 0%, #070d187a 13%, transparent 32%),
        linear-gradient(180deg, #040a1abd, transparent 25%);
    }
  }
</style>
