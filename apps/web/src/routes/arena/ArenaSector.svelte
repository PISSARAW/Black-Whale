<script lang="ts">
  import { locale } from '$lib/i18n'
  import type { CombatState, CombatAction } from '$lib/combat/types'
  import type { Interaction } from '$lib/combat/sector'
  import { corridor, gateClear, nearestCrate, pushDestination } from '$lib/combat/sectorGeometry'

  let {
    game,
    send,
    active,
    sectorLead,
  }: {
    sectorLead: string
    game: CombatState
    send: (action: CombatAction) => boolean
    active: boolean
  } = $props()
  const fr = $derived($locale === 'fr')
  const sector = $derived(game.environment.sector)
  const box = $derived(sector ? nearestCrate(game) : null)
  const reinforced = $derived(box && game.player.shuObjectId === box.id)
  const waiting = $derived(!!sector && game.clock < sector.readyAt)
  const room = $derived(
    corridor(game.player.position) ? (fr ? 'Couloir' : 'Corridor') : fr ? 'Entrepôt' : 'Warehouse',
  )
  let expanded = $state(false)
  const labels = $derived({
    door: fr ? 'Porte' : 'Door',
    light: fr ? 'Éclairage' : 'Lighting',
    push: fr ? 'Déplacement' : 'Push',
    break: fr ? 'Débris' : 'Debris',
    shu: 'Shu',
    fight: fr ? 'Échange' : 'Exchange',
  })
  function use(kind: Interaction) {
    send({ type: 'SECTOR', side: 'player', kind })
  }
</script>

{#if active && sector}
  {#if sector.dark}<div class="sector-blackout" aria-hidden="true"></div>{/if}
  <aside class="sector-control" aria-label={fr ? 'Décor interactif' : 'Interactive scenery'}>
    <button class="sector-toggle" aria-expanded={expanded} onclick={() => (expanded = !expanded)}>
      {room} · {fr ? 'Décor' : 'Scenery'}
      {expanded ? '−' : '+'}
    </button>
    <small
      >{fr ? 'Témoins' : 'Witnesses'}
      {game.environment.witnesses} · {fr ? 'Alerte' : 'Alert'}
      {game.environment.securityAlert}/5</small
    >
    {#if game.environment.interventionIn !== null}<strong
        >Intervention · {game.environment.interventionIn.toFixed(1)} s</strong
      >{/if}
    {#if expanded}
      <div class="sector-actions">
        <button
          disabled={waiting || (!sector.closed && !gateClear(game))}
          onclick={() => use('door')}
          >{sector.closed
            ? fr
              ? 'Ouvrir la porte'
              : 'Open door'
            : fr
              ? 'Fermer la porte'
              : 'Close door'}</button
        >
        <button disabled={waiting} onclick={() => use('light')}
          >{sector.dark ? (fr ? 'Rallumer' : 'Lights on') : fr ? 'Éteindre' : 'Lights off'}</button
        >
      </div>
      {#if sector.dark}<small
          >{fr ? 'Vue à 4 m · Gyo pour voir plus loin' : 'Sight 4 m · Gyo extends vision'}</small
        >{/if}
      {#if box}
        <b>{fr ? 'Caisse' : 'Crate'} {box.id.split('-').at(-1)} {reinforced ? '· Shu ×2' : ''}</b>
        <div class="sector-actions">
          <button disabled={waiting || !pushDestination(game, box)} onclick={() => use('push')}
            >{fr ? 'Pousser' : 'Push'}</button
          >
          <button
            aria-pressed={!!reinforced}
            disabled={waiting || game.player.mode === 'zetsu' || game.player.aura <= 0}
            onclick={() => use('shu')}>Shu</button
          >
          <button
            disabled={waiting ||
              !!reinforced ||
              game.player.aura < 8 ||
              game.player.mode === 'zetsu'}
            onclick={() => use('break')}>{fr ? 'Briser' : 'Break'} · 8</button
          >
        </div>
      {:else}<small>{fr ? 'Approche une caisse pour agir.' : 'Approach a crate to interact.'}</small
        >{/if}
      {#if sectorLead === 'INVESTIGATING'}<small
          >{fr ? 'Colis · enquête en cours' : 'Parcel · investigating'}</small
        >{/if}
      <small aria-live="polite"
        >{sector.guard
          ? fr
            ? 'Garde alerté'
            : 'Guard alerted'
          : sector.passenger
            ? fr
              ? 'Un passager témoigne'
              : 'Passenger alerted'
            : fr
              ? 'Aucun signalement'
              : 'No reports'}</small
      >
      {#if sector.traces.length}
        <small
          >{fr ? 'Traces' : 'Traces'} · {sector.traces
            .slice(-3)
            .map((t) => labels[t.kind])
            .join(' · ')}</small
        >
      {/if}
    {/if}
  </aside>
{/if}

<style>
  .sector-blackout {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: radial-gradient(ellipse at center, #03101e40, #020711c9);
    z-index: 2;
  }
  .sector-control {
    position: absolute;
    top: max(10rem, 34%);
    right: 0.8rem;
    z-index: 38;
    background: #07131df2;
    color: #fff;
    display: grid;
    gap: 0.32rem;
    border: 1px solid #e6ca8544;
    border-radius: 0.5rem;
    padding: 0.45rem;
    max-width: 14rem;
    font: 600 0.75rem system-ui;
    pointer-events: auto;
  }
  .sector-actions {
    display: flex;
    gap: 0.3rem;
    flex-wrap: wrap;
  }
  button {
    background: #20303f;
    color: #f4f8ff;
    border: 1px solid #ffffff25;
    border-radius: 0.3rem;
    padding: 0.42rem;
    cursor: pointer;
    flex: auto;
    min-height: 2.1rem;
  }
  button:hover,
  button[aria-pressed='true'],
  .sector-toggle {
    background: #f7d880;
    color: #111927;
  }
  button:disabled {
    opacity: 0.52;
    cursor: default;
  }
  small {
    color: #c6d9e6;
    font-size: 0.68rem;
  }
  strong {
    color: #ffb48c;
  }
  @media (max-width: 700px) {
    .sector-control {
      top: max(13rem, 30%);
      right: 0.4rem;
      max-width: 11rem;
      max-height: 37%;
      overflow: auto;
    }
    button {
      min-height: 2.65rem;
    }
  }
</style>
