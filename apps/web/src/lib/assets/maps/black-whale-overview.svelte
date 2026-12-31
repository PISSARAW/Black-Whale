<script lang="ts">
  /**
   * The Black Whale in longitudinal section, generated from
   * `data/ship/blueprint.json` by `scripts/generate-section-map.py`.
   *
   * Cut on the centreline, looking to starboard, bow to the left — the view of
   * the ch. 349 double page, drawn from the reconstruction instead of traced.
   * One unit is 0.415 m; the section has its own scale because 175 m of ship
   * and 77 m of freeboard do not fit the deck plans' 0.35 m per unit.
   *
   * Rooms the cut passes through are solid but deliberately unlabelled here.
   * The overview is a five-tier chooser; room names belong to deck maps where
   * they remain legible. Rooms beside the cut — everything to port or starboard —
   * are drawn behind and dim: they are what fills the ship, and on the manga
   * page they are the strips of texture between the labelled callouts.
   *
   * The banded gaps are the decks this reconstruction does not hold. The ship
   * has 41 of them and the tour walks 11, so between four and twenty-seven
   * metres of ship sit between each pair. Nothing is drawn inside them, because
   * nothing is known to be.
   *
   * The band over tier 1 is the same admission, and it is open at the top: the
   * ch. 369 exterior shows a liner terraced a dozen levels above the one floor
   * of it anyone has drawn a plan for. Closing that band at a height would be a
   * claim about how tall the liner is, and the page gives its shape, not its
   * scale.
   *
   * Regenerate section.json when the blueprint changes.
   */
  import { mapState } from '$lib/state/mapState.svelte'
  import { t } from '$lib/i18n'

  import section from './section.json'
  const { rooms, decks, brackets, gaps, terraces, superstructure, waterline, hull, eye } = section

  const levels = ['tier-1', 'tier-2', 'tier-3', 'tier-4', 'tier-5'].map((id) => {
    const members = decks.filter((deck) => deck.id === id || deck.group === id)
    const x = Math.min(...members.map((deck) => deck.x0))
    const right = Math.max(...members.map((deck) => deck.x1))
    const y = Math.min(...members.map((deck) => deck.ceiling))
    const bottom = Math.max(...members.map((deck) => deck.floor))
    return { id, x, y, width: right - x, height: bottom - y }
  })

  function openLevel(tierId: string) {
    mapState.selectTier(tierId)
  }

  function openLevelWithKeyboard(event: KeyboardEvent, tierId: string) {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    openLevel(tierId)
  }
</script>

<svg viewBox="0 0 1000 600" class="w-full h-full text-[#FFFFF0]">
  <defs>
    <style>
      .sea {
        fill: #0f172a;
      }
      .hull {
        fill: #1a0f0f;
        stroke: #ffd700;
        stroke-width: 3;
      }
      .room {
        fill: #2a1515;
        stroke: #fffff0;
        stroke-width: 1;
        transition: fill 0.2s;
      }
      .room.behind {
        fill: #221010;
        stroke: #fffff0;
        stroke-opacity: 0.18;
        stroke-width: 0.5;
        fill-opacity: 0.55;
      }
      .room.clickable {
        cursor: pointer;
      }
      .room.clickable:hover {
        fill: #3d1c1c;
      }
      g[role='button']:focus .room {
        stroke: #ffd700;
        stroke-width: 2;
      }
      .room.through {
        fill: #150b0b;
        stroke: #ffd700;
        stroke-opacity: 0.35;
        stroke-dasharray: 4 4;
      }
      .room.inferred {
        fill: #16171c;
        stroke: #9dc4e0;
        stroke-opacity: 0.4;
      }
      .gap {
        fill: url(#unbuilt);
        stroke: #ffd700;
        stroke-opacity: 0.12;
        stroke-width: 0.5;
      }
      .deck-rule {
        stroke: #ffd700;
        stroke-opacity: 0.45;
        stroke-width: 1;
        stroke-dasharray: 2 5;
      }
      .deck-tab {
        cursor: pointer;
      }
      .deck-tab text {
        fill: #ffd700;
        font-family: sans-serif;
        font-size: 12px;
        letter-spacing: 1px;
      }
      .deck-tab:hover text {
        fill: #fffff0;
      }
      .level-hit {
        fill: #ffd700;
        fill-opacity: 0.035;
        stroke: #ffd700;
        stroke-opacity: 0.28;
        cursor: pointer;
      }
      .level-button:hover .level-hit,
      .level-button:focus .level-hit {
        fill-opacity: 0.12;
        stroke-opacity: 0.9;
      }
      .level-title {
        fill: #ffd700;
        font-family: sans-serif;
        font-size: 13px;
        font-weight: 700;
        letter-spacing: 1px;
        pointer-events: none;
      }
      .label {
        fill: #fffff0;
        font-family: sans-serif;
        pointer-events: none;
        text-anchor: middle;
      }
      .note {
        fill: #fffff0;
        fill-opacity: 0.5;
        font-family: sans-serif;
        font-size: 10px;
        pointer-events: none;
      }
      .liner-rail {
        stroke: #ffd700;
        stroke-opacity: 0.5;
        stroke-width: 1;
      }
      .liner-tick {
        stroke: #ffd700;
        stroke-opacity: 0.5;
        stroke-width: 1;
      }
      .liner-name {
        fill: #ffd700;
        fill-opacity: 0.75;
        font-family: sans-serif;
        font-size: 10px;
        letter-spacing: 1px;
        pointer-events: none;
      }
      .waterline {
        stroke: #9dc4e0;
        stroke-opacity: 0.55;
        stroke-width: 1.5;
        stroke-dasharray: 8 6;
      }
    </style>
    <pattern
      id="unbuilt"
      width="6"
      height="6"
      patternTransform="rotate(45)"
      patternUnits="userSpaceOnUse"
    >
      <rect width="6" height="6" fill="#140d0d" />
      <line x1="0" y1="0" x2="0" y2="6" stroke="#ffd700" stroke-opacity="0.13" stroke-width="1.5" />
    </pattern>
  </defs>

  <rect class="sea" x="0" y={waterline} width="1000" height={600 - waterline} />

  <polygon class="hull" points={hull} />

  {#each terraces as terrace, i (i)}
    <rect class="gap" x={terrace.x} y={terrace.y} width={terrace.w} height={terrace.h} />
  {/each}

  {#each gaps as gap (gap.id)}
    <rect class="gap" x={gap.x} y={gap.y} width={gap.w} height={gap.h} />
  {/each}

  <g id="section-rooms">
    {#each rooms as room (room.id)}
      <rect
        class="room"
        class:behind={!room.cut}
        class:through={room.through}
        class:inferred={room.inferred}
        x={room.x}
        y={room.y}
        width={room.w}
        height={room.h}
      />
    {/each}
  </g>

  <line class="waterline" x1="0" y1={waterline} x2="1000" y2={waterline} />

  <!-- The eye of the ch. 349 page: low, forward, and opening nothing. -->
  <circle
    cx={eye.x}
    cy={eye.y}
    r={eye.radius}
    fill="#050505"
    stroke="#ffd700"
    stroke-width="2"
    pointer-events="none"
  />
  <circle cx={eye.x} cy={eye.y} r={eye.pupil} fill="#fffff0" pointer-events="none" />

  <!-- One tier, several floors: the bracket says it, the letters place them. -->
  {#each brackets as bracket (bracket.id)}
    <line class="liner-rail" x1={bracket.x} y1={bracket.top} x2={bracket.x} y2={bracket.bottom} />
    <text class="liner-name" x={bracket.x + 6} y={bracket.top - 8}
      >{$t.ship.tierLabel(bracket.tier)}</text
    >
  {/each}

  {#each decks as deck (deck.id)}
    <line class="deck-rule" x1={deck.x0} y1={deck.floor} x2={deck.x1} y2={deck.floor} />
  {/each}

  {#each levels as level, index (level.id)}
    <g
      class="level-button"
      role="button"
      tabindex="0"
      aria-label={$t.ship.workspace.level(index + 1)}
      onclick={() => openLevel(level.id)}
      onkeydown={(event) => openLevelWithKeyboard(event, level.id)}
    >
      <rect class="level-hit" x={level.x} y={level.y} width={level.width} height={level.height} />
      <text class="level-title" x={level.x + 10} y={level.y + 16}
        >{$t.ship.workspace.level(index + 1)}</text
      >
    </g>
  {/each}

  {#each gaps as gap (gap.id)}
    {#if gap.h > 26}
      <text class="note" x={gap.x + gap.w / 2} y={gap.y + gap.h / 2 + 3} text-anchor="middle"
        >{$t.ship.unmodelledDecks(gap.metres)}</text
      >
    {/if}
  {/each}

  <text
    class="note"
    x={superstructure.x + superstructure.w / 2}
    y={superstructure.y - 8}
    text-anchor="middle">{$t.ship.superstructure(superstructure.decks)}</text
  >
</svg>
