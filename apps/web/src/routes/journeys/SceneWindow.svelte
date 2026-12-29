<script lang="ts">
  import { base } from '$app/paths'
  import { locale } from '$lib/i18n'
  import type { Mode, Stage } from './journeyReader'
  import SceneMap from './SceneMap.svelte'
  import SceneThree from './SceneThree.svelte'
  import Departure from './Departure.svelte'
  let {
    stage,
    stages,
    portrait,
    mode,
    switchTo,
    jump,
    expand,
    pause,
    large = false,
  }: {
    stage: Stage
    stages: Stage[]
    portrait?: string
    mode: Mode
    switchTo: (m: Mode) => void
    jump: (i: number) => void
    expand: () => void
    pause: () => void
    large?: boolean
  } = $props()
  let fr = $derived($locale === 'fr')
  let yaw = $state(0)
  let departure = $derived(stage.lens.space === 'kakin-departure-festival')
  let zoom = $derived((fr ? 'Agrandir la vue' : 'Enlarge view') + ' · ' + stage.title)
</script>

<div class="viewport" class:large data-mode={mode}>
  {#if mode === 'scene'}
    {#if large}
      <img class="still" src={base + stage.photo} alt={stage.title} />
    {:else}
      <button class="frame" aria-label={zoom} onclick={expand}
        ><img
          src={base + stage.photo}
          alt={stage.title}
          width="896"
          height="504"
          fetchpriority="high"
        /></button
      >
    {/if}
  {:else if mode === 'map'}
    {#if departure}
      <Departure mini={false} {jump} />
    {:else}
      <SceneMap {stage} {stages} {portrait} {jump} {pause} />
    {/if}
  {:else}
    <SceneThree {stage} {pause} bind:yaw />
  {/if}
  {#if mode !== 'map'}
    <button
      class="inset"
      aria-label={fr ? 'Afficher la carte de la scène' : 'Show scene map'}
      onclick={() => switchTo('map')}
    >
      {#if departure}<Departure mini />{:else}
        <SceneMap {stage} {stages} mini yaw={mode === '3d' ? yaw : 0} />
      {/if}
    </button>
  {/if}
  {#if !large}
    <button
      class="expand"
      tabindex={mode === 'scene' ? -1 : 0}
      aria-hidden={mode === 'scene'}
      aria-label={zoom}
      onclick={expand}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.7"
        aria-hidden="true"
      >
        <path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6" />
      </svg>
    </button>
  {/if}
</div>

<style>
  .viewport {
    position: relative;
    overflow: hidden;
    border-radius: 0.35rem;
    background: #0b1b22;
    aspect-ratio: 1.75;
    isolation: isolate;
    width: 100%;
  }
  .viewport.large {
    aspect-ratio: auto;
    flex: 1;
    min-height: 0;
    border-radius: 0;
  }
  .viewport .frame,
  .viewport .frame img,
  .viewport .still {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .viewport .still {
    object-fit: contain;
  }
  .viewport .frame {
    cursor: zoom-in;
  }
  .viewport .inset,
  .viewport .expand {
    position: absolute;
    bottom: 10px;
    display: grid;
    place-items: center;
    overflow: hidden;
    border-radius: 5px;
    color: #faf8ec;
    background: #061118cf;
    box-shadow: 0 1px 5px #03060770;
  }
  .viewport .inset {
    left: 10px;
    width: clamp(74px, 23%, 130px);
    aspect-ratio: 1.7;
    border: 1.5px solid #d5dfd9b8;
  }
  .viewport .expand {
    right: 10px;
    width: 36px;
    height: 36px;
  }
  .viewport .expand svg {
    width: 20px;
    height: 20px;
  }
  .viewport .inset:hover {
    border-color: var(--accent-gold-bright);
  }
  @media (min-width: 941px) and (max-width: 1160px) {
    .viewport:not(.large) {
      aspect-ratio: 1.44;
    }
  }
  @media (max-width: 940px) {
    .viewport:not(.large) {
      aspect-ratio: 1.8;
    }
  }
</style>
