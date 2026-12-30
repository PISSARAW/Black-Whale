<script lang="ts">
  import { onMount, tick } from 'svelte'
  import { locale, link } from '$lib/i18n'
  import { Fullscreen } from '$lib/tour/fullscreen.svelte'
  import { chapterTime } from '$lib/cinema/youtube'
  import { youtube } from '$lib/seo/social'
  import Icon from '$lib/cinema/Icon.svelte'
  import Tool from '../community/Icon.svelte'
  import { change, restore, write, numberLabel, type Show, type Library } from './programme'
  import { wrap } from './theatre/positions'
  import type { start } from './theatre/scene'
  import Programme from './Programme.svelte'
  import Player from './Player.svelte'

  let { shows, limit }: { shows: Show[]; limit: number | null } = $props()
  const fr = $derived($locale === 'fr')
  const fs = new Fullscreen()
  let library = $state.raw<Library>({ saved: [], recent: [] })
  let current = $state(0),
    roaming = $state(false),
    hint = $state(false)
  let canvas = $state<HTMLCanvasElement>()
  let scene = $state.raw<ReturnType<typeof start>>()
  let status = $state<'loading' | 'ready' | 'fallback'>('loading')
  let catalogue = $state<Programme>()
  let queue = $state.raw<Show[]>([])
  let rail = $state<HTMLDivElement>()
  let knob = $state({ x: 0, y: 0 })
  function visit() {
    scene?.explore()
    canvas?.focus({ preventScroll: true })
  }
  function steer(e: PointerEvent) {
    const button = e.currentTarget as HTMLButtonElement
    if (e.type === 'pointerdown') button.setPointerCapture(e.pointerId)
    if (!button.hasPointerCapture(e.pointerId)) return
    const box = button.getBoundingClientRect()
    const dx = e.clientX - box.x - box.width / 2
    const dy = e.clientY - box.y - box.height / 2
    const scale = Math.max(box.width * 0.3, Math.hypot(dx, dy))
    knob = { x: dx / scale, y: dy / scale }
    scene?.steer(knob.x, knob.y)
  }
  function releaseStick() {
    knob = { x: 0, y: 0 }
    scene?.steer(0, 0)
  }
  let failed = $state(false)
  const active = $derived(shows[current])
  const saved = $derived(library.saved.includes(active.id))
  const player = $derived(queue.length > 0)
  const caption = $derived(active.title.split(' · '))
  const fullTitle = $derived(
    fs.immersive ? (fr ? 'Réduire' : 'Restore') : fr ? 'Plein écran' : 'Full screen',
  )
  const saveTitle = $derived(
    saved
      ? fr
        ? 'Retirer de ma liste'
        : 'Remove from my list'
      : fr
        ? 'Ajouter à ma liste'
        : 'Add to my list',
  )
  const paused = $derived(player || !!catalogue?.isOpen())
  $effect(() => fs.watch())
  $effect(() => scene?.pause(paused))
  $effect(() => {
    const tile = rail?.children[current] as HTMLElement | undefined
    if (tile && rail) rail.scrollLeft = tile.offsetLeft - (rail.clientWidth - tile.clientWidth) / 2
  })
  function update(show: Show, field: keyof Library) {
    library = change(library, show.id, field)
    failed = !write(library)
  }
  function save(show: Show) {
    update(show, 'saved')
  }
  function select(index: number) {
    current = index
    hint = false
  }
  function focus(index: number) {
    select(index)
    scene?.aim(index)
  }
  function advance(delta: number) {
    focus(wrap(current + delta, shows.length))
  }
  function play(show = active, order = shows) {
    current = show.index
    queue = order
    update(show, 'recent')
    hint = false
  }
  function returnToRoom() {
    queue = []
    focus(current)
    void tick().then(() => canvas?.focus({ preventScroll: true }))
  }
  function fallback() {
    scene?.dispose()
    scene = undefined
    status = 'fallback'
    roaming = false
  }
  function shortcut(e: KeyboardEvent) {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || paused) return
    if (e.key === 'Escape') return escape()
    if (
      e.target instanceof HTMLElement &&
      e.target.closest('input,textarea,select,[contenteditable=true]')
    )
      return
    command(e)
  }
  function escape() {
    if (hint) hint = false
    else if (roaming) focus(current)
    else if (fs.immersive) void fs.toggle()
  }
  function command(e: KeyboardEvent) {
    if (e.target === canvas && e.key === 'Enter') {
      play()
      return
    }
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      advance(e.key === 'ArrowRight' ? 1 : -1)
    }
    if (/^[zqwasd]$/i.test(e.key)) startWalking(e)
  }
  function startWalking(e: KeyboardEvent) {
    if (!canvas || !scene || e.target === canvas) return
    canvas.focus({ preventScroll: true })
    canvas.dispatchEvent(new KeyboardEvent('keydown', { key: e.key }))
  }
  onMount(() => {
    let gone = false
    const surface = canvas!
    surface.addEventListener('webglcontextlost', fallback)
    library = restore()
    const requested = new URL(location.href).searchParams.get('short')
    current = Math.max(
      0,
      shows.findIndex((s) => s.slug === requested),
    )
    async function init() {
      try {
        const { start } = await import('./theatre/scene')
        if (gone) return
        scene = start(surface, shows, {
          initial: current,
          select,
          view: (value) => (roaming = value),
          step: advance,
          play: () => play(),
        })
        status = 'ready'
      } catch (error) {
        if (!gone) {
          console.warn('Shorts theatre', error)
          fallback()
        }
      }
    }
    void init()
    return () => {
      gone = true
      surface.removeEventListener('webglcontextlost', fallback)
      scene?.dispose()
      if (fs.immersive) fs.leave()
    }
  })
</script>

<svelte:window onkeydown={shortcut} />
<div
  class="premiere"
  class:expanded={fs.immersive}
  data-hatsu-pass
  data-mode={status}
  data-roaming={roaming}
>
  {#if status !== 'fallback'}
    <canvas
      bind:this={canvas}
      tabindex="0"
      aria-label={fr
        ? 'Salle de cinéma 3D. ZQSD pour marcher, glisse pour regarder autour de toi.'
        : '3D cinema. Move with WASD, drag to look around.'}
    ></canvas>
  {/if}
  {#if status !== 'ready'}
    <div class="curtain" style:--cover={'url("' + active.poster + '")'}>
      <img src={active.poster} alt="" />
      <small role="status"
        >{status === 'loading'
          ? fr
            ? 'Ouverture de la salle…'
            : 'Opening the theatre…'
          : fr
            ? 'Vue 2D · WebGL indisponible'
            : '2D view · WebGL unavailable'}</small
      >
    </div>
  {/if}
  <header class="marquee">
    <div class="brand">
      <a
        class="circle"
        href={$link('/cinema')}
        aria-label={fr ? 'Retour au cinéma' : 'Back to Cinema'}
        title={fr ? 'Cinéma' : 'Cinema'}><Icon name="back" size={21} /></a
      >
      <h1>
        <svg width="28" height="34" viewBox="0 0 30 36" aria-hidden="true">
          <path
            fill="#ff3045"
            d="M5 8 19 1a7 7 0 0 1 7 12l-4 2a7 7 0 0 1 3 13l-14 7a7 7 0 0 1-7-12l4-2A7 7 0 0 1 5 8Z"
          />
          <path fill="#fff" d="M11 12.5v11L21 18z" />
        </svg>
        <span>YouTube </span>Shorts
      </h1>
    </div>
    <nav aria-label={fr ? 'Cinéma' : 'Cinema'}>
      <button class="under" aria-current="page" onclick={() => focus(current)}
        >{status === 'fallback'
          ? fr
            ? 'Affiches'
            : 'Posters'
          : fr
            ? 'Salle 3D'
            : '3D theatre'}</button
      >
      <button onclick={() => catalogue?.show('all')}>{fr ? 'Programme' : 'Browse'}</button>
      <button onclick={() => catalogue?.show('saved')}>{fr ? 'Ma liste' : 'My list'}</button>
    </nav>
    <div class="actions">
      {#if scene}
        {#if !roaming}
          <button class="explore" onclick={visit}
            ><Tool name="compass" size={19} />{fr ? 'Explorer' : 'Explore'}</button
          >
        {:else}
          <button
            class="circle"
            aria-expanded={hint}
            aria-label={fr ? 'Commandes' : 'Controls'}
            title={fr ? 'Commandes' : 'Controls'}
            onclick={() => (hint = !hint)}
          >
            <Tool name="compass" size={21} />
          </button>
        {/if}
      {/if}
      <button class="circle" title={fullTitle} aria-label={fullTitle} onclick={() => fs.toggle()}
        ><Tool name={fs.immersive ? 'shrink' : 'expand'} size={19} /></button
      >
    </div>
  </header>
  {#if hint}
    <div class="instructions">
      <button class="circle" aria-label={fr ? 'Fermer' : 'Close'} onclick={() => (hint = false)}
        ><Icon name="close" /></button
      >
      <h3>{fr ? 'Dans la salle' : 'In the theatre'}</h3>
      <p>
        {fr
          ? 'Clique au sol ou utilise ZQSD pour marcher. Glisse pour regarder autour de toi.'
          : 'Click the floor or use WASD to walk. Drag to look around.'}
      </p>
      <p>
        {fr
          ? 'Choisis une affiche pour t’en approcher. Clique sur l’écran central pour lancer le Short.'
          : 'Choose a poster to approach it. Click the centre screen to play its Short.'}
      </p>
      <p>
        {fr
          ? 'Utilise la molette pour changer d’écran, ou pour zoomer en visite libre.'
          : 'Scroll to change screens, or to zoom when exploring.'}
      </p>
    </div>
  {/if}
  {#if roaming}
    <button class="reset-view" onclick={() => focus(current)}
      ><Tool name="reset" size={16} />{fr ? 'Recentrer' : 'Recenter'}</button
    >
  {/if}
  <div class="bill">
    <div class="now" aria-live="polite">
      <div class="info">
        <span>{fr ? 'Écran' : 'Screen'} {numberLabel(current)}</span><i></i>{active.category}<i
        ></i>{chapterTime(active.seconds)}
      </div>
      <h2>{caption[0]}</h2>
      {#if caption[1]}<p>{caption[1]}</p>{/if}
    </div>
    <div class="actions">
      <button class="watch" onclick={() => play()}
        ><Icon name="play" fill size={19} />{fr ? 'Regarder' : 'Watch'}</button
      >
      <button
        class="circle"
        aria-label={saveTitle}
        title={saveTitle}
        aria-pressed={saved}
        onclick={() => save(active)}><Tool name="save" fill={saved} size={20} /></button
      >
      <a
        href={active.url}
        target="_blank"
        rel="noopener noreferrer"
        class="circle"
        aria-label={fr ? 'Voir sur YouTube' : 'Watch on YouTube'}
        title={fr ? 'Voir sur YouTube' : 'Watch on YouTube'}><Tool name="external" size={20} /></a
      >
    </div>
    {#if failed}<small role="status"
        >{fr ? 'Sauvegarde locale indisponible' : 'Local storage unavailable'}</small
      >{/if}
  </div>
  {#if roaming}
    <div class="walk-guide">
      <small
        >{fr
          ? 'Glisse pour tourner · ZQSD ou clic au sol'
          : 'Drag to turn · WASD or click the floor'}</small
      >
      <button
        class="stick"
        aria-label={fr ? 'Marcher' : 'Walk'}
        onpointerdown={steer}
        onpointermove={steer}
        onlostpointercapture={releaseStick}
        onclick={(e) => {
          if (e.detail === 0) visit()
        }}
      >
        <i style:transform={'translate(' + knob.x * 75 + '%, ' + knob.y * 75 + '%)'}></i>
      </button>
    </div>
  {:else if shows.length > 1}
    <section class="reels" aria-label={fr ? 'Écrans de la salle' : 'Theatre screens'}>
      <button
        class="arrow"
        aria-label={fr ? 'Écran précédent' : 'Previous screen'}
        onclick={() => advance(-1)}><Icon name="prev" size={26} /></button
      >
      <div class="rail" bind:this={rail}>
        {#each shows as show (show.id)}
          <button
            aria-pressed={active === show}
            aria-label={show.title}
            title={show.title}
            onclick={() => focus(show.index)}
          >
            <img src={show.poster} alt="" draggable="false" />
          </button>
        {/each}
      </div>
      <button
        class="arrow"
        aria-label={fr ? 'Écran suivant' : 'Next screen'}
        onclick={() => advance(1)}><Icon name="next" size={26} /></button
      >
    </section>
  {/if}
  <Programme
    bind:this={catalogue}
    {shows}
    {library}
    {save}
    {play}
    {focus}
    {limit}
    channel={youtube.url + '/shorts'}
  />
  {#if player}
    <Player {queue} {active} {save} {saved} {play} close={returnToRoom} />
  {/if}
  <noscript>
    {#each shows as show (show.id)}<a href={show.url}>{show.title}</a>{/each}
  </noscript>
</div>
