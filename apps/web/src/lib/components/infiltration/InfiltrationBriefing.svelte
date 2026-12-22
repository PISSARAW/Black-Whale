<script lang="ts">
  import { equipNen } from '$lib/nen/loadout'
  import { onMount } from 'svelte'
  import { locale, t } from '$lib/i18n'
  import { INFILTRATION_HATSU, type ForgerySurface } from '$lib/infiltration/hatsu'
  import { MISSIONS } from '$lib/infiltration/missions/definitions'
  import type { MissionId } from '$lib/infiltration/missions/types'
  import type { CampaignState } from '$lib/infiltration/campaign'
  import type { InfiltrationAction, InfiltrationState } from '$lib/infiltration/state'
  import type { CoverRole } from '$lib/infiltration/social/cover'
  import { theShip } from '$lib/tour/blueprint'
  import { missionInstruction, missionTime, objectiveLabel } from './missionCopy'

  let {
    game,
    campaign,
    onMission,
    onVariant,
    onTraining,
    send,
    onBegin,
  }: {
    game: InfiltrationState
    campaign: CampaignState
    onMission: (id: MissionId) => void
    onVariant: (id: string) => void
    onTraining: (training: boolean) => void
    send: (action: InfiltrationAction) => void
    onBegin: () => void
  } = $props()

  const surfaces: ForgerySurface[] = ['work-order', 'door-sign', 'register-copy']
  const identities: CoverRole[] = ['maintenance', 'security', 'service', 'messenger']
  const mission = $derived(MISSIONS[game.mission.id])
  const fr = $derived($locale === 'fr')
  const sourceRoom = $derived(theShip().spaces.get(game.campaignPressure.sourceRoomId ?? ''))
  let dialog: HTMLDialogElement
  onMount(() => {
    if (dialog?.isConnected && !dialog.open) dialog.showModal()
  })
</script>

<dialog
  bind:this={dialog}
  aria-labelledby="mission-title"
  oncancel={(event) => event.preventDefault()}
  class="m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-4xl overflow-y-auto overscroll-contain rounded-md border border-slate-700 bg-[#0a0f16] text-white backdrop:bg-[#020617]/90"
>
  <header
    class="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-[#0a0f16] px-4 py-4 sm:px-7"
  >
    <h1 id="mission-title" class="text-2xl font-black">{$t.infiltration.title}</h1>
    <button
      type="button"
      class="rounded bg-cyan-400 px-4 py-2.5 font-bold text-slate-950"
      onclick={onBegin}
    >
      {$t.infiltration.begin}
    </button>
  </header>

  <div class="grid gap-6 p-4 sm:p-7">
    <p class="text-xs text-slate-300">
      {$t.infiltration.v3.campaign} · {campaign.completed.length}
      {$t.infiltration.v3.operations} ·
      {campaign.knownSpaces.length}
      {$t.infiltration.v3.knownAreas}
    </p>
    <div class="space-y-2 rounded border border-slate-700 p-3 text-sm text-slate-300">
      <label class="flex min-h-11 items-center gap-2">
        <input
          type="checkbox"
          checked={!!game.training}
          onchange={(event) => onTraining(event.currentTarget.checked)}
        />
        {fr ? 'Entraînement' : 'Training'}
      </label>
      {#if game.training}
        <p>
          {fr
            ? 'Même variante et même graine, sans conséquences de campagne.'
            : 'Same variant and seed, with campaign consequences disabled.'}
        </p>
      {:else}
        {#if game.campaignPressure.integrityCeiling < 100}
          <p>
            {fr ? 'Couverture déjà compromise' : 'Cover was previously compromised'} · {game
              .campaignPressure.integrityCeiling}%
          </p>
        {/if}
        {#if game.campaignPressure.alertFloor !== 'normal'}
          <p>
            {game.campaignPressure.alertFloor === 'search'
              ? fr
                ? 'Les gardes commencent en recherche.'
                : 'The guards start in search mode.'
              : fr
                ? 'Les gardes commencent avec des soupçons.'
                : 'The guards start suspicious.'}
          </p>
        {/if}
        {#if sourceRoom}
          <p>
            {fr ? 'Accès fourni par l’intendant' : 'Access provided by the steward'} · {fr
              ? sourceRoom.nameFr
              : sourceRoom.name}
          </p>
        {/if}
      {/if}
    </div>
    <fieldset>
      <legend class="mb-2 text-sm font-bold text-amber-300">{$t.infiltration.chooseMission}</legend>
      <div class="grid gap-2 sm:grid-cols-3">
        {#each Object.values(MISSIONS) as choice (choice.id)}
          <button
            type="button"
            aria-pressed={mission.id === choice.id}
            class="rounded border border-slate-700 px-3 py-2 text-left aria-pressed:border-amber-400"
            onclick={() => onMission(choice.id)}
          >
            <strong class="block text-sm">{$t.infiltration.missions[choice.id].name}</strong>
            <span class="text-xs text-slate-300">{$t.infiltration.missions[choice.id].goal}</span>
          </button>
        {/each}
      </div>
    </fieldset>

    <section
      aria-label={fr ? 'Ordre de mission' : 'Mission orders'}
      class="rounded border border-slate-700 p-3"
    >
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="font-bold">{$t.infiltration.missions[mission.id].name}</h2>
        <span class="text-sm tabular-nums text-slate-300">{missionTime(game.mission.duration)}</span
        >
      </div>
      <p class="mt-1 text-sm text-slate-200">{missionInstruction(mission.id, $locale)}</p>
      <ul class="mt-2 text-sm text-slate-300">
        {#each mission.objectives.filter((item) => !item.secret) as item (item.id)}
          <li>
            {objectiveLabel(item.id, $locale)}{item.required
              ? ''
              : fr
                ? ' · Facultatif'
                : ' · Optional'}
          </li>
        {/each}
      </ul>
      <fieldset class="mt-3">
        <legend class="text-sm font-bold">{fr ? 'Variante' : 'Variant'}</legend>
        <div class="mt-1 flex gap-2">
          {#each mission.variants as variant, index (variant.id)}
            <button
              type="button"
              aria-pressed={variant.id === game.mission.variantId}
              aria-label={`${fr ? 'Variante' : 'Variant'} ${String.fromCharCode(65 + index)}`}
              class="min-h-11 min-w-11 rounded border border-slate-700 aria-pressed:border-amber-400"
              onclick={() => onVariant(variant.id)}>{String.fromCharCode(65 + index)}</button
            >
          {/each}
        </div>
      </fieldset>
    </section>

    <fieldset>
      <legend class="mb-2 text-sm font-bold text-fuchsia-300">{$t.infiltration.chooseHatsu}</legend>
      <div class="grid gap-2 sm:grid-cols-3">
        {#each INFILTRATION_HATSU as ability, index (ability.id)}
          <button
            type="button"
            aria-pressed={game.hatsu.id === ability.id}
            aria-keyshortcuts={index < 9 ? String(index + 1) : undefined}
            class="rounded border border-slate-700 p-3 text-left aria-pressed:border-fuchsia-400"
            onclick={() => equipNen(ability.id)}
          >
            <strong class="block text-sm">{ability.name}</strong>
            <span class="text-xs text-fuchsia-200">{$t.infiltration.hatsuRoles[ability.role]}</span>
            <span class="block text-xs text-slate-300"
              >{ability.cost} aura · {ability.uses} {$t.infiltration.uses}</span
            >
          </button>
        {/each}
      </div>
    </fieldset>

    {#if game.hatsu.id === 'texture-surprise'}
      <fieldset>
        <legend class="font-bold">{fr ? 'Surface à maquiller' : 'Forgery surface'}</legend>
        <div class="mt-2 flex flex-wrap gap-2">
          {#each surfaces as surface (surface)}
            <button
              type="button"
              aria-pressed={game.hatsu.forgerySurface === surface}
              class="min-h-11 rounded border border-slate-700 px-3 aria-pressed:border-fuchsia-400"
              onclick={() => send({ type: 'CONFIGURE_HATSU', forgerySurface: surface })}
            >
              {$t.infiltration.hatsuInteractive.surfaces[surface]}
            </button>
          {/each}
        </div>
      </fieldset>
    {:else if game.hatsu.id === 'illumi-needle-people'}
      <fieldset>
        <legend class="font-bold">{fr ? 'Identité de couverture' : 'Cover identity'}</legend>
        <div class="mt-2 flex flex-wrap gap-2">
          {#each identities as identity (identity)}
            <button
              type="button"
              aria-pressed={game.hatsu.disguiseIdentity === identity}
              class="min-h-11 rounded border border-slate-700 px-3 aria-pressed:border-fuchsia-400"
              onclick={() => send({ type: 'CONFIGURE_HATSU', disguiseIdentity: identity })}
            >
              {$t.infiltration.hatsuInteractive.identities[identity]}
            </button>
          {/each}
        </div>
      </fieldset>
    {/if}
  </div>
</dialog>
