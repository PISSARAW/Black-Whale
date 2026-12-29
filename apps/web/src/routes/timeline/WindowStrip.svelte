<script lang="ts">
  import { locale } from '$lib/i18n'
  import type { Mark } from './voyageScale'
  import { windowsFor } from './timeWindows'
  let { marks, current, choose }: { marks: Mark[]; current: Mark; choose: (mark: Mark) => void } =
    $props()
  let ranges = $derived(windowsFor(marks, $locale))
  let fr = $derived($locale === 'fr')
  function reveal(node: HTMLButtonElement, active: boolean) {
    function update(on: boolean) {
      if (!on) return
      const parent = node.parentElement!
      parent.scrollLeft = node.offsetLeft - (parent.clientWidth - node.offsetWidth) / 2
    }
    update(active)
    return { update }
  }
</script>

{#if ranges.length}
  <nav aria-label={fr ? 'Scènes sans heure précise' : 'Scenes without an exact time'}>
    <span>{fr ? 'Intervalles' : 'Time windows'}</span>
    <div>
      {#each ranges as range (range.label)}
        {@const i = range.group.indexOf(current)}
        {@const next = range.group[(i + 1) % range.group.length]!}
        <button
          aria-current={i >= 0 ? 'step' : undefined}
          title={next.scene.event.title}
          use:reveal={i >= 0}
          onclick={() => choose(next)}
        >
          {range.label} <small>{i >= 0 ? i + 1 + '/' : ''}{range.group.length}</small>
        </button>
      {/each}
    </div>
  </nav>
{/if}

<style>
  nav,
  div {
    display: flex;
    align-items: center;
  }
  nav {
    border-top: 1px solid var(--line);
    padding-inline: 1rem;
    gap: 0.8rem;
    font-size: 0.79rem;
  }
  div {
    position: relative;
    overflow-x: auto;
    scrollbar-width: thin;
    overscroll-behavior-x: contain;
  }
  span {
    color: var(--text-secondary);
  }
  button {
    font: inherit;
    white-space: nowrap;
    min-height: 38px;
    cursor: pointer;
    background: none;
    color: var(--text-primary);
    padding-inline: 0.85rem;
    border: 0;
    border-bottom: 2px solid transparent;
  }
  button[aria-current],
  button:hover {
    color: var(--accent-gold-bright);
    border-bottom-color: var(--accent-gold);
  }
  small {
    font: 0.75rem var(--font-mono);
    color: var(--accent-gold-bright);
    margin-left: 0.22rem;
  }
  @media (max-width: 760px) {
    nav {
      padding-inline: 0.65rem;
      gap: 0.32rem;
    }
    button {
      padding-inline: 0.6rem;
      min-height: 40px;
    }
  }
</style>
