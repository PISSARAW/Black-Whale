<script lang="ts">
  import type { Row, Model } from '$lib/scenarios/model'
  import { maxSteps } from '$lib/scenarios/model'
  import type { Person } from '../people'
  import { signed, interpretation, tone } from '../decisions'
  import Face from '../Face.svelte'
  import Icon from '../../theories/workspace/Icon.svelte'

  let {
    rows,
    leaders,
    model,
    select,
    scrub,
    play,
    playing,
    fr,
    split,
    info,
  }: {
    rows: Row[]
    leaders: Person[]
    model: Model
    select: (id: string) => void
    scrub: (step: number) => void
    play: () => void
    playing: boolean
    fr: boolean
    split: boolean
    info: () => void
  } = $props()
  const step = $derived(model.steps)
  const impacts = $derived(rows.filter((r) => r.id !== model.source))
  const steps = Array.from({ length: maxSteps + 1 }, (_, i) => i)
  const delta = (i: number) =>
    Math.max(0, ...impacts.map((r) => Math.abs(r.values[i] - r.baseline[i])))
  const peak = $derived(Math.max(15, ...steps.map(delta)))
  const y = (i: number) => 25 - (19 * delta(i)) / peak
  const path = $derived(steps.map((i) => [i * 100, y(i)].join(',')).join(' '))
  const title = $derived(fr ? 'Conséquences' : 'Consequences')
</script>

<div class="cb-ribbon">
  <div class="cb-time">
    <button
      class="cb-play"
      onclick={play}
      aria-label={playing ? 'Pause' : fr ? 'Lire les étapes' : 'Play steps'}
      ><Icon name={playing ? 'pause' : 'play'} filled size={16} /></button
    >
    <output for="scenario-step">{fr ? 'Étape' : 'Step'} <b>{step}</b> / {maxSteps}</output>
    <div
      class="cb-track"
      title={(fr ? 'Écart maximal à cette étape' : 'Largest difference at this step') +
        ' · ' +
        delta(step)}
    >
      <svg viewBox="0 0 600 34" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 25H600" fill="none" stroke="#799097" stroke-dasharray="4 4" />
        <polyline
          points={path}
          fill="none"
          stroke="#eac27d"
          stroke-width="1.55"
          vector-effect="non-scaling-stroke"
        />
      </svg>
      {#each steps as i (i)}
        <i
          style:left={(100 * i) / maxSteps + '%'}
          style:top={y(i) + 'px'}
          class:passed={i <= step}
          class:now={i === step}
        ></i>
      {/each}
      <input
        type="range"
        min="0"
        max={maxSteps}
        id="scenario-step"
        aria-label={fr ? 'Étape de la simulation' : 'Simulation step'}
        value={step}
        oninput={(e) => scrub(e.currentTarget.valueAsNumber)}
      />
    </div>
    <button
      aria-label={fr ? 'Étape précédente' : 'Previous step'}
      disabled={!step}
      onclick={() => scrub(step - 1)}><Icon name="right" size={17} /></button
    >
    <button
      aria-label={fr ? 'Étape suivante' : 'Next step'}
      disabled={step === maxSteps}
      onclick={() => scrub(step + 1)}><Icon name="right" size={17} /></button
    >
  </div>
  <section class="cb-summary" aria-label={title}>
    <button
      class="cb-explain"
      onclick={info}
      aria-label={fr ? 'Comprendre les écarts' : 'Understanding changes'}
      >{title}<Icon name="info" size={15} /></button
    >
    {#each impacts as r (r.id)}
      {@const p = leaders.find((p) => p.camp === r.id)!}
      {@const diff = r.values[step] - r.baseline[step]}
      <button class="cb-result" onclick={() => select(r.id)}>
        <Face id={p.id} size={31} />
        <span
          ><strong>{p.name}</strong><small
            >{split
              ? signed(r.baseline[step]) + ' → ' + signed(r.values[step])
              : interpretation(r, step, fr)}</small
          ></span
        >
        <b class={tone(diff)}>{signed(diff)}</b>
      </button>
    {/each}
  </section>
</div>
