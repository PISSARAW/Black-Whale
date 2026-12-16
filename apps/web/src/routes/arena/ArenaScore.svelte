<script lang="ts">
  import ObjectiveScore from './ObjectiveScore.svelte'
  import { locale, t } from '$lib/i18n'
  import type { CombatState } from '$lib/combat/types'
  import type { CombatTerrain } from '$lib/arena/terrain'
  import type { ARENA_FORMATS } from '$lib/arena/formats'
  let {
    game,
    terrain,
    activeFormat,
    opponentGap,
    remainingSeconds,
    waitingForRequiredAction,
    visible,
  }: {
    game: CombatState
    terrain: CombatTerrain
    activeFormat: (typeof ARENA_FORMATS)[number]
    opponentGap: number
    remainingSeconds: number | null
    waitingForRequiredAction: boolean
    visible: boolean
  } = $props()
</script>

<header class="arena-overlay-header">
  <div class="terrain-label">
    <p>{$t.arena.eyebrow}</p>
    <strong>{$locale === 'fr' ? terrain.space.nameFr : terrain.space.name}</strong>
    <small
      >{$t.arena.source} · {$locale === 'fr' ? terrain.space.sourceFr : terrain.space.source}</small
    >
  </div>
  <div class="match-rule score" data-arena-distance={opponentGap}>
    {#if game.objective}<ObjectiveScore {game} fr={$locale === 'fr'} />{:else}
      <span>{$locale === 'fr' ? activeFormat.titleFr : activeFormat.titleEn}</span>
      <strong>{game.player.score} — {game.opponent.score}</strong>
      {#if game.lastEvent && game.clock - game.lastEvent.at < 1.6 && (visible || game.lastEvent.attacker === 'player')}
        {@const e = game.lastEvent}
        <output class:rival={e.attacker === 'opponent'}
          >{e.attacker === 'player' ? ($locale === 'fr' ? 'Toi' : 'You') : 'Rival'} · {e.points > 0
            ? '+' + e.points
            : $t.arena.impact[e.impact]}</output
        >
      {/if}
      <small>Distance · {opponentGap.toFixed(1)} m</small>
      {#if remainingSeconds !== null}<small>⏱ {remainingSeconds.toFixed(1)} s</small>{/if}
      {#if waitingForRequiredAction}
        <small
          >{activeFormat.requiredAction}
          {$locale === 'fr' ? 'requis pour valider' : 'required to finish'}</small
        >
      {/if}
    {/if}
  </div>
</header>

<style>
  .arena-overlay-header {
    z-index: 11;
    pointer-events: none;
  }
  .match-rule.score {
    position: relative;
    left: auto;
    background: #050e16ed;
    border-radius: 6px;
    color: white;
    padding: 0.3rem 0.65rem;
  }
  .score strong {
    color: white;
    text-shadow: 0 1px 3px #000;
  }
  output {
    position: absolute;
    top: 100%;
    left: 50%;
    transform: translateX(-50%);
    color: #afffdf;
    background: #071318f5;
    border-radius: 4px;
    padding: 0.25rem 0.55rem;
    font: 700 0.75rem system-ui;
    white-space: nowrap;
    z-index: 14;
  }
  .rival {
    color: #ffb199;
  }
</style>
