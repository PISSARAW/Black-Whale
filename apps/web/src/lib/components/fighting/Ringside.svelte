<script lang="ts">
  import { onMount } from 'svelte'
  import type { FightState } from '@black-whale/clash/types'
  import { fighterAuraColour } from '@black-whale/clash/auraColours'
  import { base } from '$app/paths'
  import FightRosterPortrait from './FightRosterPortrait.svelte'
  export let state: FightState
  export let compact = false
  let canvas: HTMLCanvasElement
  let painted = false,
    fallback = false
  const p = state.player.id,
    o = state.opponent.id
  const opening = p === 'kurapika' && o === 'hisoka'
  onMount(() => {
    let closed = false
    let dispose = () => {}
    const wait = setTimeout(() => {
      if (!painted) fallback = true
    }, 3300)
    void import('$lib/fighting/ringside')
      .then(({ ringside }) => {
        if (!closed)
          dispose = ringside({
            canvas,
            state,
            painted: () => {
              painted = true
            },
          })
      })
      .catch(() => {
        fallback = true
      })
    return () => {
      closed = true
      clearTimeout(wait)
      dispose()
    }
  })
</script>

<div
  class="ringside"
  class:compact
  style:--left={fighterAuraColour(p)}
  style:--right={fighterAuraColour(o)}
  aria-hidden="true"
>
  {#if !painted}
    <div class="standby">
      {#if opening}
        <img src="{base}/nen-academy/clash/kurapika-chain.webp" alt="" />
        <img src="{base}/nen-academy/clash/hisoka-gum.webp" alt="" />
      {:else if fallback}
        <span><FightRosterPortrait id={p} /></span><span><FightRosterPortrait id={o} /></span>
      {/if}
    </div>
  {/if}
  <canvas bind:this={canvas} class:painted></canvas>
  <div class="light"></div>
</div>

<style>
  .ringside,
  .ringside canvas,
  .standby,
  .light {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  .ringside {
    overflow: hidden;
    background: #0b1821 url('/nen-academy/clash/arena.webp') center/cover no-repeat;
  }
  canvas {
    opacity: 0;
  }
  canvas.painted {
    opacity: 1;
  }
  .compact .standby {
    left: 0;
  }
  .standby {
    display: flex;
    justify-content: center;
    align-items: end;
    left: 16%;
    background: #10223085;
  }
  .standby span {
    position: relative;
    width: 48%;
    height: 100%;
    mask-image: linear-gradient(transparent, black 25% 80%, transparent);
  }
  .standby img {
    height: 94%;
    width: 40%;
    object-fit: contain;
    object-position: center bottom;
    margin: 0 -6%;
  }
  .light {
    background:
      radial-gradient(
        ellipse at 51% 59%,
        color-mix(in srgb, var(--left) 14%, transparent),
        transparent 25%
      ),
      radial-gradient(
        ellipse at 82% 55%,
        color-mix(in srgb, var(--right) 13%, transparent),
        transparent 26%
      );
    mix-blend-mode: screen;
  }
  @media (max-width: 820px) {
    .standby {
      left: 0;
    }
    .standby img {
      width: 63%;
    }
  }
</style>
