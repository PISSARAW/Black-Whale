<script lang="ts">
  import { onMount } from 'svelte'
  import { locale, t } from '$lib/i18n'
  import type { MissionId } from '$lib/infiltration/missions/types'
  import { infiltrationControls, missionInstruction } from './missionCopy'

  let { mission, onClose }: { mission: MissionId; onClose: () => void } = $props()
  let dialog: HTMLDialogElement
  const fr = $derived($locale === 'fr')
  onMount(() => dialog.showModal())
</script>

<dialog
  bind:this={dialog}
  aria-labelledby="infiltration-help-title"
  oncancel={(event) => {
    event.preventDefault()
    onClose()
  }}
  class="m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-lg overflow-y-auto overscroll-contain rounded-md border border-slate-700 bg-[#0a0f16] text-white backdrop:bg-[#020617]/90"
>
  <header
    class="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-800 bg-[#0a0f16] px-4 py-2"
  >
    <h2 id="infiltration-help-title" class="font-bold">
      {fr ? 'Aide Infiltration' : 'Infiltration help'}
    </h2>
    <button type="button" class="min-h-11 rounded border border-slate-500 px-3" onclick={onClose}>
      {fr ? 'Fermer' : 'Close'}
    </button>
  </header>
  <div class="space-y-3 p-4">
    <h3 class="font-semibold">{$t.infiltration.missions[mission].name}</h3>
    <p class="text-sm text-slate-300">{missionInstruction(mission, $locale)}</p>
    <dl class="grid gap-2 text-sm sm:grid-cols-2">
      {#each infiltrationControls as control (control.description)}
        <div class="rounded border border-slate-800 p-2">
          <dt class="font-mono font-semibold">{control.keys.join(' · ')}</dt>
          <dd class="text-slate-300">{fr ? control.descriptionFr : control.description}</dd>
        </div>
      {/each}
    </dl>
  </div>
</dialog>
