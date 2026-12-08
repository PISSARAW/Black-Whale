<script lang="ts">
  import { onMount } from 'svelte'
  import { locale, t } from '$lib/i18n'
  import { planMissionAction } from '$lib/infiltration/missions/interactions'
  import { objectivesPermitExtraction } from '$lib/infiltration/missions/objectives'
  import type { InfiltrationSave } from '$lib/infiltration/persistence'
  import { theShip } from '$lib/tour/blueprint'
  import { infiltrationResultCopy } from './infiltrationResultCopy'
  import { missionInstruction, missionTime, objectiveLabel } from './missionCopy'

  let {
    save,
    onResume,
    onNewMission,
  }: { save: InfiltrationSave; onResume: () => void; onNewMission: () => void } = $props()

  let dialog: HTMLDialogElement
  const ship = theShip()
  const labels = $derived($t.infiltration)
  const copy = $derived(infiltrationResultCopy($locale))
  const space = $derived(ship.spaces.get(save.state.player.spaceId ?? ''))
  const roomName = $derived(($locale === 'fr' ? space?.nameFr : space?.name) ?? copy.unknownRoom)
  const clock = $derived(missionTime(save.state.mission.duration - save.state.clock))
  const plan = $derived(planMissionAction(save.state))
  const currentObjective = $derived.by(() => {
    if (plan) return objectiveLabel(plan.objectiveId, $locale)
    if (objectivesPermitExtraction(save.state.objectives)) return copy.reachExtraction
    return missionInstruction(save.state.mission.id, $locale)
  })

  onMount(() => dialog.showModal())
</script>

<dialog
  bind:this={dialog}
  aria-labelledby="infiltration-resume-title"
  oncancel={(event) => event.preventDefault()}
  class="m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-lg overflow-y-auto overscroll-contain rounded border border-slate-700 bg-[#0a0f16] text-white backdrop:bg-[#020617]/90"
>
  <article class="p-4 sm:p-8">
    <p class="text-sm text-slate-300">{copy.resumeTitle}</p>
    <h1 id="infiltration-resume-title" class="mt-2 text-2xl font-bold text-white sm:text-3xl">
      {labels.missions[save.state.mission.id].name}
    </h1>
    <p class="mt-3 break-words text-slate-300">{roomName}</p>
    <p class="mt-1 text-slate-300">
      {copy.remainingTime} <strong class="text-white">{clock}</strong>
    </p>
    <dl class="mt-3 break-words text-slate-300">
      <dt class="text-sm">{copy.currentObjective}</dt>
      <dd class="font-semibold text-white">{currentObjective}</dd>
    </dl>

    <div class="mt-5 flex flex-col gap-3 sm:flex-row">
      <button
        type="button"
        onclick={onResume}
        class="min-h-11 rounded bg-cyan-400 px-4 py-2 font-semibold text-slate-950 hover:bg-cyan-300"
      >
        {copy.resume}
      </button>
      <button
        type="button"
        onclick={onNewMission}
        class="min-h-11 rounded border border-slate-700 px-4 py-2 font-semibold text-white hover:bg-slate-800"
      >
        {copy.newMission}
      </button>
    </div>
  </article>
</dialog>
