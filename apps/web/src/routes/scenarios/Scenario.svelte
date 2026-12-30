<script lang="ts">
  import { untrack } from 'svelte'
  import { base } from '$app/paths'
  import { replaceState } from '$app/navigation'
  import { page } from '$app/state'
  import Seo from '$lib/components/Seo.svelte'
  import { scenarioQuery } from '$lib/seo/resultShare'
  import { link, locale } from '$lib/i18n'
  import { trajectories, maxSteps, type Tie, type Model } from '$lib/scenarios/model'
  import { settings, update } from '../theories/workspace/preferences'
  import Icon from '../theories/workspace/Icon.svelte'
  import type { PageData } from './$types'
  import { connected, firstTie, ordered, storyText } from './decisions'
  import { portraits } from './people'
  import { clamp } from './network'
  import Face from './Face.svelte'
  import InfluenceMap from './InfluenceMap.svelte'
  import Outcomes from './Outcomes.svelte'
  import Options, { type View } from './Options.svelte'
  import Council from './council/Council.svelte'

  let {
    panel,
    chapter,
    max,
  }: { panel: NonNullable<PageData['panel']>; chapter: number; max: number } = $props()
  const fr = $derived($locale === 'fr')
  let model = $state<Model>(untrack(() => ({ ...panel.model })))
  let storyId = $state(untrack(() => panel.model.omitted || panel.story))
  const stories = $derived(ordered(panel.ties))
  const story = $derived(stories.find((t) => t.id === storyId) ?? firstTie(model.source, stories)!)
  const copy = $derived(storyText(story, fr))
  const ids = $derived(connected(model.source, panel.ties))
  const actors = $derived(panel.actors.filter((a) => ids.has(a.id)))
  const ties = $derived(stories.filter((t) => ids.has(t.from)))
  const people = $derived(portraits(actors, chapter, fr))
  const source = $derived(people.find((p) => p.camp === model.source)!)
  const rows = $derived(
    trajectories(actors, ties, {
      source: model.source,
      omitted: model.omitted,
      stance: model.stance,
      response: model.response,
      steps: maxSteps,
    }),
  )
  const changed = $derived(
    rows.filter((r) => r.values[model.steps] !== r.baseline[model.steps]).length,
  )
  const query = $derived(
    scenarioQuery(chapter, model) +
      (!model.omitted ? '&story=' + encodeURIComponent(story.id) : ''),
  )
  const path = $derived($link('/scenarios') + query)
  const summary = $derived(
    (fr ? 'Simulation hypothétique' : 'Hypothetical simulation') +
      ' · Ch. ' +
      chapter +
      ' · ' +
      (fr ? 'Positions différentes de la référence' : 'Positions differing from baseline') +
      ' · ' +
      changed +
      '/' +
      rows.length,
  )
  const earth = $derived($settings.scene === 'earth')
  let folded = $state(false),
    collapsed = $state(false),
    clean = $state(false),
    names = $state(false)
  let playing = $state(false),
    focus = $state(''),
    zoom = $state(1),
    center = $state(0)
  let view = $state<View>()
  let three = $state(untrack(() => ids.has(story.from)))
  let unavailable = $state(false)
  function switchView(show: boolean) {
    if (show && !ids.has(story.from)) change({ source: story.from })
    playing = false
    clean = false
    focus = ''
    three = show
    unavailable = false
    resetView()
  }
  function fallback() {
    switchView(false)
    unavailable = true
  }
  const person = $derived(people.find((p) => p.id === focus))
  const detail = $derived(!clean && !collapsed && !!person)
  const stepLabel = $derived(fr ? 'Étape' : 'Step')
  const resultLabel = $derived(fr ? 'Conséquences' : 'Consequences')

  function open(v: View) {
    playing = false
    view = v
  }
  function change(patch: Partial<Model>) {
    if (patch.omitted) {
      storyId = patch.omitted
      const selected = stories.find((t) => t.id === patch.omitted)
      if (selected && !patch.source && !ids.has(selected.from)) model.source = selected.from
    }
    Object.assign(model, patch)
    replaceState(path, page.state)
  }
  function selectStory(t: Tie, sourceId = t.from) {
    playing = false
    focus = ''
    collapsed = false
    view = undefined
    change({ source: sourceId, omitted: t.id })
    resetView()
  }
  function decide(remove: boolean) {
    playing = false
    change({ omitted: remove ? story.id : '' })
  }
  function choosePerson(id: string) {
    focus = detail && focus === id ? '' : id
    clean = false
    collapsed = false
  }
  function resetView() {
    zoom = 1
    center++
  }
  function play() {
    if (!playing && model.steps === maxSteps) change({ steps: 0 })
    playing = !playing
  }
  $effect(() => {
    if (!playing) return
    const next = model.steps + 1
    const timer = setTimeout(
      () => {
        change({ steps: next })
        if (next === maxSteps) playing = false
      },
      three ? 1850 : 1050,
    )
    return () => clearTimeout(timer)
  })
</script>

<Seo
  title="Hunter Scenario"
  noindex
  card={{ app: 'scenarios', query, result: [chapter, changed, rows.length].join('.') }}
/>
<div
  id="hs-influence"
  data-hatsu-pass
  data-theme={three || $settings.night ? 'dark' : 'light'}
  data-bg={$settings.scene}
  data-names={names ? 'yes' : 'no'}
  style:--earth={'url(' + base + '/earth/globe-preview.webp)'}
  style:--ocean={'url(' + base + '/voyage/la-traversee-affiche.webp)'}
>
  {#if three}
    <Council
      {fr}
      {model}
      {rows}
      {story}
      {stories}
      {people}
      {ties}
      actors={panel.actors}
      {chapter}
      {open}
      {decide}
      {selectStory}
      {change}
      {play}
      bind:playing
      paused={!!view}
      {names}
      flat={() => switchView(false)}
      fail={fallback}
    />
  {:else}
    {@render mapView()}
  {/if}
  {#snippet mapView()}
    <div class="stage">
      <button class="cb-return" onclick={() => switchView(true)}>
        <Icon name="compass" />
        {unavailable ? (fr ? 'Réessayer la 3D' : 'Retry 3D') : fr ? 'Table 3D' : '3D table'}
      </button>
      {#if !clean}
        {#if folded}
          <button
            class="reopen paper"
            onclick={() => (folded = false)}
            aria-label={fr ? 'Afficher l’hypothèse' : 'Show hypothesis'}
            ><Icon name="openLeft" /> Hunter Scenario</button
          >
        {:else}
          <section class="question paper" aria-label={fr ? 'Hypothèse' : 'Hypothesis'}>
            <div class="line kicker">
              <button
                class="title"
                onclick={() => open({ kind: 'stories' })}
                aria-label={fr
                  ? 'Hunter Scenario, changer d’hypothèse'
                  : 'Hunter Scenario, change hypothesis'}
                ><Icon name="branch" />Hunter Scenario<Icon name="down" /></button
              >
              <button
                class="mobile-only mchapter"
                onclick={() => open({ kind: 'source', tie: story })}>Ch. {story.chapter}</button
              >
              <button
                class="mini push"
                onclick={() => (folded = true)}
                aria-label={fr ? 'Replier l’hypothèse' : 'Collapse hypothesis'}
                ><Icon name="collapseLeft" /></button
              >
            </div>
            <h1>{copy.question}</h1>
            <button class="chapter" onclick={() => open({ kind: 'source', tie: story })}
              ><Icon name="book" />Ch. {story.chapter} · {story.label}<Icon name="right" /></button
            >
            <div class="divider"></div>
            <div class="actor-line">
              <label class="pick">
                <Face id={source.id} /><b>{source.name}</b><Icon name="down" />
                <select
                  aria-label={fr
                    ? 'Choisir le camp à l’origine du scénario'
                    : 'Choose the initiating camp'}
                  value={model.source}
                  onchange={(e) =>
                    selectStory(firstTie(e.currentTarget.value, stories)!, e.currentTarget.value)}
                >
                  {#each panel.actors as a (a.id)}<option value={a.id}>{a.name}</option>{/each}
                </select>
              </label>
              <button
                class="mini settings"
                aria-label={fr ? 'Réglages avancés' : 'Advanced settings'}
                title={fr ? 'Réglages et partage' : 'Settings and sharing'}
                onclick={() => open({ kind: 'settings' })}><Icon name="settings" /></button
              >
            </div>
            <div class="decision" role="group" aria-label={fr ? 'Décision' : 'Decision'}>
              <button aria-pressed={!model.omitted} onclick={() => decide(false)}
                ><Icon name="check" />{copy.keep}</button
              >
              <button aria-pressed={!!model.omitted} onclick={() => decide(true)}
                ><Icon name="check" />{copy.cut}</button
              >
            </div>
          </section>
        {/if}
      {/if}
      <div class="actions">
        <div class="pill">
          <button
            onclick={() => update(() => ({ scene: earth ? 'sea' : 'earth' }))}
            aria-label={earth ? (fr ? 'La Traversée' : 'The Crossing') : 'Hunter Earth'}
            ><Icon name={earth ? 'ship' : 'globe'} /></button
          >
          <button
            onclick={() => update((s) => ({ night: !s.night }))}
            aria-label={$settings.night
              ? fr
                ? 'Mode clair'
                : 'Light mode'
              : fr
                ? 'Mode sombre'
                : 'Dark mode'}><Icon name={$settings.night ? 'sun' : 'moon'} /></button
          >
        </div>
      </div>
      {#key actors.map((a) => a.id).join('/')}
        <InfluenceMap
          {model}
          {people}
          {rows}
          {ties}
          {detail}
          {zoom}
          {center}
          focus={detail ? focus : ''}
          select={choosePerson}
          restore={() => decide(false)}
          evidence={(t) => open({ kind: 'source', tie: t })}
        />
      {/key}
      <div class="bottom">
        <div class="leg">
          {#if ties.some((t) => t.type !== 'conflict')}<span
              ><i></i>{ties.find((t) => t.type !== 'conflict')?.type === 'control'
                ? fr
                  ? 'Contrôle'
                  : 'Control'
                : fr
                  ? 'Coopération'
                  : 'Cooperation'}</span
            >{/if}
          {#if ties.some((t) => t.type === 'conflict')}<span
              ><i class="war"></i>{fr ? 'Conflit' : 'Conflict'}</span
            >{/if}
        </div>
        <div class="transport pill">
          <button
            class="play"
            onclick={play}
            aria-label={playing ? 'Pause' : fr ? 'Lire les étapes' : 'Play steps'}
            ><Icon name={playing ? 'pause' : 'play'} filled /></button
          >
          <div class="scrub" style:--progress={(model.steps / maxSteps) * 100 + '%'}>
            {#each Array(maxSteps + 1) as _, i (i)}<i class:past={i <= model.steps}></i>{/each}
            <input
              id="scenario-step"
              aria-label={fr ? 'Étape de la simulation' : 'Simulation step'}
              type="range"
              min="0"
              max={maxSteps}
              step="1"
              value={model.steps}
              oninput={(e) => {
                playing = false
                change({ steps: e.currentTarget.valueAsNumber })
              }}
            />
          </div>
          <output for="scenario-step">{stepLabel} {model.steps} / {maxSteps}</output>
        </div>
        <div class="maptools">
          <div class="tools pill">
            <button
              aria-label={fr ? 'Dézoomer' : 'Zoom out'}
              disabled={zoom <= 0.7}
              onclick={() => (zoom = clamp(zoom - 0.2, 0.7, 2))}><Icon name="minus" /></button
            >
            <button aria-label={fr ? 'Recentrer la carte' : 'Recenter map'} onclick={resetView}
              ><Icon name="fit" /></button
            >
            <button
              aria-label={fr ? 'Zoomer' : 'Zoom in'}
              disabled={zoom >= 2}
              onclick={() => (zoom = clamp(zoom + 0.2, 0.7, 2))}><Icon name="plus" /></button
            >
          </div>
          <div class="pill">
            <button
              aria-label={clean
                ? fr
                  ? 'Afficher les panneaux'
                  : 'Show panels'
                : fr
                  ? 'Masquer les panneaux'
                  : 'Hide panels'}
              onclick={() => (clean = !clean)}><Icon name={clean ? 'show' : 'hide'} /></button
            >
          </div>
        </div>
      </div>
      {#if !clean}
        {#if collapsed}
          <button class="reopen paper r" onclick={() => (collapsed = false)}
            ><Icon name="openRight" />{resultLabel}</button
          >
        {:else}
          <Outcomes
            {rows}
            {model}
            {people}
            {person}
            {story}
            {ties}
            {open}
            select={choosePerson}
            fold={() => (collapsed = true)}
          />
        {/if}
      {/if}
    </div>
  {/snippet}
  {#if view}
    <Options
      {view}
      {open}
      close={() => (view = undefined)}
      {model}
      {stories}
      actors={panel.actors}
      {chapter}
      {max}
      {path}
      {summary}
      {story}
      {selectStory}
      {change}
      bind:names
    />
  {/if}
</div>
