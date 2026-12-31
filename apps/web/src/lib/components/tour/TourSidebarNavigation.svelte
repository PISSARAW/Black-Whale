<script lang="ts">
  import { dialogTrigger } from '$lib/components/navigationDialog'
  import { visitWords } from '$lib/tour/visitWords'
  import VisitModePicker from './VisitModePicker.svelte'
  import { visitWalk } from '$lib/tour/visitWalk.svelte'
  const walk = visitWalk()
  import { t } from '$lib/i18n'
  import type { Snippet } from 'svelte'
  import { tourWords } from '$lib/tour/workspaceWords'
  import { walkWords } from '$lib/tour/walkWords'
  import WalkIcon from './WalkIcon.svelte'

  interface Props {
    onOptions?: (event: MouseEvent) => void
    hasTechnique?: boolean
    immersive: boolean
    reveal: boolean
    copied: 'idle' | 'done' | 'failed'
    decks: { id: string; label: string; active: boolean }[]
    onFullscreen: () => void
    onSelectDeck: (id: string) => void
    onOpenPlan: () => void
    onOpenFinder: () => void
    onToggleReveal: () => void
    onCopy: () => void
    children?: Snippet
  }

  let props: Props = $props()
  let more = $state(false)
  let extras: HTMLDivElement
  let toggle: HTMLButtonElement
  function outside(e: PointerEvent) {
    if (!more || !(e.target instanceof Node)) return
    if (!extras.contains(e.target) && !toggle.contains(e.target)) more = false
  }
  function escape(e: KeyboardEvent) {
    if (!more || e.key !== 'Escape' || extras.querySelector('details[open]')) return
    e.preventDefault()
    more = false
    toggle.focus()
  }
  function optionsPanel(e: MouseEvent) {
    if (more) toggle.focus()
    props.onOptions?.(e)
    more = false
  }

  const full = $derived(props.immersive ? $t.tour.fullscreen.exit : $t.tour.fullscreen.enter)
  const options = $derived((props.hasTechnique ? 'Nen · ' : '') + $tourWords.options)
</script>

<svelte:document onpointerdowncapture={outside} onkeydowncapture={escape} />
<nav class="tour-toolbar" aria-label={$tourWords.navigation}>
  <div class="cluster">
    <div class="deck">
      <WalkIcon name="deck" />
      <select
        aria-label={$t.tour.decks}
        value={props.decks.find((d) => d.active)?.id ?? ''}
        onchange={(e) => props.onSelectDeck(e.currentTarget.value)}
      >
        {#each props.decks as deck (deck.id)}<option value={deck.id}>{deck.label}</option>{/each}
      </select>
    </div>
    <button
      class="plan-button"
      aria-label={$tourWords.plans}
      title={$tourWords.plans + ' (M)'}
      onclick={dialogTrigger(props.onOpenPlan)}
    >
      <WalkIcon name="plan" /><span>{$tourWords.plans}</span>
    </button>
    <button
      aria-label={$t.tour.find.open}
      title={$t.tour.find.open}
      onclick={dialogTrigger(props.onOpenFinder)}
    >
      <WalkIcon name="find" /><span>{$t.tour.find.open}</span>
    </button>
  </div>
  {#if walk}<VisitModePicker {walk} />{/if}
  <div class="cluster">
    <button
      class="more"
      bind:this={toggle}
      aria-expanded={more}
      aria-label={$visitWords.more}
      title={$visitWords.more}
      onclick={() => (more = !more)}><WalkIcon name="more" /></button
    >
    <div class="secondary" class:expanded={more} bind:this={extras}>
      {@render props.children?.()}
      <button
        aria-label={$t.tour.viewpoint.copy}
        title={$t.tour.viewpoint.copy}
        onclick={() => {
          props.onCopy()
          more = false
        }}
      >
        <WalkIcon name={props.copied === 'done' ? 'check' : 'share'} /><span
          >{$walkWords.share}</span
        >
      </button>
      <button
        aria-label={options}
        title={options}
        class:active={props.hasTechnique}
        onclick={optionsPanel}
        aria-haspopup="dialog"
      >
        <WalkIcon name="options" /><span>{options}</span>
      </button>
    </div>
    <button
      class="fullscreen-button"
      aria-pressed={props.immersive}
      aria-label={full}
      title={full}
      onclick={props.onFullscreen}
    >
      <WalkIcon name={props.immersive ? 'close' : 'full'} />
    </button>
  </div>
  {#if props.copied !== 'idle'}
    <output>{props.copied === 'done' ? $t.tour.viewpoint.copied : $t.tour.viewpoint.failed}</output>
  {/if}
</nav>

<style>
  .tour-toolbar {
    position: relative;
    z-index: 45;
    display: flex;
    justify-content: space-between;
    align-items: start;
    gap: 6px;
    padding-block: 8px;
    pointer-events: none;
    font-size: 13px;
  }
  :global(.tour-workspace.immersive) .tour-toolbar {
    position: absolute;
    inset: max(env(safe-area-inset-top), 12px) max(env(safe-area-inset-right), 14px) auto
      max(env(safe-area-inset-left), 14px);
    padding: 0;
  }
  .cluster {
    display: flex;
    align-items: center;
    min-width: 0;
    pointer-events: auto;
    padding: 3px;
    border: 1px solid #fff2;
    border-radius: 15px;
    background: rgb(13 17 20 / 93%);
    color: #f9f7ee;
    box-shadow: 0 3px 14px #0004;
    background-clip: padding-box;
  }
  select,
  button {
    height: 44px;
    cursor: pointer;
    color: inherit;
    border: 0;
    border-radius: 11px;
    background: transparent;
  }
  select {
    min-width: 0;
    max-width: 150px;
    font-size: inherit;
    padding-inline: 10px 24px;
    text-overflow: ellipsis;
    color: #f5d178;
    font-weight: 600;
    color-scheme: dark;
  }
  option {
    background: #121618;
  }
  button {
    display: flex;
    align-items: center;
    justify-content: center;
    flex: none;
    gap: 8px;
    min-width: 44px;
    padding: 0 13px;
    white-space: nowrap;
  }
  button:hover,
  select:hover {
    background: #ffffff18;
  }
  button.active {
    color: #ffd871;
  }
  button:focus-visible,
  select:focus-visible {
    outline: 2px solid #ffd871;
  }
  output {
    position: absolute;
    top: calc(100% + 10px);
    left: 50%;
    transform: translateX(-50%);
    background: #11171c;
    color: #ffe19b;
    padding: 12px 16px;
    border-radius: 12px;
    box-shadow: 0 4px 15px #0005;
    text-align: center;
  }
  .deck {
    display: flex;
    position: relative;
    min-width: 0;
  }
  .deck :global(svg) {
    display: none;
  }
  .more {
    display: none;
  }
  .more[aria-expanded='true'] {
    color: #ffdc91;
    background: #ffdc911e;
  }
  .secondary {
    display: contents;
  }
  @media (max-width: 760px), (max-height: 520px) {
    .more {
      display: flex;
    }
    .secondary {
      display: none;
    }
    .secondary.expanded {
      display: flex;
      align-items: center;
      position: absolute;
      top: calc(100% + 6px);
      right: 0;
      gap: 4px;
      padding: 5px;
      background: #0d1419fc;
      box-shadow: 0 6px 24px #0006;
      border: 1px solid #fff3;
      border-radius: 15px;
      z-index: 6;
    }
  }
  @media (max-width: 1110px) {
    button span {
      display: none;
    }
    button {
      padding: 0;
    }
    select {
      max-width: 122px;
    }
  }
  @media (max-width: 600px) {
    :global(.tour-workspace.immersive) .tour-toolbar {
      inset: max(env(safe-area-inset-top), 8px) 8px auto;
    }
    .cluster {
      padding: 1px;
      border-radius: 13px;
    }
    .cluster:last-of-type {
      flex-shrink: 0;
    }
    select {
      padding-inline: 5px 15px;
      max-width: min(112px, calc(100vw - 325px));
      font-size: 12px;
    }
  }
  @media (max-width: 375px) {
    .tour-toolbar {
      gap: 2px;
    }
    .cluster {
      border: 0;
      padding: 0;
    }
    :global(.tour-workspace.immersive) .tour-toolbar {
      inset-inline: 4px;
    }
    select {
      max-width: min(96px, calc(100vw - 295px));
      padding: 0 2px;
      appearance: none;
      text-align: center;
    }
  }
  @media (max-width: 440px) {
    .deck {
      width: 44px;
      flex-shrink: 0;
      align-items: center;
      justify-content: center;
      color: #f5d178;
    }
    .deck :global(svg) {
      display: block;
      position: absolute;
      pointer-events: none;
    }
    select {
      width: 44px;
      max-width: 44px;
      opacity: 0;
    }
    .deck:focus-within {
      outline: 2px solid #ffd871;
      border-radius: 11px;
    }
  }
</style>
