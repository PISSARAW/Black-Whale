<script lang="ts">
  import { tick } from 'svelte'
  import { prefersReducedMotion } from 'svelte/motion'
  import type { Actor, Model, Row, Tie } from '$lib/scenarios/model'
  import type { Person } from '../people'
  import { firstTie, storyText } from '../decisions'
  import { branches, nextCamera, type Saved } from './simulation'
  import type { View } from '../Options.svelte'
  import Icon from '../../theories/workspace/Icon.svelte'
  import Face from '../Face.svelte'
  import Outcomes from '../Outcomes.svelte'
  import Viewport from './Viewport.svelte'
  import Ribbon from './Ribbon.svelte'
  import Aboard from './Aboard.svelte'
  import Bookmarks from './Bookmarks.svelte'
  import './council.css'
  import './ribbon.css'
  import './compact.css'
  import './short.css'

  let {
    fr,
    model,
    rows,
    story,
    stories,
    people,
    ties,
    actors,
    chapter,
    open,
    decide,
    selectStory,
    change,
    flat,
    fail,
    play,
    playing = $bindable(),
    paused,
    names,
  }: {
    fr: boolean
    model: Model
    rows: Row[]
    story: Tie
    stories: Tie[]
    people: Person[]
    ties: Tie[]
    actors: Actor[]
    chapter: number
    open: (view: View) => void
    decide: (cut: boolean) => void
    selectStory: (t: Tie, source?: string) => void
    change: (patch: Partial<Model>) => void
    flat: () => void
    fail: () => void
    play: () => void
    playing: boolean
    paused: boolean
    names: boolean
  } = $props()
  let viewport = $state<Viewport>()
  let ready = $state(false),
    split = $state(false),
    bare = $state(false),
    bookmarks = $state(false)
  let focus = $state('')
  let aboard = $state(false)
  const copy = $derived(storyText(story, fr))
  const leaders = $derived(people.filter((p) => !p.minor))
  const person = $derived(leaders.find((p) => p.camp === focus))
  const source = $derived(leaders.find((p) => p.camp === model.source)!)
  const branch = $derived({ ...model, omitted: story.id })
  const active = $derived(split ? branches(rows, ties, branch) : rows)
  const follow = $derived(
    playing && !prefersReducedMotion.current && !split ? nextCamera(active, model) : '',
  )
  const shot = $derived({
    model: split ? branch : { ...model },
    rows: active,
    story,
    focus: person?.camp ?? '',
    split,
    paused: paused || bookmarks || aboard,
    follow,
    bare,
  })
  const compare = $derived(fr ? 'Comparer' : 'Compare')
  const library = $derived(fr ? 'Mes scénarios' : 'My scenarios')
  const settings = $derived(fr ? 'Réglages avancés' : 'Advanced settings')
  const choose = $derived(fr ? 'Changer d’hypothèse' : 'Change hypothesis')
  function reset() {
    focus = ''
    playing = false
    viewport?.home()
  }
  function select(id: string) {
    playing = false
    split = false
    focus = focus === id ? '' : id
  }
  function jump(step: number) {
    playing = false
    change({ steps: step })
  }
  function chooseBranch(cut: boolean) {
    split = false
    focus = ''
    decide(cut)
  }
  function relation(id: string) {
    const t = ties.find((t) => t.id === id)
    if (!t) return
    if (t.id === story.id) chooseBranch(!model.omitted)
    else {
      reset()
      split = false
      selectStory(t)
    }
  }
  function restore(entry: Saved) {
    const t = stories.find((t) => t.id === entry.story)
    if (!t) return
    bookmarks = false
    reset()
    split = false
    selectStory(t, entry.model.source)
    change(entry.model)
  }
  function show(view: View) {
    if (view.kind === 'stories' || view.kind === 'settings') reset()
    open(view)
  }
  function toggleSplit() {
    reset()
    split = !split
  }
  async function toggleBare() {
    bare = !bare
    if (bare) reset()
    await tick()
    if (bare)
      document.querySelector<HTMLCanvasElement>('.cb-salon canvas')?.focus({ preventScroll: true })
  }
  function keys(event: KeyboardEvent) {
    if (event.key !== 'Escape' || paused || bookmarks || aboard) return
    if (bare) void toggleBare()
    else if (split) toggleSplit()
    else reset()
  }
</script>

<svelte:window onkeydown={keys} />
<section
  class="cb-council"
  class:split
  class:bare
  class:inspecting={!!person}
  aria-label="Hunter Scenario"
>
  {#if !bare}
    <nav class="cb-tools" aria-label={fr ? 'Outils de simulation' : 'Simulation tools'}>
      <button
        class="cb-title"
        onclick={() => show({ kind: 'stories' })}
        title={choose}
        aria-label={'Hunter Scenario, ' + choose}
      >
        <Icon name="branch" size={18} /> Hunter Scenario <Icon name="down" size={16} />
      </button>
      <button
        class="cb-aboard"
        aria-label={fr ? 'À bord' : 'Aboard'}
        title={fr ? 'À bord du Black Whale' : 'Aboard the Black Whale'}
        onclick={() => {
          playing = false
          aboard = true
        }}
      >
        <Icon name="ship" /><span>{fr ? 'À bord' : 'Aboard'}</span>
      </button>
      <button
        class="cb-divider"
        aria-pressed={split}
        onclick={toggleSplit}
        aria-label={compare}
        title={compare}><Icon name="columns" /><span>{compare}</span></button
      >
      <button
        onclick={() => {
          playing = false
          bookmarks = true
        }}
        aria-label={library}
        title={library}><Icon name="bookmark" /><span>{library}</span></button
      >
      <button onclick={() => show({ kind: 'settings' })} aria-label={settings} title={settings}
        ><Icon name="settings" /><span>{fr ? 'Réglages' : 'Settings'}</span></button
      >
      <button onclick={flat} aria-label={fr ? 'Carte 2D' : '2D map'}
        ><span>{fr ? 'Carte' : 'Map'}</span> 2D</button
      >
    </nav>
  {/if}
  <div class="cb-salon" class:ready>
    {#key leaders.map((p) => p.id).join('/')}
      <Viewport
        bind:this={viewport}
        bind:ready
        {fr}
        {shot}
        {ties}
        {leaders}
        {select}
        {relation}
        {names}
        {fail}
      />
    {/key}
    {#if !bare}
      {#if split}
        <div class="cb-split">
          <button onclick={() => chooseBranch(false)}><b>A</b>{copy.keep}</button>
          <button onclick={() => chooseBranch(true)}><b>B</b>{copy.cut}</button>
        </div>
      {:else if person}
        <Outcomes
          {rows}
          {model}
          {people}
          {person}
          {story}
          {ties}
          {open}
          select={() => select('')}
          fold={reset}
        />
      {:else}
        <section class="cb-question" aria-label={fr ? 'Hypothèse' : 'Hypothesis'}>
          <button class="cb-source" onclick={() => open({ kind: 'source', tie: story })}
            ><Icon name="book" size={15} /> Ch. {story.chapter} <i></i>
            <span>{story.label}</span><Icon name="right" size={14} /></button
          >
          <h1>{copy.question}</h1>
          <label class="cb-camp">
            <Face id={source.id} size={29} /><span>{source.name}</span><Icon
              name="down"
              size={15}
            />
            <select
              aria-label={fr
                ? 'Choisir le camp à l’origine du scénario'
                : 'Choose the initiating camp'}
              value={model.source}
              onchange={(e) => {
                const id = e.currentTarget.value
                selectStory(firstTie(id, stories)!, id)
              }}
            >
              {#each actors as a (a.id)}<option value={a.id}>{a.name}</option>{/each}
            </select>
          </label>
          <div class="cb-decisions" role="group" aria-label={fr ? 'Décision' : 'Decision'}>
            {#each [copy.keep, copy.cut] as choice, i (choice)}
              {@const selected = !!model.omitted === !!i}
              <button aria-pressed={selected} onclick={() => chooseBranch(!!i)}
                ><b>{i ? 'B' : 'A'}</b>{choice}{#if selected}<Icon
                    name="check"
                    size={17}
                  />{/if}</button
              >
            {/each}
          </div>
        </section>
      {/if}
      {#if !person && !split}
        <div class="cb-legend">
          {#if ties.some((t) => t.type !== 'conflict')}<span
              ><i></i>{ties.some((t) => t.type === 'control')
                ? fr
                  ? 'Contrôle'
                  : 'Control'
                : fr
                  ? 'Coopération'
                  : 'Cooperation'}</span
            >{/if}
          {#if ties.some((t) => t.type === 'conflict')}<span
              ><i class="cb-war"></i>{fr ? 'Conflit' : 'Conflict'}</span
            >{/if}
        </div>
      {/if}
    {/if}
    <div class="cb-lens">
      {#if !bare}
        <button aria-label={fr ? 'Dézoomer' : 'Zoom out'} onclick={() => viewport?.zoom(1.2)}
          ><Icon name="minus" /></button
        >
        <button aria-label={fr ? 'Recentrer la caméra' : 'Reset camera'} onclick={reset}
          ><Icon name="fit" /></button
        >
        <button aria-label={fr ? 'Zoomer' : 'Zoom in'} onclick={() => viewport?.zoom(1 / 1.2)}
          ><Icon name="plus" /></button
        >
      {/if}
      <button
        onclick={toggleBare}
        aria-label={bare
          ? fr
            ? 'Afficher les panneaux'
            : 'Show panels'
          : fr
            ? 'Masquer les panneaux'
            : 'Hide panels'}><Icon name={bare ? 'show' : 'hide'} /></button
      >
    </div>
  </div>
  {#if !bare}
    <Ribbon
      {fr}
      rows={active}
      {leaders}
      {model}
      {playing}
      {split}
      {select}
      scrub={jump}
      play={() => {
        focus = ''
        play()
      }}
      info={() => open({ kind: 'info' })}
    />
  {/if}
</section>
{#if bookmarks}
  <Bookmarks {fr} {chapter} {model} {story} {stories} {restore} close={() => (bookmarks = false)} />
{/if}

{#if aboard}
  <Aboard {fr} {people} {chapter} subject={person ?? source} close={() => (aboard = false)} />
{/if}
