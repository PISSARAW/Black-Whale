<script lang="ts">
  import { mapState } from '$lib/state/mapState.svelte'
  import ShipIcon from './ShipIcon.svelte'
  import { t } from '$lib/i18n'

  const levels = [
    ['tier-1', 'tier-1-b', 'tier-1-c'],
    ['tier-2'],
    ['tier-3', 'tier-3-b', 'tier-3-c'],
    ['tier-4', 'tier-4-b'],
    ['tier-5', 'tier-5-b'],
  ]
  let activeLevel = $derived(
    levels.findIndex((decks) => decks.includes(mapState.selectedTier || '')),
  )
  let activeDecks = $derived(levels[activeLevel] || [])
  let profiles = $derived($t.ship.tiers as Record<string, { title: string; subtitle: string }>)

  function selectLevel(index: number) {
    mapState.selectTier(activeLevel === index ? mapState.selectedTier : levels[index][0])
  }
</script>

<div class="deck-navigation">
  <nav class="levels" aria-label={$t.ship.decksNavLabel}>
    <button
      class:active={mapState.currentZoomLevel === 'OVERVIEW'}
      aria-current={mapState.currentZoomLevel === 'OVERVIEW' ? 'page' : undefined}
      aria-label={$t.ship.overview}
      title={$t.ship.overview}
      onclick={() => {
        mapState.selectTier(null)
      }}><ShipIcon name="ship" /></button
    >
    {#each levels as decks, index (decks[0])}
      <button
        class:active={activeLevel === index}
        aria-current={activeLevel === index ? 'page' : undefined}
        aria-label={$t.ship.workspace.level(index + 1)}
        title={$t.ship.workspace.level(index + 1) + ' · ' + $t.ship.tierSummaries[index]}
        onclick={() => selectLevel(index)}>{index + 1}</button
      >
    {/each}
  </nav>
  <div class="deck-row">
    {#if activeDecks.length}
      <nav class="decks" aria-label={$t.ship.workspace.decks}>
        {#each activeDecks as deck, index (deck)}
          <button
            class:active={mapState.selectedTier === deck}
            aria-current={mapState.selectedTier === deck ? 'page' : undefined}
            title={profiles[deck].subtitle}
            aria-label={profiles[deck].title}
            onclick={() => {
              mapState.selectTier(deck)
            }}
          >
            <span>{activeLevel + 1}{activeDecks.length > 1 ? `·${'ABC'[index]}` : ''}</span>
            <span class="deck-label">{profiles[deck].title}</span>
          </button>
        {/each}
      </nav>
    {/if}
  </div>
</div>

<style>
  .deck-navigation {
    display: contents;
  }
  nav {
    display: flex;
    position: absolute;
    z-index: 25;
    gap: 0.15rem;
    padding: 0.24rem;
    border: 1px solid var(--line);
    border-radius: 0.65rem;
    background: var(--surface-panel);
    box-shadow: 0 6px 24px #0004;
  }
  .levels {
    flex-direction: column;
    left: 1.1rem;
    top: 50%;
    transform: translateY(-50%);
  }
  button {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    min-width: 42px;
    min-height: 42px;
    font: 500 0.84rem var(--font-mono);
    background: none;
    border: 0;
    border-radius: 0.42rem;
    color: var(--text-secondary);
    cursor: pointer;
  }
  button:hover {
    background: var(--surface-raised);
    color: var(--text-primary);
  }
  button.active {
    color: var(--surface-void);
    background: var(--accent-gold-bright);
  }
  .decks {
    inset: 0.7rem auto auto 50%;
    transform: translateX(-50%);
    max-width: calc(100% - 2rem);
    overflow: auto;
  }
  .decks button {
    white-space: nowrap;
    min-height: 36px;
    font-size: 0.73rem;
    padding: 0 0.8rem;
  }
  .deck-label {
    font: 500 0.75rem var(--font-sans);
  }
  :global(.ship-canvas:has(.location-panel)) nav.decks {
    left: calc((100% - 22rem) / 2);
  }
  @container (max-width:900px) {
    .decks button:not(.active) .deck-label {
      display: none;
    }
    .decks button {
      padding: 0 0.65rem;
    }
  }
  @container (max-width:760px) {
    .levels {
      flex-direction: row;
      left: 50%;
      top: 0.18rem;
      transform: translateX(-50%);
      max-width: 100%;
      gap: 0;
    }
    .levels button {
      min-width: 40px;
      min-height: 40px;
    }
    .decks,
    :global(.ship-canvas:has(.location-panel)) nav.decks {
      top: 3.65rem;
      left: 50%;
      max-width: calc(100% - 1rem);
    }
    .decks button {
      min-height: 32px;
    }
    .deck-label {
      max-width: 42vw;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    :global(.ship-canvas:has(.location-panel)) .deck-row {
      display: none;
    }
  }
  @media (max-height: 570px) {
    .levels {
      flex-direction: row;
      top: 0.25rem;
      left: 1rem;
      transform: none;
    }
    .decks {
      left: auto;
      right: 1rem;
      transform: none;
      top: 0.25rem;
    }
    .deck-label {
      display: none;
    }
  }
</style>
