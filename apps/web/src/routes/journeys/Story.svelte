<script lang="ts">
  import { goto, afterNavigate, replaceState } from '$app/navigation'
  import { page } from '$app/state'
  import { link, locale } from '$lib/i18n'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import type { Snippet } from 'svelte'
  import FollowMenu from './FollowMenu.svelte'
  import { comparison, narrative, previewTitle } from './narrative'
  import { resources, type Filters, type Journey, type Mode } from './journeyReader'
  import { linkTo, tracks, type Stop } from './track'
  import SceneWindow from './SceneWindow.svelte'
  import './story.css'
  import './guide.css'
  import './reading.css'
  import './focus.css'
  import { bridge } from './transition'
  import VoyagePlayer from '$lib/components/ship/VoyagePlayer.svelte'
  import SheetHandle from '$lib/components/ship/SheetHandle.svelte'

  let {
    item,
    step,
    filters,
    detail,
    journeys,
    related,
    playing = $bindable(false),
  }: {
    playing?: boolean
    item: Journey
    step: number
    filters: Filters
    detail: boolean
    journeys: Journey[]
    related: Snippet
  } = $props()
  let fr = $derived($locale === 'fr')
  let stage = $derived(item.stages[step]!)
  let current = $derived({ item, stage, step })
  let track = $derived(tracks(journeys, current, filters.follow))
  let mode = $derived(filters.view ?? 'scene')
  let groups = $derived(resources(item, fr, stage))
  let focus = $derived(track.active ?? stage.people[0])
  let personal = $derived(track.active && stage.note.personal[track.active.id])
  let note = $derived(
    track.active
      ? (personal ?? (fr ? 'Observation commune · ' : 'Shared observation · ') + stage.note.base)
      : '',
  )
  let compare = $derived(comparison(stage, track.active?.id))
  let text = $derived(narrative(stage, track.active?.id))
  let labels = $derived(
    fr ? { scene: 'Scène', map: 'Carte', '3d': '3D' } : { scene: 'Scene', map: 'Map', '3d': '3D' },
  )
  const modes = ['scene', 'map', '3d'] as const
  const icons = { scene: 'eye', map: 'guide', '3d': 'object' } as const
  let photo = $state<HTMLDialogElement>()
  let raised = $state(false)
  let showSteps = $state(false)
  let entries = $derived(
    track.path.map((s, i) => ({
      id: s.item.slug + '-' + s.step,
      title: i > track.position ? previewTitle(s.stage) : s.stage.title,
      chapter: { number: s.stage.chapter },
      sequence: i + 1,
    })),
  )
  let expanded = $state(false)

  let end = $derived(track.position === track.path.length - 1)
  let previousChapter = $derived(track.path[track.position - 1]?.stage.chapter)
  let transition = $derived(
    previousChapter && previousChapter !== stage.chapter
      ? bridge(previousChapter, stage.chapter, $locale)
      : undefined,
  )
  let heading = $derived(
    stage.chapter === item.chapter
      ? item.title
      : fr
        ? 'La suite du cours de Nen'
        : 'The Nen lessons continue',
  )
  let counter = $derived(track.position + 1 + ' / ' + track.path.length)
  const stopAt = (i: number) => ({ item, stage: item.stages[i]!, step: i })
  let parallel = $derived(item.slug === 'melody' && step < 2 ? stopAt(1 - step) : undefined)
  const url = (s: Stop) => $link(linkTo(s, filters))
  function pause() {
    playing = false
  }
  function navigate(stop: Stop, next: Filters = filters, autoplay = false) {
    return goto($link(linkTo(stop, next)), {
      noScroll: true,
      keepFocus: true,
      replaceState: detail,
      state: { journeyPlayback: autoplay, journeyExpanded: expanded },
    })
  }
  function jump(i: number) {
    pause()
    void navigate(stopAt(i))
  }
  function switchTo(view: Mode) {
    pause()
    void navigate(current, { ...filters, view })
  }
  function follow(id: string) {
    pause()
    const choice = track.choices.find((p) => p.id === id)
    const stop = choice?.target ?? current
    void navigate(stop, { ...filters, follow: choice?.id })
  }
  function expand() {
    pause()
    expanded = true
    photo?.showModal()
  }
  function close() {
    pause()
    expanded = false
  }
  function seek(i: number) {
    pause()
    showSteps = false
    const next = track.path[i]
    if (next) void navigate(next)
  }
  function play() {
    if (playing) return pause()
    if (end) return void navigate(track.path[0]!, filters, true)
    playing = true
  }
  afterNavigate(({ type }) => {
    const state = page.state as { journeyPlayback?: boolean; journeyExpanded?: boolean }
    showSteps = false
    raised = false
    if (type === 'goto' && state.journeyExpanded && !expanded) expand()
    playing = type === 'goto' && !!state.journeyPlayback && !end
    if (state.journeyPlayback || state.journeyExpanded) replaceState(page.url, {})
  })
  $effect(() => {
    if (!playing) return
    const next = track.path[track.position + 1]
    if (!next) return pause()
    const timer = setTimeout(
      () => void navigate(next, filters, true),
      Math.max(6500, (text.length + note.length + (transition?.length ?? 0)) * 63),
    )
    return () => clearTimeout(timer)
  })
</script>

<svelte:document
  onvisibilitychange={() => {
    if (document.hidden) pause()
  }}
/>

<article class="story" aria-labelledby="journey-title">
  <svelte:element this={detail ? 'h1' : 'h2'} id="journey-title">{heading}</svelte:element>

  <div class="sequence">
    <div class="scene-sticky">
      <div class="guide-bar">
        {@render views()}
        <FollowMenu {stage} {track} {follow} {pause} />
      </div>
      <figure>
        {#if !expanded}
          {@render viewer(false)}
        {:else}<div class="reserve"></div>{/if}
        <figcaption>
          <a
            href={$link(stage.timeline)}
            title={stage.title}
            aria-label={fr ? 'Voir dans la chronologie' : 'View on timeline'}
            ><ShipIcon name="event" />{fr ? 'Chronologie' : 'Timeline'}
            <span aria-hidden="true">↗</span></a
          >
          <span class="place"
            ><ShipIcon name="place" />{stage.masked
              ? fr
                ? 'Dernier repère connu'
                : 'Last known location'
              : stage.chart.room.label}</span
          >
        </figcaption>
      </figure>
      {#if parallel && mode === 'map'}
        <a
          class="parallel"
          href={url(parallel)}
          data-sveltekit-noscroll
          data-sveltekit-replacestate={detail}
        >
          <ShipIcon name="route" />{fr ? 'Au même moment' : 'Meanwhile'} · {parallel.stage.place}
          <ShipIcon name="arrow" />
        </a>
      {/if}
    </div>
    <div class="narration" class:raised>
      <SheetHandle bind:raised />
      <p class="lead">
        {stage.chapter !== item.chapter
          ? fr
            ? 'Chambre 1014 · Après l’attaque de Silent Majority'
            : 'Room 1014 · After Silent Majority’s attack'
          : item.focus}
      </p>
      <ol class="stages" aria-label={fr ? 'Étapes du parcours' : 'Journey steps'}>
        {#each item.stages as beat, i (beat.title)}
          <li>
            <a
              href={url(stopAt(i))}
              aria-current={i === step ? 'step' : undefined}
              data-sveltekit-noscroll
              data-sveltekit-keepfocus
              data-sveltekit-replacestate={detail}
            >
              <strong
                >{beat.chapter !== item.chapter ? 'Ch. ' + beat.chapter + ' · ' : ''}{i > step
                  ? previewTitle(beat)
                  : beat.title}</strong
              >
              {#if i === step && transition}<span class="bridge">{transition}</span>{/if}
              {#if i === step}<span>{text}</span>{/if}
              {#if i === step && note}
                <span class="observation"><ShipIcon name="eye" />{note}</span>
              {/if}
            </a>
            {#if i === step && !expanded}{@render revisit()}{/if}
          </li>
        {/each}
      </ol>
    </div>
  </div>
  <div class="locations">
    <a class="on-map" href={$link(stage.map)}>
      <ShipIcon name="place" /><span>{stage.place}</span>
      <span>{fr ? 'Explorer dans Ship' : 'Explore in Ship'} ↗</span>
    </a>
    <a href={$link(stage.walk)}
      ><ShipIcon name="object" />{fr ? 'Visite libre en 3D' : 'Free 3D tour'} ↗</a
    >
  </div>
  {#key item.slug}
    {#if item.question && item.answer && stage.chapter === item.chapter}
      <details class="evidence">
        <summary><ShipIcon name="guide" />{item.question}<ShipIcon name="arrow" /></summary>
        <p>{item.answer}</p>
        <a href={$link(item.paths.question)}>{fr ? 'Voir les sources' : 'View sources'} ↗</a>
      </details>
    {/if}
    {@render related()}
    <div class="resources">
      {#each groups as group (group.title)}
        <section>
          <h3>{group.title}</h3>
          <ul>
            {#each group.links as entry (entry.path)}
              <li><a href={$link(entry.path)}>{entry.name} <ShipIcon name="arrow" /></a></li>
            {/each}
          </ul>
        </section>
      {/each}
    </div>
    <footer>
      <p>
        {fr
          ? 'Les vues du navire sont des reconstitutions. Les positions sont estimées. Le cône indique le champ de la caméra. Les créations de fans et les simulations restent distinctes du récit du manga.'
          : 'Ship views are reconstructions. Positions are estimated. The cone shows the camera’s field of view. Fan works and simulations are separate from the manga’s account.'}
      </p>
      <a href={$link('/about')}>{fr ? 'Méthode et sources' : 'Method and sources'} ↗</a>
    </footer>
  {/key}
</article>
{#if !expanded}
  <div class="journey-player" class:trail={!!track.active}>
    <VoyagePlayer
      {entries}
      cursor={track.position}
      {playing}
      step={seek}
      ontoggle={play}
      bind:expanded={showSteps}
      showRange={entries.length > 3}
      label={(track.active ? track.active.name + ' · ' : '') + 'Ch. ' + stage.chapter}
    >
      {#snippet navigation()}{@render controls()}{/snippet}
    </VoyagePlayer>
  </div>
{/if}
{#snippet views()}
  <div class="modes" role="group" aria-label={fr ? 'Vue de la scène' : 'Scene view'}>
    {#each modes as id (id)}
      <button aria-pressed={mode === id} onclick={() => switchTo(id)}
        ><ShipIcon name={icons[id]} />{labels[id]}</button
      >
    {/each}
  </div>
{/snippet}
{#snippet controls()}
  <nav class="stepper" aria-label={fr ? 'Changer d’étape' : 'Change step'}>
    {@render advance(track.position - 1, true)}
    {#if track.path.length > 1}
      {@const action = playing
        ? fr
          ? 'Mettre en pause'
          : 'Pause'
        : end
          ? fr
            ? 'Revoir le parcours'
            : 'Replay journey'
          : fr
            ? 'Lecture automatique'
            : 'Autoplay'}
      <button class="play" aria-label={action} aria-pressed={playing} title={action} onclick={play}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          {#if playing}<path d="M6 4h4v16H6zm8 0h4v16h-4z" />
          {:else if end}<path
              d="M4 10a8 8 0 1 1 1 7M4 4v6h6"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            />
          {:else}<path d="M7 4L20 12 7 20Z" />{/if}
        </svg>
      </button>
    {/if}
    <span aria-live="polite">{counter}</span>
    {@render advance(track.position + 1, false)}
  </nav>
{/snippet}
{#snippet advance(i: number, previous: boolean)}
  {@const label = previous
    ? fr
      ? 'Étape précédente'
      : 'Previous step'
    : fr
      ? 'Étape suivante'
      : 'Next step'}
  {@const s = track.path[i]}
  {#if s}
    <a
      class:previous
      href={url(s)}
      data-sveltekit-noscroll
      data-sveltekit-keepfocus
      data-sveltekit-replacestate={detail}
      aria-label={label}
      onclick={(event) => {
        if (!expanded || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        pause()
        void navigate(s)
      }}
      title={previous ? s.stage.title : previewTitle(s.stage)}><ShipIcon name="arrow" /></a
    >
  {:else}
    <button class:previous disabled aria-label={label}><ShipIcon name="arrow" /></button>
  {/if}
{/snippet}
<dialog class="journey-photo" bind:this={photo} aria-label={stage.title} onclose={close}>
  {#if expanded}
    <div class="guide-bar">
      {@render views()}
      <button class="exit-guide" aria-label={fr ? 'Fermer' : 'Close'} onclick={() => photo?.close()}
        ><ShipIcon name="close" /></button
      >
    </div>
    {@render viewer(true)}
    <div class="guide-note">
      <div aria-live="polite">
        <strong>{focus ? focus.name + ' · ' : ''}{stage.title}</strong>
        {#if transition}<p class="bridge">{transition}</p>{/if}
        <p>{text}</p>
        {#if note}<p class="observation">{note}</p>{/if}
        {@render revisit()}
      </div>
      {@render controls()}
    </div>
  {/if}
</dialog>

{#snippet viewer(large: boolean)}
  <SceneWindow
    {large}
    {stage}
    stages={item.stages}
    {track}
    {follow}
    {mode}
    {switchTo}
    {jump}
    {expand}
    {pause}
  />
{/snippet}

{#snippet revisit()}
  {#if compare && !playing}
    <button class="revisit" onclick={() => follow(compare.id)}>
      <ShipIcon name="swap" />{fr ? 'Revoir avec' : 'Replay with'}
      {compare.name}
    </button>
  {/if}
{/snippet}
