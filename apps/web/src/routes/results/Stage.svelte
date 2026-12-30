<script lang="ts">
  import { onMount } from 'svelte'
  import { locale, link } from '$lib/i18n'
  import Icon from '../community/Icon.svelte'
  import type { start, View } from './room/engine'
  import type { Deck, Reply, Evidence, Gesture } from './dialogue'
  let {
    decks,
    full,
    toggle,
    talk,
    drink,
  }: { decks: Deck[]; full: boolean; toggle: () => void; talk: () => void; drink?: Reply } =
    $props()
  const fr = $derived($locale === 'fr')
  let canvas = $state<HTMLCanvasElement>()
  let scene = $state.raw<ReturnType<typeof start>>()
  let status = $state<'loading' | 'ready' | 'fallback'>('loading')
  let mode = $state<View>('bar')
  let record = $state<Evidence>()
  let deck = $state('')
  export function view() {
    return mode
  }
  export function ready() {
    return status === 'ready'
  }
  export function listen(active: boolean) {
    scene?.listen(active)
  }
  export function say(seconds: number, gesture?: Gesture) {
    scene?.speak(seconds, gesture)
  }
  export function voiceDuration(seconds: number) {
    scene?.voiceDuration(seconds)
  }
  export function project(c: Evidence) {
    record = c
    deck = c.pin?.deck ?? ''
    change('table')
  }
  export function change(id: View) {
    if (id === 'bar') {
      record = undefined
      deck = ''
    }
    mode = id
    scene?.mode(id)
    if (id === 'walk') canvas?.focus({ preventScroll: true })
  }
  function greet() {
    change('bar')
    talk()
  }
  function fallback() {
    scene?.dispose()
    scene = undefined
    status = 'fallback'
  }
  onMount(() => {
    let stopped = false
    async function init() {
      try {
        const { start } = await import('./room/engine')
        if (stopped || !canvas) return
        const plan = decks
        canvas.addEventListener('webglcontextlost', fallback, { once: true })
        scene = start(canvas, plan, { mode: change, select: (id) => (deck = id), talk: greet })
        status = 'ready'
      } catch (err) {
        if (!stopped) {
          console.warn('Lounge WebGL', err)
          fallback()
        }
      }
    }
    void init()
    return () => {
      stopped = true
      scene?.dispose()
    }
  })
  $effect(() => scene?.serve(drink?.drink))
  $effect(() => scene?.select(deck, record?.pin))
</script>

<section
  class="lounge"
  data-state={status}
  data-view={mode}
  data-drink={drink?.drink ?? ''}
  aria-label={fr ? 'Le Sillage · Salon 3D' : 'The Wake · 3D lounge'}
>
  {#if status !== 'fallback'}
    <canvas
      bind:this={canvas}
      tabindex="0"
      aria-label={fr
        ? 'Bar 3D. Glisse pour tourner, flèches ou ZQSD pour marcher.'
        : '3D bar. Drag to rotate, use arrows or WASD to walk.'}
    ></canvas>
  {/if}
  {#if status !== 'ready'}
    <div class="standby" role="status">
      <Icon name="compass" size={40} />{status === 'loading'
        ? fr
          ? 'Ouverture du salon…'
          : 'Opening the lounge…'
        : fr
          ? 'La vue 3D est indisponible. Élias reste à ton écoute.'
          : '3D is unavailable. Elias is still here to chat.'}
    </div>
  {/if}
  <header>
    <div class="sign">
      <svg
        width="37"
        height="32"
        viewBox="0 0 42 36"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
      >
        <path d="M4 5h34L21 23 4 5Zm17 18v8m-8 1h16M9 10q5-4 12 0t12 0M26 12l7-10" /><circle
          cx="23"
          cy="15"
          r="2.6"
          fill="currentColor"
        />
      </svg>
      <h1>{fr ? 'Le Sillage' : 'The Wake'}</h1>
    </div>
    <nav aria-label={fr ? 'Caméra' : 'Camera'}>
      {#if scene}
        {#if mode !== 'bar'}<button onclick={() => change('bar')}
            ><Icon name="forum" />{fr ? 'Comptoir' : 'Bar'}</button
          >{/if}
        {#if mode !== 'walk'}<button
            aria-label={fr ? 'Visite libre' : 'Walk'}
            title={fr ? 'Visite libre' : 'Walk'}
            onclick={() => change('walk')}
            ><Icon name="compass" /><span>{fr ? 'Se lever' : 'Stand up'}</span></button
          >{/if}
        {#if mode !== 'table' && decks.length}<button
            title={fr ? 'Table 3D' : '3D table'}
            aria-label={fr ? 'Table 3D' : '3D table'}
            onclick={() => change('table')}
            ><Icon name="map" /><span>{fr ? 'Table 3D' : '3D table'}</span></button
          >{/if}
        {#if mode !== 'bar'}<button
            title={fr ? 'Recentrer' : 'Recenter'}
            aria-label={fr ? 'Recentrer' : 'Recenter'}
            onclick={() => change(mode)}><Icon name="reset" /></button
          >{/if}
      {/if}
      <button
        title={full ? (fr ? 'Réduire' : 'Restore') : fr ? 'Plein écran' : 'Full screen'}
        aria-label={full ? (fr ? 'Réduire' : 'Restore') : fr ? 'Plein écran' : 'Full screen'}
        onclick={toggle}><Icon name={full ? 'shrink' : 'expand'} /></button
      >
    </nav>
  </header>
  {#if scene}
    {#if mode === 'table'}
      <div class="chart">
        <div class="tiers" aria-label={fr ? 'Ponts' : 'Decks'}>
          {#each decks as d, i (d.id)}
            <button
              aria-pressed={deck === d.id}
              aria-label={(fr ? 'Pont ' : 'Deck ') + (i + 1)}
              onclick={() => (deck = deck === d.id ? '' : d.id)}>{i + 1}</button
            >
          {/each}
        </div>
        <a href={$link('/ship')}
          >{fr ? 'Explorer le navire' : 'Explore the ship'} <Icon name="external" size={14} /></a
        >
      </div>
    {/if}
    <footer>
      {#if mode === 'table' && record}
        <a class="legend" href={$link(record.href)}>Ch. {record.chapter} · {record.text}</a>
      {:else if mode === 'walk'}
        <span class="hint"
          >{fr
            ? 'Clique au sol ou utilise ZQSD · Clique sur Élias pour revenir'
            : 'Click the floor or use WASD · Click Elias to return'}</span
        >
      {:else if mode === 'table'}
        <span class="hint"
          >{fr
            ? 'Sélectionne un pont · Glisse pour tourner'
            : 'Select a deck · Drag to rotate'}</span
        >
      {/if}
    </footer>
  {/if}
</section>
