<script lang="ts">
  import type { ObjectiveProgress } from '$lib/hunt/contracts/progress'
  import { huntTime } from '$lib/hunt/presentation'

  interface Props {
    fr: boolean
    title: string
    seconds: number
    stage: number
    stages: number
    objectives: ObjectiveProgress[]
    roomName: (id: string | null) => string
    onHelp: () => void
    royalPatrol?: true
  }

  let { fr, title, seconds, stage, stages, objectives, roomName, onHelp, royalPatrol }: Props =
    $props()

  function label({ objective, current, target }: ObjectiveProgress) {
    switch (objective.kind) {
      case 'reach':
        return reachLabel(objective, current, target)
      case 'survive':
        return (fr ? 'Tenir ' : 'Survive ') + huntTime(current) + ' / ' + huntTime(target)
      case 'misdirect':
        return (fr ? 'Fausses pistes ' : 'False trails ') + current + ' / ' + target
      case 'exhaust-hunter':
        return fr ? 'Épuiser le chasseur' : 'Exhaust the hunter'
    }
  }
  function reachLabel(
    objective: Extract<ObjectiveProgress['objective'], { kind: 'reach' }>,
    current: number,
    target: number,
  ) {
    const name = roomName(objective.spaceId ?? null) || objective.terrain
    if (isRoyalShelter(objective)) return (fr ? 'Gagner le refuge · ' : 'Reach shelter · ') + name
    return objective.holdSeconds !== undefined
      ? (fr ? 'Observer ' : 'Observe ') +
          name +
          ' · ' +
          Math.floor(current + 1e-8) +
          '/' +
          target +
          ' s'
      : (fr ? 'Rejoindre ' : 'Reach ') + name
  }
  function isRoyalShelter(objective: Extract<ObjectiveProgress['objective'], { kind: 'reach' }>) {
    return royalPatrol && objective.terrain === 'woble' && objective.spaceId?.endsWith('-bathroom')
  }
</script>

<section class="mode-hud mode-hud-surface pointer-events-auto p-2 text-xs" aria-label={title}>
  <div class="flex items-start justify-between gap-2">
    <p class="font-semibold">{title}{stages > 1 ? ' · ' + (stage + 1) + '/' + stages : ''}</p>
    <time class="shrink-0 tabular-nums" aria-label={fr ? 'Temps restant' : 'Time remaining'}
      >{huntTime(seconds)}</time
    >
  </div>
  <ul class="mt-1 space-y-0.5">
    {#each objectives as objective (objective.objective)}
      <li class:text-emerald-200={objective.complete}>
        {#if objective.complete}<span aria-label={fr ? 'Accompli' : 'Complete'}>✓</span>{/if}
        {label(objective)}
      </li>
    {/each}
  </ul>
  <button type="button" class="mt-1 rounded px-2 py-1 text-sky-200 underline" onclick={onHelp}>
    {fr ? 'Aide et pause' : 'Help and pause'}
  </button>
</section>
