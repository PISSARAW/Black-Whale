<script lang="ts">
  import { onMount } from 'svelte'
  import { t } from '$lib/i18n'
  import type { ArenaSectorSituation } from '$lib/arena/sectorTour'

  import { MediaQuery } from 'svelte/reactivity'
  import type { ArenaChallenge, ChallengeObjective } from '$lib/arena/challenges/types'
  import type { ControlCommand } from '$lib/fighting/fightInputBindings'

  const desktop = new MediaQuery('(hover: hover) and (pointer: fine)', true)
  let {
    challenge,
    objectiveLabel,
    clashKey,
    onStart,
    goal,
    objectiveTitle,
    sector = null,
    french = false,
  }: {
    challenge: ArenaChallenge | null
    objectiveLabel: (objective: ChallengeObjective) => string
    clashKey: (command: ControlCommand) => string
    onStart: () => void
    goal: string
    objectiveTitle?: string
    sector?: ArenaSectorSituation | null
    french?: boolean
  } = $props()

  let startButton: HTMLButtonElement
  let ready = $state(false)
  onMount(() => {
    ready = true
    requestAnimationFrame(() => startButton?.focus({ preventScroll: true }))
  })

  const phaseLabel = $derived.by(() => {
    if (!sector) return null
    if (sector.phase === 'lockdown')
      return french ? 'Intervention imminente' : 'Intervention imminent'
    if (sector.phase === 'watched') return french ? 'Secteur surveillé' : 'Sector under watch'
    if (sector.phase === 'altered')
      return french ? 'Terrain déjà altéré' : 'Terrain already altered'
    return french ? 'Secteur calme' : 'Quiet sector'
  })

  const startLabel = $derived.by(() => {
    if (!sector || sector.phase === 'quiet') return $t.arena.ui.enterArena
    if (sector.phase === 'lockdown')
      return french ? "Entrer avant l'intervention" : 'Enter before intervention'
    if (sector.phase === 'watched') return french ? 'Entrer sous surveillance' : 'Enter under watch'
    return french ? 'Reprendre le duel' : 'Resume the duel'
  })

  const sectorObjective = $derived.by(() => {
    if (!sector) return null
    if (sector.objective === 'beat-intervention')
      return french ? "Vaincre avant l'arrivée de la sécurité" : 'Win before security intervenes'
    if (sector.objective === 'stay-unseen')
      return french ? "Gagner sans augmenter l'alerte" : 'Win without raising the alert'
    if (sector.objective === 'break-adaptation')
      return french ? "Briser l'adaptation de Hisoka" : "Break Hisoka's adaptation"
    return french ? 'Prendre le contrôle du secteur' : 'Take control of the sector'
  })
</script>

<div
  class="combat-briefing"
  role="dialog"
  aria-modal="true"
  aria-labelledby="combat-briefing-title"
>
  <div class="briefing-card">
    <p class="briefing-kicker">{$t.arena.ui.beforeFight}</p>
    <h2 id="combat-briefing-title">{objectiveTitle ?? $t.arena.ui.briefingTitle}</h2>
    <p class="briefing-goal">{goal}</p>
    {#if challenge}
      <div class="trial">
        <strong>{french ? challenge.titleFr : challenge.titleEn}</strong>
        <span>{challenge.objectives.map(objectiveLabel).join(' · ')}</span>
        {#if challenge.id === 'ryu'}
          {#if desktop.current}
            <span
              >{french ? 'Maintiens' : 'Hold'} <kbd>{clashKey('playerNen')}</kbd>
              {french ? 'et alterne entre' : 'and alternate between'}
              <kbd>{clashKey('playerKameo')}</kbd>
              {french ? 'et' : 'and'} <kbd>{clashKey('playerProjectile')}</kbd>
              {french
                ? 'pour protéger la tête puis le torse.'
                : 'to protect your head and torso in turn.'}</span
            >
          {:else}
            <span
              >{french
                ? 'Touche Ryu puis choisis une zone. Rouvre Ryu à chaque changement et alterne entre tête et torse.'
                : 'Tap Ryu and choose a zone. Reopen Ryu for each change, alternating between head and torso.'}</span
            >
          {/if}
        {/if}
      </div>
    {/if}
    {#if sector}
      <div class="briefing-sector" data-phase={sector.phase}>
        <strong>{phaseLabel}</strong>
        <em>{sectorObjective}</em>
        <span>
          {french ? 'Combats' : 'Fights'}
          {sector.fights} ·
          {french ? 'Témoins' : 'Witnesses'}
          {sector.witnesses} ·
          {french ? 'Alerte' : 'Alert'}
          {sector.securityAlert}/5
        </span>
        <small>
          {sector.changedObjects}
          {french ? 'objets altérés' : 'altered objects'} ·
          {sector.opponentReads}
          {french ? 'lectures adverses' : 'opponent reads'} ·
          {sector.parcelStage.replaceAll('_', ' ')}
        </small>
      </div>
    {/if}
    <ol class="briefing-steps">
      {#if !desktop.current}
        <li>
          <kbd>{french ? 'Ruée' : 'Rush'}</kbd><span
            >{french ? 'Touche Ruée pour te rapprocher.' : 'Tap Rush to close the gap.'}</span
          >
        </li>
        <li>
          <kbd>{$t.arena.action.strike}</kbd><span
            >{french ? 'Touche Frapper quand tu es à portée.' : 'Tap Strike when in reach.'}</span
          >
        </li>
        <li>
          <kbd>{$t.arena.ui.guard}</kbd><span
            >{french
              ? 'Maintiens Garde ou touche Esquive pour reculer.'
              : 'Hold Guard or tap Evade to step back.'}</span
          >
        </li>
      {:else}
        <li>
          <kbd>{$t.arena.ui.moveKeys} · F</kbd>
          <span>
            <strong>{french ? 'Approche' : 'Close the gap'}</strong>
            {french
              ? ' Déplace-toi autour de l’adversaire ou utilise Ruée pour l’engager.'
              : ' Circle your opponent or use Rush to engage.'}
          </span>
        </li>
        <li>
          <kbd>{french ? 'CLIC' : 'CLICK'} · {clashKey('playerLight')}</kbd>
          <span>
            <strong>{french ? 'Enchaîne' : 'Keep attacking'}</strong>
            {french
              ? ' Lance une attaque légère pendant la ruée pour frapper dès que possible.'
              : ' Use a light attack during a rush to strike as soon as you are in range.'}
          </span>
        </li>
        <li>
          <kbd>{clashKey('playerGuard')} · R</kbd>
          <span>
            <strong>{french ? 'Défends-toi' : 'Defend'}</strong>
            {french
              ? ' Maintiens la garde ou esquive latéralement avec R et une direction.'
              : ' Hold guard or press R with a direction to dodge.'}
          </span>
        </li>
      {/if}
    </ol>
    <button bind:this={startButton} class="briefing-start" disabled={!ready} onclick={onStart}
      >{startLabel}</button
    >
  </div>
</div>

<style>
  .briefing-start {
    position: sticky;
    bottom: 0;
    touch-action: manipulation;
    z-index: 2;
    min-height: 48px;
  }
  .trial {
    display: grid;
    gap: 0.3rem;
    margin-bottom: 1rem;
    padding: 0.8rem;
    border-left: 2px solid #ffd700;
    background: #ffd7000d;
    font-size: 0.9rem;
    line-height: 1.4;
  }
  .trial strong,
  .trial kbd {
    color: #ffd700;
  }
</style>
