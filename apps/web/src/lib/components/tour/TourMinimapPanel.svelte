<script lang="ts">
  import '$lib/components/game/mode-hud.css'
  import type { Crossing, TierPlan } from '$lib/tour/blueprint'
  import type { Space, Vec2 } from '@black-whale/scene-kit/tour/types'
  import TourMinimap from './TourMinimap.svelte'

  interface DeckOption {
    id: string
    label: string
    active: boolean
  }
  interface Props {
    compact?: boolean
    plan: TierPlan
    position: Vec2
    heading: number
    currentSpaceId: string | null
    marker?: { at: Vec2; label: string }
    extraMarkers?: { at: Vec2; label: string }[]
    decks?: DeckOption[]
    crossings?: Crossing[]
    nameOf?: (entity: Space | { name: string; nameFr: string } | undefined) => string
    crossingLabel?: (crossing: Crossing) => string
    selectLabel?: (room: string) => string
    onSelectDeck?: (id: string) => void
    onSelectPlan?: (space: Space) => void
  }

  import { arabicName } from '$lib/i18n/tour/names'
  import { spanishName } from '$lib/i18n/tour/spanishNames'
  import { portugueseName } from '$lib/i18n/tour/portugueseNames'
  import { portugueseWalk, spanishWalk, arabicWalk, locale } from '$lib/i18n'
  import { t } from '$lib/i18n'

  let {
    compact = false,
    plan,
    position,
    heading,
    currentSpaceId,
    marker,
    extraMarkers,
    decks = [],
    crossings = [],
    nameOf = (entity: Space | { name: string; nameFr: string } | undefined) => {
      if (!entity) return ''
      return $portugueseWalk
        ? portugueseName(entity.name)
        : $spanishWalk
          ? spanishName(entity.name)
          : $arabicWalk
            ? arabicName(entity.name)
            : $locale === 'fr'
              ? entity.nameFr
              : entity.name
    },
    crossingLabel = () => '',
    selectLabel = (room: string) => room,
    onSelectDeck,
    onSelectPlan,
  }: Props = $props()

  let open = $state(false)

  const french = $derived($locale === 'fr')
  const tierName = (tier: { name: string; nameFr: string }) =>
    $portugueseWalk
      ? portugueseName(tier.name)
      : $spanishWalk
        ? spanishName(tier.name)
        : $arabicWalk
          ? arabicName(tier.name)
          : french
            ? tier.nameFr
            : tier.name
  const label = $derived($t.tour.minimap(tierName(plan.tier)))
</script>

<div class="tour-minimap-panel" class:compact class:open>
  <div class="map-content">
    {#if decks.length > 0}
      <nav aria-label="Decks" class="deck-selector">
        <p class="deck-label">{$t.tour.decks}</p>
        <div class="deck-buttons">
          {#each decks as deck (deck.id)}
            <button
              type="button"
              onclick={() => onSelectDeck?.(deck.id)}
              aria-current={deck.active ? 'true' : undefined}
              class="deck-button {deck.active ? 'active' : ''}"
            >
              {deck.label}
            </button>
          {/each}
        </div>
      </nav>
    {/if}

    <TourMinimap
      {plan}
      {position}
      {heading}
      {currentSpaceId}
      {marker}
      {extraMarkers}
      {label}
      {crossings}
      {nameOf}
      {crossingLabel}
      {selectLabel}
      onSelect={onSelectPlan}
      aiming={false}
    />
  </div>
  {#if compact}
    <button
      class="mode-hud mode-hud-button map-toggle"
      type="button"
      aria-expanded={open}
      aria-label={label}
      onclick={() => (open = !open)}
    >
      {$t.tour.plan.toggle}
    </button>
  {/if}
</div>

<style>
  .tour-minimap-panel {
    position: absolute;
    bottom: 1rem;
    left: 1rem;
    z-index: 50;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    max-width: min(320px, calc(100% - 2rem));
  }
  .map-content {
    display: contents;
  }
  .map-toggle {
    display: none;
    align-self: start;
  }
  @media (max-width: 640px), (pointer: coarse) {
    .compact:not(.open) .map-content {
      display: none;
    }
    .compact .map-toggle {
      display: inline-flex;
    }
  }
  @media (pointer: coarse) {
    .compact {
      bottom: calc(8rem + env(safe-area-inset-bottom));
    }
  }
  .deck-selector {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }
  .deck-label {
    margin: 0;
    color: #ffd700;
    font-size: 0.65rem;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }
  .deck-buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
  }
  .deck-button {
    border: 1px solid #333;
    border-radius: 0.25rem;
    padding: 0.25rem 0.5rem;
    font-size: 0.7rem;
    color: rgba(255, 255, 240, 0.7);
    background: transparent;
    cursor: pointer;
    transition: all 0.2s ease;
  }
  .deck-button:hover {
    border-color: rgba(255, 215, 0, 0.5);
    color: #ffd700;
  }
  .deck-button.active {
    border-color: #ffd700;
    background: rgba(255, 215, 0, 0.15);
    color: #ffd700;
  }
  @media (prefers-reduced-motion: reduce) {
    .deck-button {
      transition: none;
    }
  }
</style>
