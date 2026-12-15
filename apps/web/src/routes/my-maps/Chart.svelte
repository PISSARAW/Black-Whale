<script lang="ts">
  import { MAP_ASSETS } from '$lib/map/mapAssetRegistry'
  import { colors, segments, type Plan, type Deck } from './atlas'
  export let plan: Plan
  export let deck: Deck
  export let fr: boolean
  export let selected: number
  export let place: (x: number, y: number) => void
  export let pick: (index: number) => void
  export let masked: boolean
  let zoom = 1
  let surface: HTMLButtonElement
  $: visible = plan.pins
    .map((pin, index) => ({ pin, index }))
    .filter((row) => row.pin.deck === deck)
  function position(event: MouseEvent) {
    const box = surface.getBoundingClientRect()
    if (event.detail === 0) return place(500, 300)
    place(
      Math.round(((event.clientX - box.left) * 1000) / box.width),
      Math.round(((event.clientY - box.top) * 600) / box.height),
    )
  }
</script>

<div class="viewport">
  <div class="paper" style:width={zoom * 100 + '%'}>
    <div class="underlay" inert class:masked><svelte:component this={MAP_ASSETS[deck]} /></div>
    <button
      class="surface"
      bind:this={surface}
      aria-label={fr ? 'Placer un repère' : 'Place a pin'}
      on:click={position}
    ></button>
    {#if plan.route}
      <svg viewBox="0 0 1000 600" aria-hidden="true">
        {#each segments(plan.pins, deck) as segment (segment.i)}
          <line
            x1={segment.p.x}
            y1={segment.p.y}
            x2={segment.next.x}
            y2={segment.next.y}
            stroke="#fbe8ab"
            stroke-width="4"
            stroke-dasharray="9 6"
          />
        {/each}
      </svg>
    {/if}
    {#each visible as row (row.index)}
      <button
        class="pin"
        class:chosen={selected === row.index}
        style:left={row.pin.x / 10 + '%'}
        style:top={row.pin.y / 6 + '%'}
        style:background={colors[row.pin.color]}
        title={row.pin.label}
        on:click={() => pick(row.index)}>{row.index + 1}</button
      >
    {/each}
  </div>
</div>
<div class="zoom">
  <button disabled={zoom === 1} on:click={() => zoom--} aria-label="Zoom −">−</button>
  <button on:click={() => (zoom = 1)}>{zoom * 100}%</button>
  <button disabled={zoom === 4} on:click={() => zoom++} aria-label="Zoom +">+</button>
</div>

<style>
  .viewport {
    overflow: auto;
    max-height: 68vh;
    border: 1px solid var(--line-default);
    border-radius: 0.85rem;
    background: radial-gradient(ellipse, #16303b, #080f14);
  }
  .paper {
    position: relative;
    aspect-ratio: 5/3;
    margin: 18px auto;
  }
  .underlay,
  .surface,
  svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .underlay,
  svg {
    pointer-events: none;
  }
  .masked :global(text) {
    display: none;
  }
  .surface {
    cursor: crosshair;
    background: none;
    border: 0;
    padding: 0;
  }
  .pin {
    position: absolute;
    transform: translate(-50%, -50%);
    border-radius: 50%;
    border: 2px solid #071115;
    box-shadow: 0 2px 6px #000b;
    font-weight: 800;
    font-size: 13px;
    width: 28px;
    height: 28px;
    color: #0b1520;
  }
  .chosen {
    outline: 2px solid white;
    outline-offset: 2px;
    z-index: 2;
  }
  .zoom {
    display: flex;
    justify-content: center;
    margin: 0.45rem 0;
  }
  .zoom button {
    padding: 0.5rem 0.85rem;
  }
  button {
    cursor: pointer;
  }
  button:disabled {
    opacity: 0.45;
  }
</style>
