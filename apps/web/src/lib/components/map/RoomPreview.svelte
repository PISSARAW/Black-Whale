<script lang="ts">
  import type { RoutePlace } from '$lib/shipRoutes'
  import { locale } from '$lib/i18n'
  import { previewSpaces, roomModel } from './roomModel'
  import ShipIcon from '../ship/ShipIcon.svelte'

  let { rooms, photo, name }: { rooms: RoutePlace[]; photo?: string; name: string } = $props()
  let fr = $derived($locale === 'fr')
  let spaces = $derived(previewSpaces(rooms))
  let angle = $state(32)
  let selected = $state(0)
  let showModel = $state(false)
  let model = $derived(showModel ? roomModel(spaces, angle) : null)
  let rotation = $derived(fr ? 'Rotation de la maquette' : 'Rotate model')
  let preview = $derived(fr ? 'Aperçu 3D' : '3D preview')
  let drag: { x: number; angle: number } | undefined
  function rotate(event: PointerEvent) {
    if (drag) angle = Math.round(drag.angle + event.clientX - drag.x + 720) % 360
  }
</script>

{#if photo || spaces.length}
  <div class="preview">
    {#if model}
      <div
        class="model"
        role="slider"
        aria-label={rotation}
        aria-valuenow={angle}
        aria-valuemin={0}
        aria-valuemax={360}
        tabindex="0"
        onkeydown={(e) => {
          if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return
          e.stopPropagation()
          e.preventDefault()
          angle = (angle + (e.key === 'ArrowRight' ? 15 : 345)) % 360
        }}
        onpointerdown={(e) => {
          drag = { x: e.clientX, angle }
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onpointermove={rotate}
        onlostpointercapture={() => (drag = undefined)}
      >
        <svg viewBox="0 0 320 200" aria-hidden="true">
          {#each model.floors as points, i (i)}
            <polygon {points} fill={selected === i ? '#ad8340' : '#1e4046'} stroke="#bfd9d9" />
          {/each}
          {#each model.walls as face, i (i)}
            <polygon
              points={face.points}
              fill={face.index === selected ? '#ecbf63' : '#73b5be'}
              fill-opacity=".26"
              stroke={face.index === selected ? '#ffde88' : '#8fc2c8'}
              stroke-width=".7"
            />
          {/each}
        </svg>
      </div>
      <input type="range" min="0" max="360" bind:value={angle} aria-label={rotation} />
      {#if spaces.length > 1}
        <select
          bind:value={selected}
          aria-label={fr ? 'Pièce en surbrillance' : 'Highlighted room'}
        >
          {#each spaces as space, i (space.space)}
            <option value={i}>{fr ? space.nameFr : space.name}</option>
          {/each}
        </select>
      {/if}
    {:else if photo}
      <img src={photo} alt={name} width="640" height="360" decoding="async" />
    {/if}
    {#if spaces.length && (photo || !model)}
      <button class:photo={photo && !model} onclick={() => (showModel = !showModel)}>
        <ShipIcon name="object" />{model ? 'Photo' : preview}
      </button>
    {/if}
  </div>
{/if}

<style>
  .preview {
    position: relative;
    flex: none;
    margin-bottom: 0.75rem;
    overflow: hidden;
    border-radius: 0.75rem;
    background: var(--surface-deep);
  }
  .model {
    display: block;
    width: 100%;
    cursor: grab;
    touch-action: none;
    background: radial-gradient(ellipse, #16373c, transparent 70%);
  }
  .model:active {
    cursor: grabbing;
  }
  .model:focus-visible {
    outline: 1px solid var(--accent-gold);
    outline-offset: -1px;
  }
  img,
  svg {
    display: block;
    width: 100%;
    height: auto;
  }
  button {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.45rem;
    min-height: 44px;
    width: 100%;
    border: 1px solid var(--line);
    border-radius: 0.7rem;
    background: var(--surface-void);
    cursor: pointer;
    color: var(--text-primary);
    font-size: 0.76rem;
  }
  button.photo {
    position: absolute;
    bottom: 0.6rem;
    left: 0.6rem;
    padding: 0 0.9rem;
    width: auto;
    border-radius: 2rem;
    background: #081013db;
  }
  button:hover {
    color: var(--accent-gold-bright);
  }
  input,
  select {
    display: block;
    width: calc(100% - 1.4rem);
    margin: 0.5rem auto;
    accent-color: var(--accent-gold);
    cursor: pointer;
  }
  select {
    min-height: 40px;
    padding: 0.3rem;
    color: var(--text-primary);
    background: var(--surface-panel);
    border: 1px solid var(--line);
    border-radius: 0.45rem;
    font-size: 0.78rem;
  }
</style>
