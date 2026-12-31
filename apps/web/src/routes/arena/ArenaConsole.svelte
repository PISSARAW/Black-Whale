<script lang="ts">
  import ArenaOpponentStatus from './ArenaOpponentStatus.svelte'
  import ArenaFightingControls from '$lib/components/arena/ArenaFightingControls.svelte'
  import { auraPercent } from '$lib/arena/controls'
  import { BODY_ZONES } from '$lib/combat/types'
  import { locale, t } from '$lib/i18n'
  import { commandGroup } from '$lib/arena/nenCommands'
  import { comboCount } from '$lib/combat/moveChain'
  import type { ArenaSession } from './ArenaSession.svelte'
  import type { ArenaControls } from './ArenaControls'
  import type { ArenaMatch } from './ArenaMatch'
  let {
    session,
    controls,
    match,
  }: { session: ArenaSession; controls: ArenaControls; match: ArenaMatch } = $props()
</script>

<section class="combat-console">
  <ArenaFightingControls
    playerFighterId={session.fighterId}
    opponentFighterId={session.opponentFighterId}
    french={$locale === 'fr'}
    disabled={session.briefingOpen ||
      session.manualOpen ||
      session.arenaPanel !== null ||
      session.game.outcome !== 'playing'}
    direction={session.moveDirection}
    aimed={session.aimedZone}
    airborne={session.game.player.height > 0}
    combo={comboCount(session.game.player, session.game.clock)}
    onPlayerChange={(selected) => {
      session.fighterId = selected
      match.applyOptions()
    }}
    onOpponentChange={(selected) => {
      session.opponentFighterId = selected
      match.applyOptions()
    }}
    onMove={controls.fightingMove}
    onJump={controls.jump}
  />
  <article class="status-card" class:expanded={session.arenaPanel === 'status'}>
    <header>
      <strong>{session.playerFighter.name}</strong><span class:nen-on={session.playerNen.on}
        >{$t.arena.mode[session.game.player.mode]}{session.playerNen.on ? ' · ON' : ''}</span
      >
    </header>
    <div class="meter">
      <i style:width={`${auraPercent(session.game.player.aura, session.game.player.capacity)}%`}
      ></i>
    </div>
    <p>{$t.arena.aura} · {Math.ceil(session.game.player.aura)} / {session.game.player.capacity}</p>
    <div class="tags">
      {#if session.playerNen.on}<span>On</span>{/if}
      {#if session.game.player.gyo}<span>{$t.arena.state.gyo}</span>{/if}
      {#if session.game.player.in}<span>{$t.arena.state.in}</span>{/if}
      {#if session.game.player.ken}<span>{$t.arena.state.ken}</span>{/if}
      {#if session.game.player.ko}<span>{$t.arena.state.ko}</span>{/if}
    </div>
  </article>

  {#if session.arenaPanel === 'ryu'}
    <article class="ryu-card" class:commanding={commandGroup(session.commandAnimation) === 'ryu'}>
      <header>
        <strong>Ryu</strong><span>{Math.round(session.game.player.attackShare * 100)}%</span>
      </header>
      <div class="flow" class:shifting={session.game.player.ryuShift}>
        <i style:width="{session.game.player.attackShare * 100}%"></i>
      </div>
      <div class="aura-body" aria-label={$t.arena.auraDistribution}>
        {#each BODY_ZONES as zone (zone)}
          <i
            class:guarded={session.game.player.guard === zone}
            class:incoming={session.game.player.ryuShift?.guard === zone}
            data-zone={$t.arena.zone[zone]}
            title={`${$t.arena.zone[zone]} · ${Math.round(session.detailedRyu.defence[zone] * 100)}%`}
            style:opacity={0.35 + session.detailedRyu.defence[zone] * 2}
          ></i>
        {/each}
      </div>
      <div class="zones">
        {#each BODY_ZONES as zone, index (zone)}
          <button
            class:active={session.game.player.guard === zone}
            class:pulsing={session.commandAnimation === `zone-${zone}`}
            aria-pressed={session.game.player.guard === zone}
            aria-label={`${$t.arena.ui.protect} ${$t.arena.zone[zone]}`}
            onclick={() => controls.setZone(zone)}
          >
            <kbd>{index + 1}</kbd>{$t.arena.zone[zone]}
          </button>
        {/each}
      </div>
      <div class="actions">
        <button onclick={controls.feint} disabled={session.game.outcome !== 'playing'}
          >{$t.arena.action.feint}</button
        >
        <button onclick={() => controls.evade(-1)} disabled={session.game.outcome !== 'playing'}
          >↙</button
        >
        <button onclick={() => controls.evade(1)} disabled={session.game.outcome !== 'playing'}
          >↘</button
        >
        <button
          class="ko-action"
          onclick={controls.gatherKo}
          disabled={session.game.outcome !== 'playing'}
        >
          {$t.arena.action.ko}
        </button>
        <button
          class="hatsu-action"
          onclick={controls.castHatsu}
          disabled={session.game.outcome !== 'playing'}
          title={session.carriedHatsu?.rule ?? ''}
        >
          {session.carriedHatsu?.name ?? 'Hatsu'}
        </button>
      </div>
    </article>
  {/if}

  {#if session.opponentVisible}
    <ArenaOpponentStatus
      expanded={session.arenaPanel === 'status'}
      opponent={session.pov.opponent}
      opponentDisplayName={session.opponentDisplayName}
      reading={session.reading}
      gyo={session.game.player.gyo}
      hideOpponentIntent={session.hideOpponentIntent}
    />
  {/if}
</section>
