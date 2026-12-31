<script lang="ts">
  import { mapState } from '$lib/state/mapState.svelte'
  import CharacterMarkerGroup from '../map/CharacterMarkerGroup.svelte'
  import { shipSession } from './shipSession.svelte'
  const session = shipSession()
  let directory = $derived(mapState.currentZoomLevel === 'OVERVIEW' && session.portrait.current)
  import ShipIcon from './ShipIcon.svelte'
  import { t } from '$lib/i18n'

  const levels = [
    ['tier-1', 'tier-1-b', 'tier-1-c'],
    ['tier-2'],
    ['tier-3', 'tier-3-b', 'tier-3-c'],
    ['tier-4', 'tier-4-b'],
    ['tier-5', 'tier-5-b'],
  ]
  let outside = $derived(session.levelGroups.find((group) => group.id === 'outside'))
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
  <nav class="levels" class:directory aria-label={$t.ship.decksNavLabel}>
    <!-- Keep the current destination in the accessible navigation on portrait screens. -->
    <button
      class:sr-only-focusable={directory}
      class:active={mapState.currentZoomLevel === 'OVERVIEW'}
      aria-current={mapState.currentZoomLevel === 'OVERVIEW' ? 'page' : undefined}
      aria-label={$t.ship.overview}
      title={$t.ship.overview}
      onclick={() => mapState.selectTier(null)}
    >
      <ShipIcon name="ship" />
    </button>
    {#each levels as decks, index (decks[0])}
      {@const group = session.levelGroups.find((g) => g.id === decks[0])}
      <div class="level">
        <button
          class:active={activeLevel === index}
          aria-current={activeLevel === index ? 'page' : undefined}
          aria-label={$t.ship.workspace.level(index + 1)}
          title={$t.ship.workspace.level(index + 1) + ' · ' + $t.ship.tierSummaries[index]}
          onclick={() => selectLevel(index)}
          ><span>{index + 1}</span>{#if directory}
            {$t.ship.tierSummaries[index]}<ShipIcon name="arrow" />{/if}</button
        >
        {#if directory && group}<CharacterMarkerGroup {group} compact />{/if}
      </div>
    {/each}
  </nav>
  {#if directory && outside}
    <div class="outside">
      <CharacterMarkerGroup group={outside} compact />
      {$t.perspectiveUi.outsideTier}
    </div>
  {/if}
  <div class="deck-row">
    {#if activeDecks.length}
      <nav class="decks" aria-label={$t.ship.workspace.decks}>
        {#each activeDecks as deck, index (deck)}
          <button
            class:active={mapState.selectedTier === deck}
            aria-current={mapState.selectedTier === deck ? 'page' : undefined}
            title={profiles[deck].title + ' · ' + profiles[deck].subtitle}
            aria-label={profiles[deck].title}
            onclick={() => {
              mapState.selectTier(deck)
            }}
          >
            <span>{activeDecks.length > 1 ? 'ABC'[index] : activeLevel + 1}</span>
            <span class="deck-label">{profiles[deck].title}</span>
          </button>
        {/each}
      </nav>
    {/if}
  </div>
</div>

<style>
  .outside {
    position: absolute;
    inset: auto auto 239px 45%;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 0.4rem;
    color: #bcd3d5;
    font-size: 0.75rem;
    height: 44px;
    z-index: 12;
    white-space: nowrap;
  }
  .outside :global(.marker-group) {
    position: relative;
    left: auto !important;
    top: auto !important;
    transform: none;
  }
  :global([data-exploring]) .outside {
    visibility: hidden;
  }
  .level {
    display: contents;
  }
  .levels.directory {
    flex-direction: column;
    inset: auto var(--edge) 0.45rem;
    transform: none;
    background: transparent;
    box-shadow: none;
    border-radius: 0;
  }
  .directory .level {
    position: relative;
    display: flex;
    align-items: center;
    border-top: 1px solid #9dced228;
  }
  .directory .level > button {
    width: 100%;
    min-height: 44px;
    justify-content: flex-start;
    gap: 0.7rem;
    font-size: 0.86rem;
    color: #f9f4e8;
    padding-inline: 0.35rem;
  }
  .directory .level > button span {
    font-variant-numeric: tabular-nums;
    color: #f3ce80;
    font-weight: 650;
    width: 1.55rem;
  }
  .directory .level :global(.marker-group) {
    left: auto !important;
    right: 2.55rem;
    top: 50% !important;
    transform: translateY(-50%);
  }
  .directory .level button :global(svg) {
    margin-left: auto;
    width: 16px;
    color: #8eb1bb;
  }

  .deck-navigation {
    display: contents;
  }
  nav {
    display: flex;
    position: absolute;
    z-index: 25;
  }
  .levels {
    flex-direction: column;
    left: var(--edge);
    top: 50%;
    transform: translateY(-50%);
    border-radius: 0.7rem;
    background: var(--control);
    box-shadow: var(--float-shadow);
    overflow: hidden;
  }
  button {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    min-width: 44px;
    min-height: 44px;
    font: 500 0.93rem var(--font-sans);
    background: none;
    border: 0;
    color: #cbd9db;
    cursor: pointer;
  }
  button:hover,
  button.active {
    color: var(--accent-gold-bright);
  }
  .levels button.active {
    color: #12282e;
    background: var(--paper);
  }
  .decks {
    top: 0;
    right: var(--edge);
    max-width: 63%;
    overflow: auto;
    scrollbar-width: none;
  }
  .decks button {
    color: #a7b9bf;
    white-space: nowrap;
    min-height: 40px;
    font-size: 0.8rem;
    padding: 0 0.8rem;
    text-shadow: 0 1px 4px #071016;
  }
  .decks button:is(:hover, .active) {
    color: var(--paper);
  }
  .decks button.active {
    box-shadow: inset 0 -2px var(--accent-gold);
  }
  :global(.ship-canvas:has(.location-panel, .local)) .deck-row {
    display: none;
  }
  @container (max-width: 1050px) {
    .deck-label {
      display: none;
    }
    .decks button {
      min-width: 40px;
      padding: 0;
    }
  }
  @container (max-width: 760px) {
    .levels {
      flex-direction: row;
      inset: auto auto 0.7rem var(--edge);
      transform: none;
    }
    .levels button {
      min-width: clamp(30px, 10.3cqw, 44px);
      min-height: 42px;
    }
    .decks {
      right: 0.4rem;
    }
    :global(.ship-canvas:has(.location-panel)) .levels {
      display: none;
    }
  }
  @media (max-height: 570px) and (min-width: 761px) {
    .levels {
      flex-direction: row;
      inset: auto auto 0.6rem var(--edge);
      transform: none;
    }
    :global(.ship-canvas:has(.back-to-tier)) .levels {
      display: none;
    }
    .levels button {
      min-width: 40px;
      min-height: 40px;
    }
  }
</style>
