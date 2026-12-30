<script lang="ts">
  import { onMount, onDestroy, untrack } from 'svelte'
  import { theoryLabel } from '../workspace/labels'
  import { locale, link } from '$lib/i18n'
  import { Fullscreen } from '$lib/tour/fullscreen.svelte'
  import Icon from '../../community/Icon.svelte'
  import { colors, initial, profilePath, type Exhibitor, type Work } from './catalog'
  import { exhibition, stands } from './positions'
  import type { start, Pin } from './scene'
  import './gallery.css'
  let {
    artists,
    selected,
    select,
    suffix,
    works = [],
  }: {
    artists: Exhibitor[]
    selected: string
    select: (slug: string) => void
    suffix: string
    works?: Work[]
  } = $props()
  const profile = $derived(works.length > 0)
  let edition = $state('')
  const slide = $derived(works.find((w) => w.edition === edition && w.slug === selected))
  export function project(work: Work) {
    if (!stage) return
    if (map) overhead()
    edition = edition === work.edition ? '' : work.edition
    stage.visit(slot)
    if (canvas && canvas.getBoundingClientRect().top < 0) canvas.scrollIntoView({ block: 'center' })
  }
  export function available() {
    return status === 'ready'
  }
  const fs = new Fullscreen()
  const fr = $derived($locale === 'fr')
  let canvas = $state<HTMLCanvasElement>()
  let stage = $state.raw<ReturnType<typeof start>>()
  let status = $state<'loading' | 'ready' | 'fallback'>('loading')
  let map = $state(false)
  let pins = $state.raw<Pin[]>([])
  const first = untrack(() => (profile ? selected : ''))
  const index = $derived(
    Math.max(
      0,
      artists.findIndex((a) => a.slug === selected),
    ),
  )
  const anchor = $derived(
    Math.max(
      0,
      artists.findIndex((a) => a.slug === first),
    ),
  )
  const offset = $derived(artists.length ? (index - anchor + artists.length) % artists.length : 0)
  const number = $derived(Math.floor(offset / stands.length))
  const count = $derived(Math.ceil(artists.length / stands.length))
  const active = $derived(artists[index])
  const slot = $derived(offset % stands.length)
  const room = $derived(exhibition(artists, anchor, number))
  const toggleMap = $derived(
    map
      ? fr
        ? 'Suivre mon avatar'
        : $theoryLabel('Follow my avatar')
      : fr
        ? 'Plan de la galerie'
        : $theoryLabel('Gallery map'),
  )
  const full = $derived(
    fs.immersive
      ? fr
        ? 'Réduire'
        : $theoryLabel('Exit full screen')
      : fr
        ? 'Plein écran'
        : $theoryLabel('Full screen'),
  )
  const center = $derived(fr ? 'Revenir au centre' : $theoryLabel('Back to centre'))
  let previous = untrack(() => selected)
  let previousSlot = untrack(() => slot)
  function fallback() {
    stage?.dispose()
    stage = undefined
    status = 'fallback'
    map = false
  }
  onMount(() => {
    let stopped = false
    async function load() {
      try {
        const engine = await import('./scene')
        if (stopped || !canvas) return
        canvas.addEventListener('webglcontextlost', fallback, { once: true })
        stage = engine.start(canvas, {
          select: (i) => {
            const next = room[i]
            if (next && next.slug !== selected) select(next.slug)
          },
          project: (markers) => {
            pins = markers
          },
        })
        status = 'ready'
      } catch (e) {
        if (!stopped) {
          console.warn('Creator gallery', e)
          fallback()
        }
      }
    }
    void load()
    return () => {
      stopped = true
      stage?.dispose()
    }
  })
  $effect(() => {
    const current = stage
    if (!current) return
    current.display(room, $locale, slide)
    if ((previous !== selected || previousSlot !== slot) && active) current.visit(slot)
    previousSlot = slot
    previous = selected
  })
  $effect(() => fs.watch())
  onDestroy(() => {
    if (fs.immersive) fs.leave()
  })
  function choose(person: Exhibitor) {
    if (person.slug === selected) stage?.visit(slot)
    else select(person.slug)
  }
  function step(delta: number) {
    const i = (index + delta + artists.length) % artists.length
    choose(artists[i])
  }
  function overhead() {
    map = !map
    stage?.mode(map)
  }
  function home() {
    if (map) overhead()
    stage?.reset()
  }
</script>

<svelte:window
  onkeydown={(e) => {
    if (e.key === 'Escape' && fs.immersive) void fs.toggle()
  }}
/>
<section
  class="exhibition"
  class:map
  class:projecting={!!slide && !map}
  class:expanded={fs.immersive}
  data-state={status}
  data-artist={active?.slug}
  aria-label={fr ? 'Galerie 3D des créateurs' : $theoryLabel('3D creator gallery')}
>
  {#if status !== 'fallback'}
    <canvas
      bind:this={canvas}
      tabindex="0"
      aria-label={fr
        ? 'Marcher avec les flèches ou ZQSD. Glisser pour tourner.'
        : $theoryLabel('Walk with arrow keys or WASD. Drag to turn.')}
    ></canvas>
  {/if}
  {#if status !== 'ready'}
    <div class="curtain" role="status">
      <Icon name="compass" size={40} />{status === 'loading'
        ? fr
          ? 'Ouverture de la galerie…'
          : 'Opening the gallery…'
        : fr
          ? 'Vue 3D indisponible · Navigation par profil'
          : '3D unavailable · Browse profiles'}
    </div>
  {/if}
  <div class="mast">
    <span>
      Black Whale 01
      {#if count}
        · <label class="rooms">
          {fr ? 'Salle' : 'Room'}
          {String(number + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
          {count > 1 ? '⌄' : ''}
          <select
            aria-label={fr ? 'Choisir une salle' : $theoryLabel('Choose a room')}
            value={number}
            onchange={(e) =>
              choose(
                artists[(anchor + Number(e.currentTarget.value) * stands.length) % artists.length],
              )}
          >
            {#each Array(count) as _, i (i)}
              <option value={i}
                >{fr ? 'Salle' : 'Room'}
                {i + 1} · {artists[(anchor + i * stands.length) % artists.length].author}</option
              >
            {/each}
          </select>
        </label>
      {/if}
    </span>
    <div>{fr ? 'Galerie des créateurs' : 'Creator gallery'}</div>
  </div>
  {#if status === 'ready'}
    <div class="tools">
      <button aria-pressed={map} aria-label={toggleMap} title={toggleMap} onclick={overhead}
        ><Icon name={map ? 'compass' : 'map'} /></button
      >
      <button aria-label={center} title={center} onclick={home}><Icon name="reset" /></button>
      <button aria-label={full} title={full} onclick={() => fs.toggle()}
        ><Icon name={fs.immersive ? 'shrink' : 'expand'} /></button
      >
    </div>
    <div class="scale">
      <button aria-label="Zoom +" onclick={() => stage?.scale(0.83)}><Icon name="plus" /></button
      ><button aria-label="Zoom −" onclick={() => stage?.scale(1.2)}><Icon name="minus" /></button>
    </div>
    {#if map}
      {#each pins as pin (pin.index)}
        {@const person = room[pin.index]}
        {#if person}
          <button
            class="marker"
            style:left={pin.x + 'px'}
            style:top={pin.y + 'px'}
            aria-label={person.author}
            title={person.author}
            aria-pressed={person.slug === selected}
            onclick={() => {
              choose(person)
              overhead()
            }}>{initial(person.author)}</button
          >
        {/if}
      {/each}
    {/if}
  {/if}
  {#if active}
    <div class="guide">
      {#if slide && !map && status === 'ready'}
        <a class="reading" href={$link(slide.path + suffix)}
          >{slide.title[$locale]} <Icon name="arrow" size={15} /></a
        >
      {:else if status === 'ready'}<p>
          {map
            ? fr
              ? 'Choisis un monogramme pour rejoindre son exposition'
              : 'Choose an initial to visit an exhibit'
            : fr
              ? 'Clique pour marcher · Glisse pour tourner · Flèches ou ZQSD'
              : 'Click to walk · Drag to turn · Arrow keys or WASD'}
        </p>{/if}
      <div class="selector">
        <button
          aria-label={fr ? 'Créateur précédent' : $theoryLabel('Previous creator')}
          disabled={artists.length < 2}
          onclick={() => step(-1)}><Icon name="arrow" /></button
        >
        {#snippet label()}
          <b style:--ink={colors(active.slug)[1]}>{initial(active.author)}</b>
          <span
            ><strong><bdi>{active.author}</bdi></strong><small
              >{active.platform} · {profile && status === 'fallback'
                ? fr
                  ? 'Voir les théories'
                  : 'View theories'
                : profile
                  ? slide
                    ? fr
                      ? 'Revoir l’affiche'
                      : 'Show poster'
                    : fr
                      ? 'Projeter la théorie'
                      : 'Project theory'
                  : fr
                    ? 'Ouvrir le profil'
                    : 'Open profile'}</small
            ></span
          >
        {/snippet}
        {#if profile && status !== 'fallback'}
          <button
            class="current"
            onclick={() => {
              project(slide ?? works[0])
            }}>{@render label()}</button
          >
        {:else}
          <a
            class="current"
            href={profile ? '#publications' : $link(profilePath(active.slug, suffix))}
            >{@render label()}</a
          >
        {/if}
        <button
          aria-label={fr ? 'Créateur suivant' : $theoryLabel('Next creator')}
          disabled={artists.length < 2}
          onclick={() => step(1)}><Icon name="arrow" /></button
        >
      </div>
      <nav aria-label={fr ? 'Expositions de la salle' : $theoryLabel('Room exhibits')}>
        {#each room as person, i (person.slug)}
          <button
            aria-label={person.author}
            title={person.author}
            aria-pressed={slot === i}
            style:--ink={colors(person.slug)[1]}
            onclick={() => choose(person)}>{initial(person.author)}</button
          >
        {/each}
      </nav>
    </div>
  {/if}
</section>
