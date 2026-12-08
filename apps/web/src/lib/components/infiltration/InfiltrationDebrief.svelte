<script lang="ts">
  import InfiltrationEvidence from './InfiltrationEvidence.svelte'
  import { missionTime } from './missionCopy'
  import { onMount } from 'svelte'
  import { locale, t } from '$lib/i18n'
  import { discretionScore, evaluateRun } from '$lib/infiltration/balance'
  import { causalTimeline, debriefAxes } from '$lib/infiltration/debrief'
  import type { InfiltrationState } from '$lib/infiltration/state'
  import { theShip } from '$lib/tour/blueprint'
  import {
    infiltrationResultCopy,
    timelineActor,
    timelineDescription,
  } from './infiltrationResultCopy'

  let {
    game,
    onRestart,
    onFightToEscape,
  }: {
    game: InfiltrationState
    onRestart: () => void
    onFightToEscape?: () => void
  } = $props()

  let title: HTMLHeadingElement
  const ship = theShip()
  const labels = $derived($t.infiltration)
  const copy = $derived(infiltrationResultCopy($locale))
  const verdict = $derived(debriefAxes(game))
  const discretion = $derived(discretionScore(game))
  const timeline = $derived(causalTimeline(game))
  const style = $derived(evaluateRun(game).style)

  function roomName(spaceId: string): string {
    const space = ship.spaces.get(spaceId)
    return ($locale === 'fr' ? space?.nameFr : space?.name) ?? copy.unknownRoom
  }

  onMount(() => title?.focus({ preventScroll: true }))
</script>

<section
  data-testid="infiltration-debrief"
  class="absolute inset-0 z-[70] overflow-y-auto overscroll-contain bg-slate-950/95 p-3 sm:p-6"
  aria-labelledby="infiltration-debrief-title"
>
  <article class="mx-auto max-w-4xl rounded border border-slate-700 bg-[#0a0f16]">
    <header class="border-b border-slate-800 p-4 sm:p-8">
      <p class="text-sm text-slate-300">{labels.missions[game.mission.id].name}</p>
      <h1
        id="infiltration-debrief-title"
        bind:this={title}
        tabindex="-1"
        class="mt-2 text-3xl font-bold text-white focus:outline-none sm:text-4xl"
      >
        {labels.outcomes[game.outcome]}
      </h1>
      <div class="mt-4 flex flex-wrap items-baseline gap-x-6 gap-y-2 text-sm text-slate-300">
        <p>{labels.score} <strong class="text-2xl text-cyan-300">{discretion.score}/100</strong></p>
        <p>
          {$locale === 'fr' ? 'Temps en mission' : 'Time in mission'}
          <strong class="text-white">{missionTime(game.clock)}</strong>
        </p>
        <p>{labels.runStyle} <strong class="text-white">{labels.styles[style]}</strong></p>
      </div>
    </header>

    <div class="p-4 sm:p-8">
      <dl class="grid min-w-0 gap-3 sm:grid-cols-3">
        <div class="min-w-0 rounded border border-slate-800 p-3">
          <dt class="text-sm text-slate-300">{labels.v3.objectiveAxis}</dt>
          <dd class="break-words font-semibold text-white">{copy.values[verdict.material]}</dd>
        </div>
        <div class="min-w-0 rounded border border-slate-800 p-3">
          <dt class="text-sm text-slate-300">{labels.v3.informationAxis}</dt>
          <dd class="break-words font-semibold text-white">{copy.values[verdict.information]}</dd>
        </div>
        <div class="min-w-0 rounded border border-slate-800 p-3">
          <dt class="text-sm text-slate-300">{labels.v3.coverAxis}</dt>
          <dd class="break-words font-semibold text-white">{copy.values[verdict.cover]}</dd>
        </div>
      </dl>

      <details class="mt-5 rounded border border-slate-800 p-3">
        <summary class="cursor-pointer font-semibold text-white">{copy.scoreDetails}</summary>
        <dl class="mt-3 space-y-2 text-sm text-slate-300">
          <div class="flex justify-between gap-3">
            <dt>{copy.baseScore}</dt>
            <dd>100</dd>
          </div>
          <div class="flex justify-between gap-3">
            <dt>{copy.peakAlert}</dt>
            <dd>−{discretion.peakAlert}</dd>
          </div>
          <div class="flex justify-between gap-3">
            <dt>{copy.discoveryPenalty} ({game.metrics.tracesDiscovered})</dt>
            <dd>−{discretion.discoveryPenalty}</dd>
          </div>
          <div class="flex justify-between gap-3">
            <dt>{copy.activeTracePenalty} ({game.traces.length})</dt>
            <dd>−{discretion.activeTracePenalty}</dd>
          </div>
        </dl>
      </details>

      <dl class="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-300">
        <div class="flex gap-2">
          <dt>{labels.reports}</dt>
          <dd class="font-semibold text-white">{game.reports.length}</dd>
        </div>
        <div class="flex gap-2">
          <dt>{labels.discoveredTraces}</dt>
          <dd class="font-semibold text-white">{game.metrics.tracesDiscovered}</dd>
        </div>
        <div class="flex gap-2">
          <dt>{copy.activeTraces}</dt>
          <dd class="font-semibold text-white">{game.traces.length}</dd>
        </div>
      </dl>

      <InfiltrationEvidence {game} {roomName} />

      {#if timeline.length}
        <details class="mt-5 rounded border border-slate-800 p-3">
          <summary class="cursor-pointer font-semibold text-white">{copy.timeline}</summary>
          <ol class="mt-3 divide-y divide-slate-800 text-sm">
            {#each timeline as event, index (index)}
              <li class="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 py-2">
                <span class="tabular-nums text-cyan-300">
                  {event.at.toLocaleString($locale, { maximumFractionDigits: 1 })} s
                </span>
                <div class="min-w-0 break-words">
                  <p class="font-semibold text-slate-200">{timelineDescription(event, copy)}</p>
                  <p class="text-slate-300">
                    {timelineActor(event.actor, copy, labels.witnesses)}
                    {#if event.spaceId}
                      · {roomName(event.spaceId)}{/if}
                  </p>
                </div>
              </li>
            {/each}
          </ol>
        </details>
      {/if}

      {#if game.witnesses.length}
        <details class="mt-5 rounded border border-slate-800 p-3">
          <summary class="cursor-pointer font-semibold text-white">{copy.witnessReports}</summary>
          <ul class="mt-3 grid gap-3 sm:grid-cols-3">
            {#each game.witnesses as witness (witness.id)}
              <li
                class="min-w-0 break-words rounded border border-slate-800 p-3 text-sm text-slate-300"
              >
                <h2 class="font-semibold text-white">{labels.witnesses[witness.id]}</h2>
                <p>
                  {labels.beliefs[witness.belief.identity]} · {Math.round(witness.belief.certainty)} %
                </p>
                <p>{witness.belief.reported ? labels.reported : labels.unreported}</p>
              </li>
            {/each}
          </ul>
        </details>
      {/if}

      <div class="mt-5 flex flex-col gap-3 sm:flex-row">
        {#if onFightToEscape}
          <button
            type="button"
            onclick={onFightToEscape}
            class="min-h-11 rounded border border-amber-400/60 bg-amber-950/40 px-4 py-2 text-amber-200 hover:bg-amber-950"
          >
            {copy.fightToEscape}
          </button>
        {/if}
        <button
          type="button"
          onclick={onRestart}
          class="min-h-11 rounded border border-slate-700 bg-slate-800 px-4 py-2 font-semibold text-white hover:bg-slate-700"
        >
          {labels.again}
        </button>
      </div>
    </div>
  </article>
</section>
