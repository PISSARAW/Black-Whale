<script lang="ts">
  import { dialogTrigger } from '$lib/components/navigationDialog'
  import { VISIT_MODES, type VisitMode } from '$lib/tour/visitPreferences.svelte'
  import type { VisitWalk } from '$lib/tour/visitWalk.svelte'
  import { visitWords as words } from '$lib/tour/visitWords'
  import { tourWords } from '$lib/tour/workspaceWords'
  import { walkWords } from '$lib/tour/walkWords'
  import VisitWelcome from './VisitWelcome.svelte'
  import { reducedMotion, comfort } from '$lib/tour/comfort'
  import WalkIcon from './WalkIcon.svelte'

  let { walk }: { walk: VisitWalk } = $props()
  const prefs = $derived(walk.prefs)
  let modal: HTMLDialogElement
  const arrowText = $derived(walk.showArrows ? $words.hide : $words.show)
  function show() {
    prefs.first = false
    walk.cinema.pause()
    document.exitPointerLock?.()
    walk.cancel()
    modal.showModal()
  }
  function choose(mode: VisitMode) {
    prefs.first = false
    prefs.mode = mode
    walk.cinema.restart()
    walk.cinema.playing = mode === 'cinema' && !$reducedMotion && !$comfort.jumpOnly
    if (mode === 'minimal' || mode === 'cinema') prefs.split = false
    walk.cancel()
    if (modal.open) modal.close()
  }
</script>

{#if prefs.first}
  <VisitWelcome {choose} close={() => (prefs.first = false)} />
{/if}
<div class="mode-pick">
  <button
    class="choose"
    onclick={dialogTrigger(show)}
    aria-haspopup="dialog"
    aria-label={$words.title + ' · ' + $words[prefs.mode]}
    title={$words.title}
  >
    <WalkIcon name={prefs.mode} /><span>{$words[prefs.mode]}</span><WalkIcon name="down" />
  </button>
  <button
    class="arrow-toggle"
    aria-pressed={walk.showArrows}
    aria-label={arrowText}
    title={arrowText}
    onclick={() => (walk.showArrows = !walk.showArrows)}
  >
    <WalkIcon name={walk.showArrows ? 'arrows' : 'hidden'} />
  </button>
</div>

<dialog
  bind:this={modal}
  class="visit-picker"
  aria-label={$words.title}
  data-hatsu-pass
  onkeydown={(e) => e.stopPropagation()}
  onclick={(e) => {
    if (e.target === modal) modal.close()
  }}
>
  <section>
    <header>
      <h2>{$words.title}</h2>
      <button onclick={() => modal.close()} aria-label={$tourWords.close}
        ><WalkIcon name="close" /></button
      >
    </header>
    <div class="modes">
      {#each VISIT_MODES as mode (mode)}
        <button
          class="mode"
          aria-label={$words[mode]}
          aria-pressed={prefs.mode === mode}
          onclick={() => choose(mode)}
        >
          <span class="icon"><WalkIcon name={mode} /></span>
          <span><strong>{$words[mode]}</strong><small>{$words.descriptions[mode]}</small></span>
          {#if prefs.mode === mode}<WalkIcon name="check" />{/if}
        </button>
      {/each}
    </div>
    <div class="settings">
      <label>{$walkWords.exits}<input type="checkbox" bind:checked={walk.showArrows} /></label>
      <label>{$words.labels}<input type="checkbox" bind:checked={prefs.labels} /></label>
      <label>{$words.idle}<input type="checkbox" bind:checked={prefs.autoHide} /></label>
      <label>{$words.split}<input type="checkbox" bind:checked={prefs.split} /></label>
      <div class="zoom">
        <span>{$words.zoom}</span>
        <button
          aria-label={$tourWords.zoomOut}
          disabled={walk.lens.zoom <= 1}
          onclick={() => walk.lens.scale(0.8)}>−</button
        >
        <button aria-label={$words.reset} onclick={() => (walk.lens.zoom = 1)}
          >{Math.round(walk.lens.zoom * 100)} %</button
        >
        <button
          aria-label={$tourWords.zoomIn}
          disabled={walk.lens.zoom >= 3.5}
          onclick={() => walk.lens.scale(1.25)}>+</button
        >
      </div>
    </div>
    <button class="done" onclick={() => modal.close()}>{$words.done}</button>
  </section>
</dialog>

<style>
  .mode-pick,
  .choose,
  button,
  header,
  label,
  .zoom,
  .icon {
    display: flex;
    align-items: center;
  }
  .mode-pick,
  dialog {
    pointer-events: auto;
    background: #101519f5;
    border: 1px solid #ffffff27;
    color: #fff9ed;
    border-radius: 15px;
    box-shadow: 0 6px 26px #0005;
  }
  .mode-pick {
    padding: 3px;
    white-space: nowrap;
    align-self: start;
  }
  button {
    cursor: pointer;
    min-height: 44px;
    min-width: 44px;
    justify-content: center;
    border-radius: 11px;
    font-size: 14px;
  }
  button:focus-visible,
  input:focus-visible {
    outline: 2px solid #f5d178;
    outline-offset: 1px;
  }
  button:hover {
    background: #ffffff13;
  }
  .choose {
    padding: 0 9px;
    gap: 8px;
    font-weight: 600;
  }
  .choose :global(svg:first-child),
  .arrow-toggle[aria-pressed='true'] {
    color: #ffda80;
  }
  .choose :global(svg:last-child) {
    width: 14px;
  }
  .arrow-toggle {
    border-inline-start: 1px solid #ffffff25;
    border-start-start-radius: 0;
    border-end-start-radius: 0;
  }
  dialog {
    position: fixed;
    inset: 0;
    margin: auto;
    padding: 0;
    width: min(430px, calc(100vw - 24px));
    max-width: none;
    max-height: calc(100dvh - 26px - env(safe-area-inset-top) - env(safe-area-inset-bottom));
    overflow-y: auto;
    overscroll-behavior: contain;
    background: #12181c;
    box-shadow: 0 16px 70px #000a;
    border-radius: 22px;
  }
  dialog::backdrop {
    background: #04070988;
    backdrop-filter: blur(4px);
  }
  section {
    padding: 0 16px 16px;
  }
  header {
    position: sticky;
    top: 0;
    z-index: 2;
    justify-content: space-between;
    padding: 10px 0;
    background: #12181c;
  }
  h2 {
    font-size: 21px;
    font-weight: 600;
    letter-spacing: -0.4px;
    margin: 0 5px;
  }
  .modes {
    display: grid;
    gap: 6px;
  }
  .mode {
    display: grid;
    grid-template-columns: 36px 1fr 20px;
    gap: 10px;
    text-align: start;
    padding: 10px;
    border: 1px solid #ffffff1a;
    background: #ffffff04;
  }
  .mode[aria-pressed='true'] {
    color: #ffdb8d;
    border-color: #e6c3769c;
    background: #f8cf7014;
  }
  .icon {
    justify-content: center;
    background: #ffffff0d;
    width: 36px;
    height: 36px;
    border-radius: 50%;
  }
  strong,
  small {
    display: block;
  }
  strong {
    font-size: 15px;
    line-height: 1.3;
  }
  small {
    color: #c1cacd;
    line-height: 1.35;
    font-size: 12px;
    margin-top: 3px;
    text-wrap: pretty;
  }
  .settings {
    padding: 8px 4px 12px;
  }
  label,
  .zoom {
    min-height: 44px;
    gap: 8px;
    font-size: 14px;
    border-bottom: 1px solid #ffffff14;
    cursor: pointer;
    justify-content: space-between;
  }
  input {
    appearance: none;
    cursor: pointer;
    flex: none;
    width: 40px;
    height: 23px;
    background: #465057;
    border-radius: 20px;
    padding: 3px;
  }
  input::before {
    display: block;
    content: '';
    border-radius: 50%;
    background: #fff;
    width: 17px;
    height: 17px;
  }
  input:checked {
    background: #f6d180;
  }
  input:checked::before {
    margin-inline-start: auto;
    background: #24211a;
  }
  .zoom {
    cursor: default;
    border: 0;
    gap: 2px;
    padding-top: 4px;
  }
  .zoom span {
    margin-inline-end: auto;
  }
  .zoom button {
    background: #ffffff0b;
    padding: 0 9px;
    font-size: 17px;
  }
  .zoom button:nth-of-type(2) {
    font-size: 13px;
    font-variant-numeric: tabular-nums;
  }
  .zoom button:disabled {
    opacity: 0.42;
  }
  .done {
    width: 100%;
    background: #f4d38b;
    color: #1b1710;
    font-weight: 650;
  }
  @media (max-width: 1100px) {
    .choose {
      font-size: 13px;
      gap: 5px;
    }
  }
  @media (max-width: 660px) {
    .mode-pick {
      min-width: 0;
      padding: 0;
      border-radius: 14px;
    }
    .choose {
      min-width: 0;
      font-size: 12px;
      padding: 0 8px;
      gap: 4px;
      max-width: 122px;
    }
    .choose span {
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .choose :global(svg:first-child) {
      display: none;
    }
    .arrow-toggle {
      display: none;
    }
  }
  @media (max-width: 375px) {
    .choose {
      max-width: 110px;
    }
  }
  @media (max-height: 500px) {
    .mode-pick {
      position: static;
    }
    .choose {
      max-width: 130px;
    }
    .choose :global(svg:first-child) {
      display: none;
    }
    .arrow-toggle {
      display: none;
    }
    section {
      padding: 0 12px 12px;
    }
  }
  @media (max-width: 349px) {
    .choose {
      max-width: calc(100vw - 236px);
      gap: 0;
      padding: 0 4px;
    }
    .choose :global(svg:last-child) {
      display: none;
    }
  }
</style>
