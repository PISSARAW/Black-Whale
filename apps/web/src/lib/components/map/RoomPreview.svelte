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
  let model = $derived(roomModel(spaces, angle))
  let showPhoto = $state(false)
  const hatch = $props.id()
  let drawing = $derived(fr ? 'Coupe du lieu' : 'Cutaway view')
  let rotation = $derived(fr ? 'Rotation de la maquette' : 'Rotate model')
  let preview = $derived(fr ? 'Aperçu 3D' : '3D preview')
  let drag: { x: number; angle: number } | undefined
  function rotate(event: PointerEvent) {
    if (drag) angle = Math.round(drag.angle + event.clientX - drag.x + 720) % 360
  }
</script>

{#if photo || spaces.length}
  <div class="preview">
    {#if model && showModel}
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
    {:else if model && !showPhoto}
      <svg class="plate" role="img" aria-label={drawing + ' · ' + name} viewBox="0 0 320 200">
        <defs>
          <pattern
            id={hatch}
            width="3"
            height="3"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(32)"
          >
            <path d="M0 0V3" stroke="#28434a" stroke-width="1.2" />
          </pattern>
        </defs>
        <g stroke="#183640" stroke-linejoin="round">
          {#each model.floors as points, i (i)}
            <polygon
              {points}
              transform="translate(0 5)"
              fill={'url(#' + hatch + ')'}
              stroke="none"
            />
            <polygon {points} fill={selected === i ? '#e5c181' : '#c7d7d1'} stroke-width="1.6" />
          {/each}
          {#each model.walls as face, i (i)}
            <polygon points={face.points} fill="#fbf6e8" fill-opacity="0.62" stroke-width="0.95" />
            {#if face.depth > 0}
              <polygon
                points={face.points}
                fill={'url(#' + hatch + ')'}
                opacity=".55"
                stroke="none"
              />
            {/if}
          {/each}
        </g>
      </svg>
    {:else if photo}
      <img src={photo} alt={name} width="640" height="360" decoding="async" />
    {/if}
    {#if model}
      <div class="views">
        <button
          aria-pressed={showModel}
          onclick={() => {
            showPhoto = false
            showModel = !showModel
          }}
        >
          <ShipIcon name="object" />{showModel ? drawing : preview}
        </button>
        {#if photo}
          <button
            aria-pressed={showPhoto}
            onclick={() => {
              showModel = false
              showPhoto = !showPhoto
            }}
          >
            {showPhoto ? drawing : fr ? 'Vue intérieure' : 'Interior view'}
          </button>
        {/if}
      </div>
    {/if}
  </div>
{/if}

<style>
  .preview {
    position: relative;
    flex: none;
    margin: 0;
    overflow: hidden;
    border-radius: 0.3rem;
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
  .plate {
    background: #f1eddf;
    max-height: 190px;
  }
  .views {
    display: flex;
    align-items: center;
    justify-content: space-evenly;
  }
  button {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.45rem;
    min-height: 44px;
    border: 0;
    background: none;
    cursor: pointer;
    color: var(--text-secondary);
    font-size: 0.83rem;
  }
  button[aria-pressed='true'],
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
