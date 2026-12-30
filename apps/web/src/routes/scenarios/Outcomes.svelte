<script lang="ts">
  import { locale } from '$lib/i18n'
  import type { Model, Row, Tie } from '$lib/scenarios/model'
  import Icon from '../theories/workspace/Icon.svelte'
  import { actorName, interpretation, reading, signed, storyText, tone } from './decisions'
  import type { Person } from './people'
  import type { View } from './Options.svelte'
  import Face from './Face.svelte'

  let {
    rows,
    model,
    people,
    person,
    story,
    ties,
    open,
    select,
    fold,
  }: {
    rows: Row[]
    model: Model
    people: Person[]
    person?: Person
    story: Tie
    ties: Tie[]
    open: (view: View) => void
    select: (id: string) => void
    fold: () => void
  } = $props()
  const fr = $derived($locale === 'fr')
  const step = $derived(model.steps)
  const target = $derived(story.to === model.source ? story.from : story.to)
  const outcomes = $derived(
    rows
      .filter((r) => r.id !== model.source)
      .sort(
        (a, b) =>
          Number(b.id === target) - Number(a.id === target) ||
          Math.abs(b.delta) - Math.abs(a.delta),
      ),
  )
  const context = $derived.by(() => {
    if (!step) return fr ? 'Situation de départ' : 'Starting point'
    if (!model.omitted && model.response === 0.5) return fr ? 'Situation de référence' : 'Baseline'
    if (!ties.some((t) => t.id === story.id))
      return fr
        ? 'Le lien choisi est hors de ce réseau.'
        : 'The selected link is outside this network.'
    return storyText(story, fr).reference
  })
  const label = $derived(fr ? 'Conséquences' : 'Consequences')
  const focused = $derived(rows.find((r) => r.id === person?.camp))
  const changes = (r: Row) => r.values.map((v, i) => v - r.baseline[i])
  const points = (values: number[], x: number, y: (n: number) => number) =>
    values.map((n, i) => [i * x, y(n)].join(',')).join(' ')
  const plotY = (n: number) => 44 - n * 0.38
</script>

{#if person && focused}
  {@const fixed = focused.id === model.source}
  {@const delta = changes(focused)[step]}
  <section class="drawer paper" aria-label={person.name}>
    <div class="line header">
      <button
        class="mini"
        aria-label={fr ? 'Retour aux conséquences' : 'Back to consequences'}
        onclick={() => select('')}><Icon name="back" /></button
      >
      <h2>{person.name}</h2>
      <button
        class="mini"
        aria-label={fr ? 'Fermer le détail' : 'Close details'}
        onclick={() => select('')}><Icon name="close" /></button
      >
    </div>
    <div class="line idline">
      <Face id={person.id} size={39} />
      <div>
        <b>{person.minor ? actorName(focused) : person.role}</b>
        {fixed ? (fr ? 'Position fixe' : 'Fixed position') : interpretation(focused, step, fr)}
      </div>
      <strong class={'push ' + tone(delta)}>{signed(delta)}</strong>
    </div>
    <p class="analysis-text">
      {fixed
        ? fr
          ? 'Le camp à l’origine du scénario garde sa position à chaque étape.'
          : 'The initiating camp keeps its position at every step.'
        : reading(focused, model, fr)}
    </p>
    <div class="line chart-key">
      <span
        ><i class="ref"></i>{fr ? 'Référence' : 'Baseline'}
        <b>{signed(focused.baseline[step])}</b></span
      >
      <span><i></i>{fr ? 'Scénario' : 'Scenario'} <b>{signed(focused.values[step])}</b></span>
    </div>
    <svg class="plot" viewBox="0 0 240 104" aria-hidden="true">
      <path d="M0 6H240 M0 44H240 M0 82H240" stroke="var(--line)" />
      <path
        d={'M' + step * 40 + ' 1v85'}
        stroke="var(--sub)"
        opacity=".55"
        stroke-dasharray="2 3"
      />
      <polyline
        points={points(focused.baseline, 40, plotY)}
        fill="none"
        stroke="var(--sub)"
        stroke-width="1.7"
        stroke-dasharray="4 4"
      />
      <polyline
        points={points(focused.values, 40, plotY)}
        fill="none"
        stroke="var(--blue)"
        stroke-width="2.3"
        stroke-linejoin="round"
      />
      <circle
        cx={step * 40}
        cy={plotY(focused.values[step])}
        r="4"
        fill="var(--blue)"
        stroke="var(--paper)"
        stroke-width="1.5"
      />
      {#each focused.values as _, i (i)}
        <text
          x={i * 40}
          y="101"
          font-size="11"
          text-anchor="middle"
          fill={i === step ? 'var(--blue)' : 'var(--sub)'}>{i}</text
        >
      {/each}
    </svg>
    <div class="divider"></div>
    <button class="fact" onclick={() => open({ kind: 'steps', row: focused })}
      ><Icon name="list" />{fr ? 'Détail par étape' : 'Step breakdown'}<Icon name="right" /></button
    >
    <button class="fact" onclick={() => open({ kind: 'relations', camp: focused.id })}
      ><Icon name="branch" />{fr ? 'Relations documentées' : 'Documented relationships'}
      <small>{ties.filter((t) => [t.from, t.to].includes(focused.id)).length}</small><Icon
        name="right"
      /></button
    >
  </section>
{:else}
  <section class="outcomes paper" aria-label={label}>
    <div class="line header">
      <h2>{label}</h2>
      <button
        class="mini push"
        aria-label={fr ? 'Comprendre les écarts' : 'Understanding changes'}
        onclick={() => open({ kind: 'info' })}><Icon name="info" /></button
      >
      <button
        class="mini"
        aria-label={fr ? 'Replier les conséquences' : 'Collapse consequences'}
        onclick={fold}><Icon name="collapseRight" /></button
      >
    </div>
    <p class="minor-copy">{context}</p>
    {#each outcomes as row (row.id)}
      {@const face = people.find((p) => p.camp === row.id)!}
      {@const diff = changes(row)}
      {@const delta = diff[step]}
      {@const span = Math.max(...diff.map(Math.abs), 10)}
      {@const y = (n: number) => 12 - (n * 10) / span}
      <button class="quote" onclick={() => select(face.id)}>
        <Face id={face.id} size={33} />
        <span class="qname"
          ><strong>{face.name}</strong><small>{interpretation(row, step, fr)}</small></span
        >
        <svg
          class={'spark ' + tone(delta)}
          viewBox="-2 0 40 24"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 12h36" stroke="var(--line)" />
          <polyline
            points={points(diff, 6, y)}
            fill="none"
            stroke="currentColor"
            opacity=".24"
            stroke-width="1.4"
          />
          <polyline
            points={points(diff.slice(0, step + 1), 6, y)}
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linejoin="round"
          />
          <circle cx={step * 6} cy={y(delta)} r="2" fill="currentColor" />
        </svg>
        <b class={tone(delta)}>{signed(delta)}</b>
      </button>
    {/each}
  </section>
{/if}
