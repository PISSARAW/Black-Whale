<script lang="ts">
  import { locale, t } from '$lib/i18n'
  import type { Space } from '@black-whale/scene-kit/tour/types'
  import type { InfiltrationAction, InfiltrationState } from '$lib/infiltration/state'
  import { selectableWitnesses, currentAcquisition } from '$lib/infiltration/hatsuTargets'
  import { hatsuIntel, INFILTRATION_HATSU, planHatsu } from '$lib/infiltration/hatsu'
  import InfiltrationChoices from './InfiltrationChoices.svelte'
  import ModeCommand from '$lib/components/game/ModeCommand.svelte'
  import ModeHudGauge from '$lib/components/game/ModeHudGauge.svelte'
  import { missionTime, objectiveLabel } from './missionCopy'

  let {
    game,
    location,
    destination,
    objectiveId,
    actionBlocked,
    extraction,
    lockdownRemaining,
    feedback,
    saveFailed = false,
    scoutRooms,
    anchorRooms = [],
    powerOptions = [],
    spaceName,
    send,
    moveScout,
    act,
    openHelp,
  }: {
    game: InfiltrationState
    location: string
    destination: string
    objectiveId?: string
    actionBlocked?: string
    extraction: string
    lockdownRemaining: number
    feedback?: string
    saveFailed?: boolean
    scoutRooms: Space[]
    anchorRooms?: Space[]
    powerOptions?: { id: string; name: string; select: () => void }[]
    spaceName: (id: string) => string
    send: (action: InfiltrationAction) => void
    moveScout: (space: Space) => void
    act: () => void
    openHelp: () => void
  } = $props()

  const observations = $derived(game.missionProgress?.observedCourierSpaces?.length ?? 0)
  const alternatives = $derived(game.missionProgress?.objectiveSpaces ?? {})
  const hasChoice = $derived(
    !actionBlocked && (objectiveId === 'gain-trust' || objectiveId === 'assess-intelligence'),
  )
  const fr = $derived($locale === 'fr')
  const steps = $derived(
    game.hatsu.id === 'skill-hunter'
      ? fr
        ? [
            'Observer le hibou',
            'Interroger le garde',
            'Écouter sa réponse',
            'Poser sa paume sur le livre',
          ]
        : ['Observe the owl', 'Ask the guard', 'Hear the answer', 'Touch palm to book']
      : fr
        ? ['Drainer avec Steal Chain', 'Activer Emperor Time', 'Charger le prêt unique']
        : ['Drain with Steal Chain', 'Activate Emperor Time', 'Load the one-use loan'],
  )
  const actionLabel = $derived(
    game.social?.borrowSelection && !game.social.borrowed
      ? steps[currentAcquisition(game)?.stage ?? 0]
      : $t.infiltration.castHatsu,
  )
  const ability = $derived(INFILTRATION_HATSU.find((candidate) => candidate.id === game.hatsu.id))
  const plan = $derived(planHatsu(game))
  const targets = $derived(selectableWitnesses(game))
  const intel = $derived(hatsuIntel(game))
  const borrowed = $derived(
    INFILTRATION_HATSU.find((candidate) => candidate.id === game.social?.borrowed?.abilityId),
  )
  const missingConditions = $derived(plan.conditions.filter(({ met }) => !met))
  const remaining = $derived(missionTime(game.mission.duration - game.clock))
  const alertLabel = $derived(
    {
      normal: fr ? 'Normal' : 'Normal',
      doubt: fr ? 'Soupçons' : 'Suspicion',
      search: fr ? 'Recherche' : 'Search',
      lockdown: fr ? 'Confinement' : 'Lockdown',
      identified: fr ? 'Identifié' : 'Identified',
    }[game.alertLevel],
  )
</script>

<section
  class="infiltration-readout mode-hud mode-hud-surface absolute right-3 top-14 z-30 grid gap-2 p-3"
  data-tone="gold"
  aria-label={$t.infiltration.cover}
>
  <header class="flex items-start justify-between gap-2">
    <div>
      <h1 class="mode-hud-title">{$t.infiltration.missions[game.mission.id].name}</h1>
      <p class="text-xs text-slate-300">{location}</p>
    </div>
    <div class="grid justify-items-end gap-1">
      <span
        class="text-xs tabular-nums text-slate-200"
        aria-label={fr ? 'Temps restant' : 'Time remaining'}>{remaining}</span
      >
      <button
        type="button"
        class="mode-hud-button pointer-events-auto min-h-9 px-2 text-xs"
        onclick={openHelp}
      >
        {fr ? 'Aide' : 'Help'}
      </button>
    </div>
  </header>
  <div class="infiltration-vitals grid grid-cols-2 gap-3">
    <ModeHudGauge label={$t.infiltration.integrity} value={game.coverIntegrity} percent />
    <ModeHudGauge label={$t.infiltration.alert} value={game.alert} percent tone="danger" />
  </div>
  <p class="border-t border-white/15 pt-2 text-xs">
    <span class="mode-hud-label">{$t.infiltration.objective}</span>
    <strong
      >{objectiveLabel(objectiveId ?? 'extract', $locale)}{#if objectiveId === 'follow-courier'}
        · {observations}/2{/if}</strong
    >
    <span class="block text-slate-300">{destination}</span>
    {#if objectiveId === 'plant-device' && alternatives['plant-device']?.length === 2}
      <span class="block text-slate-300"
        >{fr ? 'Abrité' : 'Screened'} · {spaceName(alternatives['plant-device'][0])}</span
      >
      <span class="block text-slate-300"
        >{fr ? 'Exposé, plus de renseignements' : 'Exposed, more intelligence'} · {spaceName(
          alternatives['plant-device'][1],
        )}</span
      >
    {:else if objectiveId === 'replace-register' && alternatives['perform-duty']?.[0] && game.objectives.some((item) => item.id === 'perform-duty' && item.state === 'unknown')}
      <span class="block text-slate-300"
        >{fr ? 'Accès sous couverture' : 'Access under cover'} · {spaceName(
          alternatives['perform-duty'][0],
        )}</span
      >
    {/if}
    {#if game.objectives.every((item) => !item.required || item.kind === 'extract' || item.state !== 'unknown')}
      <span class="block text-slate-300"
        >{fr ? 'Retour possible' : 'Return available'} · {spaceName(game.extractionSpaceId)}</span
      >
    {/if}
  </p>
  <div class="infiltration-details grid gap-2">
    <p class="text-xs text-slate-200">
      {alertLabel}{#if lockdownRemaining > 0}
        · {missionTime(lockdownRemaining)}{/if}
    </p>
    {#if feedback}<p aria-live="polite" class="text-xs text-amber-200">{feedback}</p>{/if}
    <p class="text-xs text-slate-300">
      {ability?.name} · {game.hatsu.aura} aura · {game.hatsu.uses}
      {$t.infiltration.uses}
    </p>
    {#if borrowed && game.social?.borrowed}
      <p class="text-xs text-fuchsia-200">
        {borrowed.name} · {game.social.borrowed.remainingUses}
        {$t.infiltration.uses}
      </p>
    {/if}
    {#each intel as item (item.witnessId)}
      <p class="text-xs text-sky-200">
        {$t.infiltration.witnesses[item.witnessId]} · {spaceName(item.spaceId)}
        {#if item.reporting !== null}
          · {item.reporting
            ? fr
              ? 'Signalement transmis'
              : 'Report made'
            : fr
              ? 'Aucun signalement'
              : 'No report'}{/if}
      </p>
    {/each}
  </div>
</section>

<div
  class="infiltration-actions mode-hud mode-hud-surface absolute right-3 z-30 grid gap-2 p-2"
  data-tone="gold"
>
  <div class="infiltration-primary">
    {#if extraction === 'locked'}
      <p role="status" class="w-full text-xs text-amber-200">
        {fr ? 'Sortie verrouillée' : 'Exit locked'}{#if lockdownRemaining > 0}
          · {missionTime(lockdownRemaining)}{/if}
      </p>
    {:else if extraction === 'objectives'}
      <p class="w-full text-xs text-amber-200">
        {fr ? 'Objectifs requis en cours' : 'Required objectives pending'}
      </p>
    {/if}
    {#if hasChoice && extraction !== 'available'}
      <div class="infiltration-choice mode-hud-actions overflow-auto">
        <InfiltrationChoices {game} {objectiveId} {spaceName} {send} />
      </div>
    {:else if extraction === 'available' || objectiveId}
      <ModeCommand
        label={objectiveLabel(
          extraction === 'available' ? 'extract' : (objectiveId ?? 'extract'),
          $locale,
        )}
        shortcut="F"
        primary
        disabled={extraction !== 'available' && !!actionBlocked}
        onclick={act}
      />
      {#if extraction !== 'available' && actionBlocked}<p class="w-full text-xs text-amber-200">
          {actionBlocked}
        </p>{/if}
    {/if}
  </div>
  <div class="infiltration-secondary mode-hud-actions justify-end">
    {#each targets as target (target.id)}
      <button
        type="button"
        class="mode-hud-button"
        aria-pressed={game.hatsu.targetWitnessId === target.id}
        onclick={() => send({ type: 'TARGET_HATSU', witnessId: target.id })}
        >{$t.infiltration.witnesses[target.id]}</button
      >
    {/each}
    {#each anchorRooms as room (room.id)}
      <button
        type="button"
        class="mode-hud-button"
        aria-pressed={game.hatsu.targetSpaceId === room.id}
        onclick={() => send({ type: 'TARGET_HATSU', spaceId: room.id })}
      >
        {fr ? 'Ancrage' : 'Anchor'} · {fr ? room.nameFr : room.name}
      </button>
    {/each}
    {#each powerOptions as power (power.id)}
      <button
        type="button"
        class="mode-hud-button"
        aria-pressed={game.social?.borrowSelection === power.id}
        onclick={power.select}>{power.name}</button
      >
    {/each}
    {#if game.hatsu.scout?.active}
      {#each scoutRooms as room (room.id)}
        <button type="button" onclick={() => moveScout(room)} class="mode-hud-button">
          {fr ? 'Sonde' : 'Scout'} · {fr ? room.nameFr : room.name}
        </button>
      {/each}
      <button type="button" onclick={() => send({ type: 'SCOUT_RECALL' })} class="mode-hud-button">
        {$t.infiltration.hatsuInteractive.recall}
      </button>
    {/if}
    <ModeCommand
      label={game.player.nen === 'zetsu' ? 'Ten' : 'Zetsu'}
      shortcut={game.player.nen === 'zetsu' ? 'T' : 'X'}
      onclick={() => send({ type: 'ZETSU' })}
    />
    <ModeCommand
      label={$t.infiltration.divert}
      shortcut="V"
      disabled={!!game.diversion}
      onclick={() => send({ type: 'DIVERT' })}
    />
    <ModeCommand
      label={actionLabel}
      shortcut="L H"
      keyLabel="L"
      disabled={!plan.available}
      onclick={() => send({ type: 'CAST_HATSU' })}
    />
    {#if missingConditions.length}
      <ul
        class="w-full text-xs text-slate-300"
        aria-label={fr ? 'Conditions du Hatsu' : 'Hatsu conditions'}
      >
        {#each missingConditions as condition (condition.id)}
          <li>{$t.infiltration.hatsuConditions[condition.id]}</li>
        {/each}
      </ul>
    {/if}
  </div>
</div>

{#if saveFailed}
  <p
    role="status"
    class="absolute inset-x-0 top-0 z-30 bg-black/80 p-2 text-center text-xs text-amber-100"
  >
    {$locale === 'fr' ? 'La sauvegarde locale est indisponible.' : 'Local saving is unavailable.'}
  </p>
{/if}

<style>
  .infiltration-readout {
    width: min(23rem, calc(100% - 1.5rem));
    pointer-events: none;
  }

  .infiltration-actions {
    bottom: max(0.75rem, env(safe-area-inset-bottom));
    width: max-content;
    max-width: min(32rem, calc(100% - 1.5rem));
    grid-template-rows: auto minmax(0, 1fr);
    max-height: 11rem;
  }

  .infiltration-primary {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 0.3rem;
  }

  .infiltration-choice {
    max-height: 7rem;
    overscroll-behavior: contain;
  }

  .infiltration-secondary {
    overflow: auto;
    overscroll-behavior: contain;
  }

  @media (max-width: 640px) {
    .infiltration-readout {
      max-width: calc(100% - 5.5rem);
    }
  }

  @media (pointer: coarse) {
    .infiltration-actions {
      bottom: calc(11.25rem + env(safe-area-inset-bottom));
    }
  }

  @media (pointer: coarse) and (max-height: 480px) {
    .infiltration-readout {
      top: max(0.5rem, env(safe-area-inset-top));
      width: min(21rem, calc(100% - 9rem));
      padding: 0.5rem;
    }

    .infiltration-vitals {
      display: none;
    }

    .infiltration-details {
      max-height: 2rem;
      overflow: auto;
      pointer-events: auto;
    }

    .infiltration-actions {
      bottom: max(0.5rem, env(safe-area-inset-bottom));
      width: min(21rem, calc(100% - 9rem));
      max-height: min(10rem, 48%);
    }

    .infiltration-choice {
      max-height: 5.5rem;
    }
  }
</style>
