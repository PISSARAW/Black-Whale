<script lang="ts">
  import { onMount, untrack } from 'svelte'
  import { page } from '$app/stores'
  import { link, locale, t } from '$lib/i18n'
  import TourPageHeader from '$lib/components/tour/TourPageHeader.svelte'
  import { Fullscreen } from '$lib/tour/fullscreen.svelte'
  import VisitToolbar from './VisitToolbar.svelte'
  import WaySigns from './WaySigns.svelte'
  import VisitHelp from './VisitHelp.svelte'
  import { cemeteryViews } from './memorial'
  import { itinerary } from './itinerary'
  import { names, viewpoints } from './placeNames'
  import Chatter from './Chatter.svelte'
  import type { Caption } from './chatter'
  import AudioButtons from './AudioButtons.svelte'
  import Group from './Group.svelte'
  import type { ChildId } from './roaming'
  import Conversation from './Conversation.svelte'
  import type { Encounter } from './encounters'
  import PlayerSelect from './PlayerSelect.svelte'
  import Seo from '$lib/components/Seo.svelte'
  import { LOCATIONS } from '../../../../demos/sarasa/meteor-city/locations'
  import { goto } from '$app/navigation'
  import type { createViewer, Heading } from './viewer'

  const places = Object.keys(names).map((id) => LOCATIONS.find((p) => p.id === id)!)
  const controls = [
    ['left', '←', 'Gauche', 'Left'],
    ['forward', '↑', 'Avancer', 'Forward'],
    ['back', '↓', 'Reculer', 'Back'],
    ['right', '→', 'Droite', 'Right'],
    ['up', '＋', 'Monter', 'Ascend'],
    ['down', '−', 'Descendre', 'Descend'],
  ]
  let inThirdPerson = $state(false)
  const walkingControls = $derived([
    ...controls.slice(0, 4),
    ['jump', '↟', 'Sauter · maintenir pour grimper', 'Jump · hold to climb'],
    ...(inThirdPerson ? [['fast', '»', 'Courir', 'Run']] : []),
  ])
  let line = $state<Caption | null>(null)
  let members = $state<ChildId[]>([])
  let encounter = $state<Encounter>(null)
  let music = $state(false)
  let ambient = $state(false)
  let audible = $state(false)
  let gripping = $state(false)
  let canvas: HTMLCanvasElement
  let viewer = $state<ReturnType<typeof createViewer>>()
  let status = $state<'loading' | 'ready' | 'error'>('loading')
  let shot = $state(-1)
  let signs = $state<Heading[]>([])
  let current = $state('')
  const screen = new Fullscreen()
  $effect(() => screen.watch())
  $effect(() => {
    document.documentElement.lang = $locale
    viewer?.language($locale)
  })
  let destination = $state('')
  function focus() {
    canvas?.focus({ preventScroll: true })
  }
  function select(id: string) {
    focus()
    destination = ''
    if (id === place.id) return focusView(-1)
    void goto($link('/tour/meteor-city?lieu=' + id), { noScroll: true, keepFocus: true })
  }
  function guide(id: string) {
    const next = itinerary(id, destination)[1]
    if (id === 'cimetiere' && destination === id) viewer?.face(id)
    else if (next) viewer?.face(next)
    else destination = ''
  }
  function travel(id: string) {
    destination = id
    if (shot >= 0) void viewer?.visit(place).catch(() => (status = 'error'))
    else guide(current)
  }
  function enter(id: string) {
    status = 'ready'
    current = id
    if (destination) guide(id)
    shot = -1
    if (place.id !== id) {
      const url = new URL($page.url)
      url.searchParams.set('lieu', id)
      void goto(url, { replaceState: true, keepFocus: true, noScroll: true })
    }
  }
  const fr = $derived($locale === 'fr')
  const place = $derived(
    places.find((p) => p.id === $page.url.searchParams.get('lieu')) ?? places[0],
  )
  const label = $derived(fr ? place.label : names[place.id])
  const shots = $derived(place.id === 'cimetiere' ? cemeteryViews : place.shots)

  onMount(() => {
    let closed = false
    import('./viewer')
      .then(({ createViewer }) => {
        if (!closed)
          viewer = createViewer(canvas, {
            enter,
            cancelled: () => (destination = ''),
            audible: (voice, environment, score) => {
              music = score
              audible = voice
              ambient = environment
            },
            speak: (value) => (line = value),
            party: (value) => (members = value),
            encounter: (value) => (encounter = value),
            grip: (active) => (gripping = active),
            signs: (items) => (signs = items),
            error: () => {
              status = 'error'
            },
          })
      })
      .catch(() => {
        status = 'error'
      })
    return () => {
      closed = true
      screen.leave()
      viewer?.destroy()
    }
  })

  $effect(() => {
    if (!viewer || untrack(() => current) === place.id) return
    let cancelled = false
    status = 'loading'
    shot = -1
    viewer
      .visit(place)
      .then((ok) => {
        if (ok && !cancelled) status = 'ready'
      })
      .catch(() => {
        if (!cancelled) status = 'error'
      })
    return () => {
      cancelled = true
    }
  })

  function focusView(index: number) {
    destination = ''
    shot = index
    if (index < 0)
      void viewer?.visit(place).catch(() => {
        status = 'error'
      })
    else viewer?.aim(shots[index])
    canvas.focus({ preventScroll: true })
  }
  async function choose(id: string) {
    if (!viewer) return
    await viewer.embody(id)
    inThirdPerson = !!id
    if (shot >= 0) focusView(-1)
    canvas.focus({ preventScroll: true })
  }
  function hold(event: PointerEvent, action: string) {
    event.preventDefault()
    const button = event.currentTarget as HTMLElement
    button.setPointerCapture(event.pointerId)
    viewer?.press(action, true)
  }
</script>

<Seo title="Meteor City · {$t.nav.tourModes}" description={$t.tour.modes.meteor.description} />
<div class="meteor">
  <TourPageHeader
    title="Meteor City"
    primary={{ href: $link('/tour/modes'), label: $t.nav.tourModes }}
    intro={$t.tour.modes.meteor.description}
    counts={fr ? '12 lieux · 9 enfants' : '12 locations · 9 children'}
    scale={fr ? 'Chap. 395–397' : 'Ch. 395–397'}
    modesTitle={$t.nav.tourModes}
    modesHref={$link('/tour/modes')}
    morenaTitle={$t.nav.virtualTour}
    morenaHref={$link('/tour')}
  />
  <div class="tour" class:immersive={screen.immersive}>
    <VisitToolbar
      {fr}
      current={place.id}
      {select}
      {travel}
      {focus}
      immersive={screen.immersive}
      fullscreen={() => {
        void screen.toggle()
        focus()
      }}
    >
      {#snippet tools()}
        {#if viewer}<PlayerSelect {fr} {choose} />{/if}
        {#if members.length}<Group {fr} {members} release={(id) => viewer?.release(id)} />{/if}
      {/snippet}
      {#snippet settings()}
        <VisitHelp {fr} pages={place.pages} mentioned={place.evidence === 'mentioned'}>
          {#snippet audio()}
            <AudioButtons
              {fr}
              {audible}
              voices={() => viewer?.voices()}
              {music}
              toggleMusic={(value) => viewer?.music(value)}
              on={ambient}
              ambience={(on) => viewer?.ambience(on)}
            />
          {/snippet}
        </VisitHelp>
      {/snippet}
    </VisitToolbar>
    <section aria-label={label}>
      <canvas bind:this={canvas} tabindex="0" aria-label={label} aria-describedby="instructions"
      ></canvas>
      {#if status === 'ready'}
        <div class="views">
          {#if line && shot < 0 && !encounter?.talking}
            <Chatter {line} {fr} answer={() => viewer?.answer()} />
          {/if}
          <strong class:grip={gripping} aria-live="polite"
            >{gripping
              ? fr
                ? 'Prise trouvée · maintenez pour grimper'
                : 'Ledge caught · hold to climb'
              : label}</strong
          >
          {#if destination}
            <button class="trip" onclick={() => viewer?.cancelGuide()}
              >{fr ? 'Maintenir ↑ vers' : 'Hold ↑ to'}
              {fr ? places.find((p) => p.id === destination)?.label : names[destination]} ×</button
            >
          {/if}
        </div>
        <div class="angles">
          <select
            aria-label={fr ? 'Point de vue' : 'Viewpoint'}
            value={shot}
            onchange={(event) => focusView(Number(event.currentTarget.value))}
          >
            <option value={-1}>{fr ? 'À pied' : 'Walk'}</option>
            {#each shots as view, i (view.label)}
              <option value={i}>{fr ? view.label : viewpoints[place.id][i]}</option>
            {/each}
          </select>
          <button onclick={() => focusView(shot)} aria-label={fr ? 'Recentrer' : 'Reset view'}
            >↺</button
          >
        </div>
        {#if shot < 0}
          {#if encounter}
            <Conversation
              reply={(index) => encounter && viewer?.reply(encounter.id, index)}
              invite={() => viewer?.invite()}
              {fr}
              {encounter}
              interact={() => viewer?.interact()}
            />
          {/if}
          {#if !encounter?.talking}
            <WaySigns {fr} {signs} {travel} />
          {/if}
        {/if}
        <div class="pad">
          {#each shot < 0 ? walkingControls : controls as [action, icon, french, english] (action)}
            <button
              aria-label={fr ? french : english}
              title={fr ? french : english}
              class:jump={action === 'jump'}
              onpointerdown={(e) => hold(e, action)}
              onlostpointercapture={() => viewer?.press(action, false)}
              onkeydown={(e) => {
                if (e.key === ' ') viewer?.press(action, true)
              }}
              onkeyup={() => viewer?.press(action, false)}
              onblur={() => viewer?.press(action, false)}>{icon}</button
            >
          {/each}
        </div>
      {:else}
        <div class="status" role="status">
          {#if status === 'error'}
            {fr
              ? 'Chargement impossible. Vérifiez que WebGL est activé.'
              : 'Could not load this scene. Check that WebGL is enabled.'}
            <button onclick={() => window.location.reload()}>{fr ? 'Réessayer' : 'Retry'}</button>
          {:else}
            {fr ? 'Chargement' : 'Loading'} · {label}…
          {/if}
        </div>
      {/if}
    </section>
  </div>
  <p id="instructions" class="sr-only">
    {fr
      ? 'Glissez pour regarder autour de vous. ZQSD ou flèches pour marcher. M pour le plan, V pour le plein écran. Toutes les commandes sont dans Options.'
      : 'Drag to look around. WASD or arrows to walk. M for map, V for fullscreen. See Options for all controls.'}
  </p>
</div>

<style>
  .meteor {
    color: var(--ivory);
  }
  .tour {
    max-width: 1800px;
    margin: auto;
    padding: 0 var(--page-gutter) 3rem;
  }
  section {
    position: relative;
    height: clamp(400px, 70svh, 900px);
    overflow: hidden;
    background: #101418;
    border-radius: 6px;
    border: 1px solid var(--line-default);
  }
  .immersive {
    position: fixed;
    inset: 0;
    z-index: 90;
    display: flex;
    flex-direction: column;
    height: 100dvh;
    max-width: none;
    padding: 0;
    background: #050505;
  }
  .immersive section {
    flex: 1;
    min-height: 0;
    height: auto;
    border: 0;
    border-radius: 0;
  }
  .views,
  .angles,
  .pad {
    display: flex;
    align-items: center;
    gap: 0.35rem;
  }
  .views {
    flex-wrap: wrap;
  }
  .angles {
    position: absolute;
    top: 0.75rem;
    right: 0.75rem;
    background: #0a1015df;
    border-radius: 6px;
    padding: 0.28rem;
  }
  select {
    background: #12171c;
    color: var(--text-primary);
    border: 1px solid var(--line-default);
    border-radius: 4px;
    font-size: 0.82rem;
    height: 38px;
    max-width: 16rem;
    padding: 0 0.45rem;
    cursor: pointer;
  }
  button:hover {
    background: #272722;
    border-color: var(--accent-gold);
  }
  .trip {
    color: #ffe396;
    font-size: 0.82rem;
  }
  canvas,
  .status {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  canvas,
  button {
    touch-action: none;
    user-select: none;
  }
  canvas {
    cursor: grab;
    outline-offset: -3px;
  }
  canvas:active {
    cursor: grabbing;
  }
  .views,
  .pad,
  .status {
    position: absolute;
    background: #0a1015df;
    padding: 0.45rem;
    border-radius: 10px;
  }
  .views {
    top: 0.75rem;
    left: 0.75rem;
    max-width: calc(100% - 19rem);
  }
  strong {
    padding: 0 0.45rem;
    font-size: 0.9rem;
  }
  .views button {
    padding: 0 0.55rem;
  }
  .pad {
    bottom: 0.75rem;
    left: 50%;
    transform: translateX(-50%);
    flex-wrap: nowrap;
    gap: 0.2rem;
  }
  button {
    border: 1px solid #ffffff38;
    background: transparent;
    color: inherit;
    border-radius: 6px;
    min-width: 40px;
    height: 42px;
    cursor: pointer;
  }
  button:active {
    border-color: var(--gold, #ffd700);
  }
  .grip {
    color: var(--gold, #ffd700);
  }
  .pad .jump {
    color: var(--gold, #ffd700);
    border-color: #e8bc4299;
  }
  .pad button {
    font-size: 1.25rem;
  }
  .status {
    display: grid;
    place-content: center;
    text-align: center;
    gap: 1rem;
  }
  @media (max-width: 800px) {
    .tour:not(.immersive) section {
      height: clamp(410px, calc(100svh - 17.5rem), 760px);
    }
    .views {
      left: 0.45rem;
      top: 0.45rem;
      max-width: calc(100% - 9.5rem);
      padding: 0.38rem;
      border-radius: 5px;
    }
    strong {
      font-size: 0.76rem;
      padding: 0.1rem;
    }
    .angles {
      right: 0.45rem;
      top: 0.45rem;
      gap: 0.12rem;
      padding: 0.18rem;
    }
    .angles button {
      min-width: 31px;
      height: 34px;
    }
    select {
      max-width: 6.25rem;
      font-size: 0.72rem;
      height: 34px;
    }
    .pad button {
      min-width: min(40px, 12vw);
    }
    .trip {
      height: auto;
      min-height: 35px;
      font-size: 0.73rem;
    }
  }
</style>
