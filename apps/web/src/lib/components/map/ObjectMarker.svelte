<script lang="ts">
  import { objectDetails } from './markerDetails'
  import type { TrackedObjectSnapshot } from '$lib/importantObjects'
  import { mapState } from '$lib/state/mapState.svelte'
  import { t } from '$lib/i18n'

  let {
    object,
    members,
    x,
    y,
    follow = false,
  }: {
    object: TrackedObjectSnapshot
    members: TrackedObjectSnapshot[]
    x: number
    y: number
    follow?: boolean
  } = $props()

  let list: HTMLDialogElement | undefined = $state()
  let grouped = $derived(members.length > 1)
  let label = $derived(members.length + ' · ' + $t.ship.objectTracking.objects)
  function explain(item: TrackedObjectSnapshot) {
    list?.close()
    mapState.openExplainPanel(objectDetails(item, $t))
  }
</script>

<button
  type="button"
  class="object-marker"
  class:grouped
  class:follow
  data-follow-target={follow ? 'true' : undefined}
  style={`left:${x}%;top:${y}%;`}
  aria-haspopup={grouped ? 'dialog' : undefined}
  aria-label={grouped
    ? label
    : $t.ship.objectTracking.markerAria(
        object.canonicalName,
        object.location?.name || $t.ship.objectTracking.unknownPosition,
      )}
  onclick={() => (grouped ? list?.showModal() : explain(object))}
>
  {#if grouped}
    <span aria-hidden="true">◆ {members.length}</span>
  {:else}
    <span class="pulse" aria-hidden="true"></span>
    <span class="core" aria-hidden="true">◆</span>
    <span class="tooltip" role="tooltip">
      <strong>{object.canonicalName}</strong>
      <span>{object.location?.name || $t.ship.objectTracking.unknownPosition}</span>
      {#if object.sighting}<small>{object.sighting.note}</small>{/if}
    </span>
  {/if}
</button>
{#if grouped}
  <dialog class="group-dialog" bind:this={list} aria-label={label}>
    <header>
      {label}<button aria-label={$t.common.close} onclick={() => list?.close()}>×</button>
    </header>
    {#each members as item (item.id)}
      <button onclick={() => explain(item)}
        >{item.canonicalName}<small>{item.location?.name}</small></button
      >
    {/each}
  </dialog>
{/if}

<style>
  .object-marker.grouped {
    width: 2.55rem;
    height: 1.75rem;
    border-radius: 1rem;
    background: #765216;
    border: 1px solid #ffdc84;
    font: 600 0.71rem var(--font-mono);
    color: #fff4c9;
  }
  dialog {
    pointer-events: auto;
    background: var(--surface-panel);
    border: 1px solid var(--line);
    border-radius: 1rem;
    padding: 1rem;
    width: min(22rem, 90vw);
    margin: auto;
    color: var(--accent-gold-bright);
  }
  dialog::backdrop {
    background: #04080a99;
  }
  dialog header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  dialog button {
    display: block;
    text-align: start;
    padding: 0.55rem;
    min-height: 44px;
    min-width: 44px;
    font-size: 0.86rem;
    background: none;
    color: var(--text-primary);
    border: none;
    cursor: pointer;
  }
  dialog > button {
    border-top: 1px solid var(--line);
    width: 100%;
  }
  dialog button:hover {
    background: var(--surface-raised);
  }
  dialog small {
    display: block;
    color: var(--text-muted);
  }
  .object-marker {
    position: absolute;
    z-index: 12;
    display: grid;
    width: 1.45rem;
    height: 1.45rem;
    place-items: center;
    border: 0;
    padding: 0;
    background: transparent;
    color: #ffd96a;
    cursor: pointer;
    pointer-events: auto;
    transform: translate(-50%, -50%);
    filter: drop-shadow(0 0 7px rgba(255, 196, 65, 0.7));
  }
  .core {
    position: relative;
    z-index: 1;
    display: grid;
    width: 1rem;
    height: 1rem;
    place-items: center;
    border: 1px solid #fff0ae;
    background: #72510f;
    font-size: 0.55rem;
    transform: rotate(45deg);
  }
  .core::first-letter {
    transform: rotate(-45deg);
  }
  .pulse {
    position: absolute;
    inset: -0.2rem;
    border: 1px solid #ffd96a;
    border-radius: 50%;
    animation: object-pulse 1.7s ease-out 2;
  }
  .object-marker:focus-visible {
    outline: 2px solid #fff0ae;
    outline-offset: 4px;
  }
  .object-marker.follow .core {
    box-shadow:
      0 0 0 3px rgba(255, 240, 174, 0.28),
      0 0 14px rgba(255, 196, 65, 0.9);
  }
  .tooltip {
    position: absolute;
    bottom: calc(100% + 0.7rem);
    left: 50%;
    display: grid;
    width: 15rem;
    gap: 0.25rem;
    padding: 0.65rem;
    border: 1px solid rgba(255, 217, 106, 0.5);
    border-radius: 0.5rem;
    background: rgba(8, 15, 20, 0.97);
    color: #e8ece8;
    text-align: left;
    opacity: 0;
    visibility: hidden;
    transform: translate(-50%, 0.3rem);
    transition: 0.16s ease;
    pointer-events: none;
  }
  .tooltip strong {
    color: #ffd96a;
    font-size: 0.72rem;
  }
  .tooltip span,
  .tooltip small {
    color: #93a19e;
    font-size: 0.6rem;
  }
  .object-marker:hover .tooltip,
  .object-marker:focus-visible .tooltip {
    opacity: 1;
    visibility: visible;
    transform: translate(-50%, 0);
  }
  @keyframes object-pulse {
    from {
      opacity: 0.8;
      transform: scale(0.65);
    }
    to {
      opacity: 0;
      transform: scale(1.45);
    }
  }
  @media (hover: none) {
    .tooltip {
      display: none;
    }
  }
</style>
