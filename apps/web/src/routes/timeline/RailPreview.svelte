<script lang="ts">
  import { locale } from '$lib/i18n'
  import { clockLabel } from './clock'
  import type { Mark } from './voyageScale'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'

  let {
    mark,
    group,
    peers,
    choose,
    dismiss,
  }: {
    mark: Mark
    group: Mark[]
    peers?: Mark[]
    choose: (mark: Mark) => void
    dismiss: () => void
  } = $props()
  let fr = $derived($locale === 'fr')
  let event = $derived(mark.scene.event)
  let current = $derived(group.indexOf(mark))
</script>

<div class="rail-hint" style:--pos={mark.position + '%'}>
  {#if event.art?.room}
    <img class="view" src={event.art.room} alt="" width="90" height="62" />
  {:else if event.art?.cast[0]}
    <img class="face" src={event.art.cast[0].src} alt="" width="42" height="42" />
  {:else}
    <ShipIcon name="event" />
  {/if}
  <div class="info">
    <small>{clockLabel(event, $locale)} · Ch. {mark.scene.chapter.number}</small>
    <strong>{event.title}</strong>
    {#if peers}
      <button
        class="same-time"
        onclick={() => choose(peers![(peers!.indexOf(mark) + 1) % peers!.length]!)}
      >
        {fr ? 'Même heure' : 'Same time'} · {peers.length}
        {fr ? 'scènes' : 'scenes'} →
      </button>
    {/if}
    {#if group.length > 1}
      <div class="group">
        <button
          aria-label={fr ? 'Repère précédent' : 'Previous marker'}
          disabled={current <= 0}
          onclick={() => choose(group[current - 1]!)}>←</button
        >
        <span>{current + 1} / {group.length}</span>
        <button
          aria-label={fr ? 'Repère suivant' : 'Next marker'}
          disabled={current >= group.length - 1}
          onclick={() => choose(group[current + 1]!)}>→</button
        >
      </div>
    {/if}
  </div>
  <button class="dismiss" aria-label={fr ? 'Fermer l’aperçu' : 'Close preview'} onclick={dismiss}
    ><ShipIcon name="close" /></button
  >
</div>

<style>
  .rail-hint {
    position: absolute;
    left: var(--pos);
    width: min(26rem, 100%);
    translate: calc(0% - var(--pos)) 0;
    bottom: calc(100% - 1px);
    z-index: 5;
    padding: 0.62rem 0.5rem 0.62rem 0.7rem;
    color: var(--text-primary);
    background: #11252e;
    border: 1px solid #40555d;
    border-radius: 0.8rem;
    display: flex;
    align-items: center;
    gap: 0.7rem;
    box-shadow: 0 6px 24px #0006;
  }
  :global(.rail-shell.expanded) .rail-hint {
    bottom: calc(100% + 40px);
  }
  img {
    flex: none;
    object-fit: cover;
    border-radius: 0.42rem;
  }
  .face {
    border-radius: 50%;
  }
  .info {
    flex: 1;
    min-width: 0;
  }
  small,
  strong {
    display: block;
  }
  small {
    font: 0.7rem/1.5 var(--font-mono);
    color: var(--accent-gold-bright);
  }
  strong {
    font: 500 0.9rem/1.35 var(--font-sans);
    margin-top: 0.18rem;
  }
  button {
    display: grid;
    place-items: center;
    min-height: 36px;
    width: 36px;
    color: inherit;
    background: transparent;
    border: 0;
    cursor: pointer;
    padding: 0;
  }
  button:disabled {
    opacity: 0.3;
    cursor: default;
  }
  button:enabled:hover {
    color: var(--accent-gold-bright);
  }
  .same-time {
    display: block;
    color: var(--accent-gold-bright);
    font-size: 0.75rem;
    text-align: left;
    width: auto;
  }
  .dismiss {
    align-self: flex-start;
    margin: -0.35rem -0.25rem 0 -0.3rem;
    color: var(--text-secondary);
  }
  .group {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    color: var(--text-secondary);
    font: 0.75rem var(--font-mono);
    margin: 0 0 -0.42rem -0.45rem;
  }
  .group button {
    font-size: 1.15rem;
    min-width: 44px;
  }
  @media (max-width: 770px) {
    .rail-hint {
      width: min(calc(100vw - 4.5rem), 23rem);
      left: 50%;
      translate: -50% 0;
    }
    .view {
      width: 23%;
      height: 62px;
    }
    .group button {
      min-height: 40px;
    }
  }
</style>
