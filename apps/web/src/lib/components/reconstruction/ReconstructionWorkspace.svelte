<script lang="ts">
  import { dialogTrigger } from '$lib/components/navigationDialog'
  import { modeShortcut, runModeCommand } from '$lib/components/game/modeKeyboard'
  import { onMount, onDestroy, type Snippet } from 'svelte'
  import { t, locale } from '$lib/i18n'
  import { Fullscreen } from '$lib/tour/fullscreen.svelte'
  import { reconstructionWords as w } from '$lib/reconstruction/workspaceWords'
  import { feeds } from '$lib/reconstruction/film/feeds'
  import type { Player, Panel } from '$lib/reconstruction/film/player.svelte'
  import { subjects, type Frame, type Venue } from '$lib/reconstruction/film/model'
  import ReconstructionTransport from './ReconstructionTransport.svelte'
  import ReconstructionDrawer from './ReconstructionDrawer.svelte'
  import TripStrip from './film/TripStrip.svelte'
  import Atlas from './film/Atlas.svelte'
  import Stage from './film/Stage.svelte'
  import Panels from './film/Panels.svelte'
  import Icon from './film/Icon.svelte'
  import './film/workspace.css'
  let {
    player: p,
    frame,
    markers,
    venues,
    links,
    selectedId = $bindable(null),
    observers,
    time,
    filtered,
    loading,
    error,
    follow,
    children,
    timeline,
    inspector,
    filters,
  }: {
    player: Player
    frame: Frame
    markers: { tierId: string; change: string }[]
    venues: Venue[]
    links: { eventId: string; bodyId: string }[]
    selectedId?: string | null
    observers: { id: string; name: string }[]
    time: string | null
    filtered: boolean
    loading: boolean
    error: boolean
    follow: {
      name: string
      count: number
      onPrevious: () => void
      onNext: () => void
      onStop: () => void
    } | null
    children: Snippet<[boolean, (id: string) => void, (tier: string) => void]>
    timeline: Snippet<[() => void]>
    inspector: Snippet<['event' | 'person', () => void, string | null]>
    filters: Snippet<[boolean, (value: boolean) => void, () => void]>
  } = $props()
  const fr = $derived($locale === 'fr')
  const screen = new Fullscreen()
  $effect(() => screen.watch())
  onDestroy(() => screen.leave())
  const sources = $derived(feeds(p, frame))
  let cinema = $state(false)
  let showNames = $state(false),
    fallback = $state(false),
    idle = $state(false)
  let selectedDeck = $state<string | null>(null),
    opener = $state<HTMLElement | null>(null)
  const titles = $derived({
    timeline: $w.timeline,
    filters: $w.filters,
    person: $w.people,
    event: $w.event,
    studio: fr ? 'Montage' : 'Studio',
    views: fr ? 'Caméras' : 'Cameras',
    playback: fr ? 'Plage de lecture' : 'Playback range',
    causes: fr ? 'Origines et conséquences' : 'Causes and consequences',
    branch: fr ? 'Et si…' : 'What if…',
  })
  const layout = $derived(p.mode === 'section' || fallback)
  const canMap = $derived(
    !frame.subjective && !fallback && !p.trip && p.mode !== 'walk' && !!p.allow.spaces?.size,
  )
  const canHide = $derived(!layout && p.mode !== 'walk')
  let ready = $state(false)
  let timer: ReturnType<typeof setTimeout>
  function reveal() {
    idle = false
    clearTimeout(timer)
    if (p.running) timer = setTimeout(() => (idle = true), 2600)
  }
  $effect(() => {
    if (p.running) reveal()
    else idle = false
    return () => clearTimeout(timer)
  })
  onMount(() => {
    ready = true
    let animation = 0
    function run(now: number) {
      p.tick(now, loading || error || document.hidden)
      animation = requestAnimationFrame(run)
    }
    animation = requestAnimationFrame(run)
    return () => cancelAnimationFrame(animation)
  })
  function open(kind: Panel) {
    selectedDeck = null
    if (!p.panel)
      opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    p.panel = kind
    p.running = false
  }
  function close() {
    p.panel = null
  }
  function inspect(id: string) {
    selectedId = id
    open('person')
  }
  function inspectDeck(tier: string) {
    selectedId = null
    open('person')
    selectedDeck = tier
  }
  function viewCommand(code: string | null) {
    if (code === 'KeyH' && canHide) return () => (cinema = !cinema)
    if (code === 'KeyA' && canMap) return () => p.chart()
    if (code === 'KeyV' || (code === 'Escape' && screen.immersive && !screen.native))
      return () => void screen.toggle()
    return null
  }
  function keyboard(event: KeyboardEvent) {
    reveal()
    if (p.panel || p.atlas) return
    const code = modeShortcut(event)
    if (code === 'Escape' && cinema) return runModeCommand(event, () => (cinema = false))
    const view = viewCommand(code)
    if (view) return runModeCommand(event, view)
    const actions: Record<string, () => void> = {
      KeyP: () => p.toggle(),
      KeyF: () => open('event'),
      KeyM: () => open('timeline'),
    }
    if (p.mode !== 'walk')
      Object.assign(actions, {
        Space: () => p.toggle(),
        ArrowLeft: () => p.step(-1),
        ArrowRight: () => p.step(1),
      })
    if (code && actions[code]) runModeCommand(event, actions[code])
  }
  function perspective(id: string) {
    p.stopEdit()
    p.focus = ''
    p.observer = id
    p.picks = []
    if (p.mode === 'compare' || p.mode === 'walk') p.show('scene')
    if (id === 'canon' && p.camera === 'eyes') p.camera = 'director'
  }
</script>

<svelte:window onkeydown={keyboard} onpointermove={reveal} onpointerdown={reveal} />
<div
  class="reconstruction-workspace"
  class:immersive={screen.immersive}
  class:quiet={(cinema && canHide && !p.panel) ||
    (idle && p.running && p.mode !== 'compare' && !p.panel && !layout && p.mode !== 'walk')}
>
  <header inert={!ready} class="workspace-toolbar" data-hatsu-pass>
    <h1>{fr ? 'Reconstruction vivante' : 'Living reconstruction'}</h1>
    <nav aria-label={$t.reconstruction.viewLabel}>
      <button
        aria-pressed={p.mode === 'overview' || p.mode === 'section'}
        onclick={() => {
          p.show('overview')
          showNames = false
        }}>{$w.ship}</button
      >
      <button aria-pressed={p.mode === 'scene' || p.mode === 'walk'} onclick={() => p.show('scene')}
        >{$w.scene}</button
      >
      <button
        aria-pressed={p.mode === 'multi'}
        onclick={() => {
          p.show('multi')
          p.picks = subjects(frame.actors, p.picks, p.views)
        }}>{fr ? 'Multivue' : 'Multiview'}</button
      >
    </nav>
    <label class="observer"
      ><span class="sr-only">{$t.reconstruction.perspective}</span><select
        aria-busy={loading}
        value={p.observer}
        onchange={(e) => perspective(e.currentTarget.value)}
        ><option value="canon">{$t.reconstruction.canonicalPerspective}</option
        >{#each observers as a (a.id)}<option value={a.id}>{a.name}</option>{/each}</select
      ></label
    >
    <div class="workspace-actions">
      {#each ['timeline', 'filters', 'branch', 'studio'] as item (item)}
        {@const key = item as Panel}
        <button
          class:filtered={item === 'filters' && (filtered || showNames)}
          aria-label={titles[key]}
          title={titles[key]}
          aria-haspopup="dialog"
          onclick={dialogTrigger(() => open(key))}
          ><Icon
            name={item === 'branch'
              ? 'branch'
              : item === 'studio'
                ? 'cut'
                : item === 'timeline'
                  ? 'timeline'
                  : 'filters'}
          /><span>{titles[key]}</span></button
        >
      {/each}
      <button
        onclick={() => screen.toggle()}
        aria-pressed={screen.immersive}
        aria-label={screen.immersive ? $t.tour.fullscreen.exit : $t.tour.fullscreen.enter}
        title={screen.immersive ? $t.tour.fullscreen.exit : $t.tour.fullscreen.enter}
        ><Icon name="screen" /></button
      >
    </div>
  </header>
  <section class="reconstruction-stage" aria-label={$t.reconstruction.currentState}>
    {#if p.mode === 'walk' || layout}{@render children(
        showNames,
        inspect,
        inspectDeck,
      )}{:else}<Stage
        player={p}
        {frame}
        {sources}
        {markers}
        {inspectDeck}
        {inspect}
        onFailure={() => (fallback = true)}
      />{/if}
    {#if p.atlas && canMap}<Atlas {p} {frame} {fr} initial={sources[p.active]?.room} />{/if}
    {#if cinema && canHide}<button
        class="restore-film"
        aria-label={fr ? 'Afficher les commandes' : 'Show controls'}
        onclick={() => (cinema = false)}><Icon name="cinema" /></button
      >{/if}
    <div class="tools" data-hatsu-pass>
      <button onclick={dialogTrigger(() => open('views'))}
        ><Icon name="camera" />{titles.views}</button
      >
      {#if canMap}<button
          aria-label={fr ? 'Plans des ponts' : 'Deck maps'}
          title={fr ? 'Plans des ponts (A)' : 'Deck maps (A)'}
          onclick={() => p.chart()}
          ><Icon name="map" /><span class="chart-label">{fr ? 'Plans' : 'Maps'}</span></button
        >{/if}
      {#if canHide}<button
          aria-label={fr ? 'Masquer les commandes' : 'Hide controls'}
          title={fr ? 'Masquer les commandes (H)' : 'Hide controls (H)'}
          onclick={() => (cinema = true)}><Icon name="cinema" /></button
        >{/if}
      {#if layout || p.mode === 'overview'}<button
          disabled={fallback}
          onclick={() => {
            p.show(layout ? 'overview' : 'section')
            showNames = false
          }}
          ><Icon name="plan" />{layout && !fallback
            ? $w.ship
            : fr
              ? 'Plan en coupe'
              : 'Deck plan'}</button
        >{/if}
      {#if p.mode === 'compare' || p.mode === 'walk'}<button onclick={() => p.show('scene')}
          >{fr ? 'Retour à la scène' : 'Back to scene'} ×</button
        >{/if}
      {#if frame.nen}<button class="filtered" onclick={dialogTrigger(() => open('filters'))}
          >Nen · {frame.nen}</button
        >{/if}
    </div>
    {#if loading}<p class="notice" role="status">
        {$t.reconstruction.loadingPerspective}
      </p>{:else if error}<p class="notice" role="alert">
        {$t.reconstruction.perspectiveUnavailable}
      </p>{:else if fallback}<p class="notice" role="status">
        {fr
          ? '3D indisponible sur cet appareil. Plan interactif activé.'
          : '3D unavailable on this device. Interactive plan enabled.'}
      </p>{/if}
    {#if follow}<div class="follow-bar" data-hatsu-pass>
        <strong>{follow.name}</strong>
        {$t.reconstruction.followCount(follow.count)}<button
          aria-label={$t.reconstruction.previousTrace}
          onclick={follow.onPrevious}>←</button
        ><button aria-label={$t.reconstruction.nextTrace} onclick={follow.onNext}>→</button><button
          aria-label={$w.unfollow}
          onclick={follow.onStop}>×</button
        >
      </div>{/if}
  </section>
  <div
    class="caption"
    class:solid={layout || p.mode === 'walk' || sources.length > 1}
    data-hatsu-pass
  >
    {#if p.trip}<TripStrip player={p} {fr} edit={() => open('branch')} />{:else}
      <button
        class="event-strip"
        aria-label={$w.details}
        onclick={dialogTrigger(() => open('event'))}
        ><small
          >{$t.common.chapterShort(frame.chapter)}{#if time}
            · {time}{/if}</small
        ><strong>{frame.title}</strong></button
      >
      <button
        class="cause"
        aria-label={titles.causes}
        title={titles.causes}
        onclick={dialogTrigger(() => open('causes'))}
        ><Icon name="graph" /><span>{fr ? 'Causalité' : 'Causality'}</span></button
      >
    {/if}
  </div>
  <ReconstructionTransport player={p} {open} outside={sources[0]?.kind === 'ship'} />
</div>
<ReconstructionDrawer
  open={p.panel !== null}
  title={p.panel ? titles[p.panel] : ''}
  {opener}
  onClose={close}
>
  {#if p.panel === 'timeline'}{@render timeline(
      close,
    )}{:else if p.panel === 'filters'}{@render filters(
      showNames,
      (value) => {
        showNames = value
        if (value) {
          p.stopEdit()
          p.mode = 'section'
        }
      },
      close,
    )}{:else if p.panel === 'person' || p.panel === 'event'}{@render inspector(
      p.panel,
      close,
      selectedDeck,
    )}{:else if p.panel}<Panels
      player={p}
      {frame}
      {venues}
      {links}
      {fr}
      {close}
      {open}
      {fallback}
    />{/if}
</ReconstructionDrawer>
