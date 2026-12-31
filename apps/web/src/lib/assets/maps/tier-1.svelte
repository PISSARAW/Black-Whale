<script lang="ts">
  /**
   * Tier 1-A, generated from `data/ship/blueprint.json`.
   *
   * The authored plan uses a 1000 x 600 coordinate frame at 0.35 m per unit,
   * with the ship's midpoint at (500, 300). Every tier uses the same landscape
   * frame; the walkthrough geometry remains in the shared ship axes.
   * Every room in the blueprint is drawn rather than leaving unnamed deck.
   *
   * Rooms the catalogue has a record for are clickable and zoom into their own
   * plan. Corridors and the spaces the reconstruction invented to keep the deck
   * contiguous are drawn dimmer and are not: there is nothing to open.
   *
   * Do not hand-edit — regenerate from the blueprint and annotations.
   */
  import { mapState } from '$lib/state/mapState.svelte'

  import regions from './tier-1.regions.json'

  function select(regionId: string | null) {
    if (regionId) mapState.selectLocation(regionId)
  }

  function selectWithKeyboard(event: KeyboardEvent, regionId: string | null) {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    event.stopPropagation()
    select(regionId)
  }
</script>

<svg viewBox="0 0 1000 600" class="w-full h-full text-[#FFFFF0]">
  <defs>
    <style>
      .hull {
        fill: #1a0f0f;
        stroke: #ffd700;
        stroke-width: 4;
      }
      .zone {
        fill: #2a1515;
        stroke: #fffff0;
        stroke-width: 1.5;
        transition: fill 0.2s;
      }
      .zone.clickable {
        cursor: pointer;
      }
      .zone.clickable:hover {
        fill: #3d1c1c;
      }
      .zone.selected {
        stroke: #ffd700;
        stroke-width: 2.5;
        fill: #4d2020;
      }
      .zone.through {
        fill: #150b0b;
        stroke: #ffd700;
        stroke-opacity: 0.35;
        stroke-width: 1;
        stroke-dasharray: 4 4;
      }
      .zone.inferred {
        fill: #16171c;
        stroke: #9dc4e0;
        stroke-opacity: 0.4;
      }
      .label {
        fill: #fffff0;
        font-family: sans-serif;
        pointer-events: none;
        text-anchor: middle;
      }
    </style>
  </defs>

  <polygon
    class="hull"
    points="250.0,100.0 209.51,111.2 178.0,141.6 155.51,186.4 142.0,240.8 137.51,300.0 142.0,359.2 155.51,413.6 178.0,458.4 209.51,488.8 250.0,500.0 700.0,500.0 754.0,488.8 796.0,458.4 826.0,413.6 844.0,359.2 850.0,300.0 844.0,240.8 826.0,186.4 796.0,141.6 754.0,111.2 700.0,100.0"
  />

  <g id="tier-1-zones">
    {#each regions as zone (zone.id)}
      {#if zone.region}
        <g
          role="button"
          tabindex="0"
          aria-label={`Open ${zone.label || zone.id}`}
          onclick={() => select(zone.region)}
          onkeydown={(event) => selectWithKeyboard(event, zone.region)}
        >
          <polygon
            class="zone clickable"
            class:through={zone.through}
            class:inferred={zone.inferred}
            class:selected={mapState.selectedLocationId === zone.region}
            points={zone.points}
          />
        </g>
      {:else}
        <polygon
          class="zone"
          class:through={zone.through}
          class:inferred={zone.inferred}
          points={zone.points}
        />
      {/if}
    {/each}

    {#each regions.filter((zone) => zone.size > 0) as zone (zone.id)}
      <text
        class="label"
        x={zone.at[0]}
        y={zone.at[1]}
        font-size={zone.size}
        transform={zone.turned ? `rotate(-90 ${zone.at[0]} ${zone.at[1]})` : ''}>{zone.label}</text
      >
    {/each}
  </g>
  <text class="label" x="361.4" y="132" font-size="10" text-anchor="middle"
    >KING AND QUEENS' QUARTERS</text
  >
  <text class="label" x="616.4" y="238" font-size="9" text-anchor="middle">PRINCES' QUARTERS</text>
  <text class="label" x="617.1" y="125" font-size="14" text-anchor="middle">A</text>
  <text class="label" x="821.4" y="300" font-size="14" text-anchor="middle">B</text>
  <text class="label" x="617.1" y="455" font-size="14" text-anchor="middle">C</text>
  <text class="label" x="500" y="535" font-size="11" text-anchor="middle"
    >A · ROYAL / V5 B · ARMY / MAFIA C · PASSENGERS</text
  >
  <text class="label" x="500" y="560" font-size="10" text-anchor="middle"
    >Layout: ch. 418–419 · Dimensions and upper-deck assignments estimated</text
  >
</svg>
