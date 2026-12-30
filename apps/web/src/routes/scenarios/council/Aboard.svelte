<script lang="ts">
  import { onMount, untrack } from 'svelte'
  import { SvelteURLSearchParams } from 'svelte/reactivity'
  import { link } from '$lib/i18n'
  import { deckName, status, type Atlas, type Stop } from '$lib/war/movements/model'
  import { playClock, walkBetween } from '$lib/war/movements/travel'
  import SceneView from '$lib/war/movements/SceneView.svelte'
  import type { Stage, Projection, View } from '$lib/war/movements/scene/scene'
  import type { Person } from '../people'
  import Face from '../Face.svelte'
  import Icon from '../../theories/workspace/Icon.svelte'

  let {
    people,
    chapter,
    fr,
    subject,
    close,
  }: { people: Person[]; chapter: number; fr: boolean; subject: Person; close: () => void } =
    $props()
  let modal: HTMLDialogElement
  let atlas = $state.raw<Atlas>()
  let selected = $state.raw<Stop>()
  let problem = $state(false)
  const list = $derived(people.filter((p) => atlas?.hits.some((t) => t.id === p.id)))
  const current = $derived(selected ?? atlas?.hits.filter((t) => t.id === subject.id).at(-1))
  const trail = $derived(atlas?.hits.filter((s) => s.id === current?.id) ?? [])
  const index = $derived(current ? trail.indexOf(current) : -1)
  const next = $derived(trail[index + 1])
  const leg = $derived(walkBetween(current, next))
  const before = $derived(walkBetween(trail[index - 1], current))
  let view = $state.raw<View>({ mode: 'stop', detail: true, yaw: 0, pitch: 0.42, zoom: 1 })
  let projection = $state.raw<Projection>()
  let w = $state(0),
    h = $state(0),
    progress = $state(0),
    playing = $state(false)
  const tint = '#ebc779'
  const stage = $derived.by((): Stage | undefined => {
    if (!current?.pin || !atlas) return
    const here = current.pin.deck
    const route = trail.filter((s) => s.pin?.deck === here)
    return {
      current,
      plan: atlas.plans[here],
      leg,
      color: tint,
      pins: [],
      points: route.flatMap((s) => [s.pin!, ...s.via]),
      tracks: route.filter((t) => t.via.length).map((t) => ({ via: t.via, tint })),
    }
  })
  onMount(() => {
    modal.showModal()
    const request = new AbortController()
    const params = new SvelteURLSearchParams({ chapter: String(chapter) })
    for (const p of people) params.append('id', p.id)
    void fetch($link('/scenarios/aboard') + '?' + params, {
      signal: request.signal,
      cache: 'no-store',
    })
      .then(async (response) => {
        if (!response.ok) throw Error('Ship')
        const data: Atlas = await response.json()
        if (!request.signal.aborted) atlas = data
      })
      .catch(() => {
        if (!request.signal.aborted) problem = true
      })
    return () => {
      request.abort()
      modal.close()
    }
  })
  function jump(stop?: Stop) {
    playing = false
    progress = 0
    selected = stop
    view = { mode: 'stop', detail: true, yaw: 0, pitch: 0.42, zoom: 1 }
  }
  function play() {
    if (playing) {
      playing = false
      return
    }
    if (!leg.length) jump(trail[index - 1])
    playing = true
  }
  $effect(() => {
    if (!playing) return
    const end = next
    return playClock(
      { duration: leg.duration, speed: 1.75, progress: untrack(() => progress) },
      (v) => {
        progress = v
        if (v === 1) jump(end)
      },
    )
  })
</script>

<dialog
  bind:this={modal}
  aria-label={fr ? 'À bord du Black Whale' : 'Aboard the Black Whale'}
  oncancel={close}
>
  <header>
    <button onclick={close}><Icon name="back" />{fr ? 'Table 3D' : '3D table'}</button>
    <span>{fr ? 'À bord du Black Whale' : 'Aboard the Black Whale'}</span>
    <button onclick={close} aria-label={fr ? 'Fermer' : 'Close'}><Icon name="close" /></button>
  </header>
  <div class="cb-deck" bind:clientWidth={w} bind:clientHeight={h}>
    {#if problem}
      <p role="alert">{fr ? 'La vue du navire est indisponible.' : 'Ship view is unavailable.'}</p>
    {:else if stage}
      <SceneView
        {fr}
        {stage}
        viewport={{ w, h, inset: 0, top: 25, bottom: 25 }}
        bind:view
        bind:projection
        {progress}
        {playing}
        failed={() => (problem = true)}
      />
      {#if !projection}<p role="status">{fr ? 'Ouverture du lieu…' : 'Opening location…'}</p>{/if}
    {:else if atlas}
      <p role="status">
        {fr
          ? 'Aucun lieu documenté pour ce personnage à ce chapitre.'
          : 'No known location for this character at this chapter.'}
      </p>
    {:else}
      <p role="status">{fr ? 'Ouverture du lieu…' : 'Opening location…'}</p>
    {/if}
  </div>
  {#if current?.pin}
    <div class="cb-stop">
      <div>
        <small
          >{deckName(current.pin.deck, fr)} · Ch. {Math.floor(current.chapter)}
          {status(current, fr)}</small
        >
        <strong>{current.title}</strong>
      </div>
      {#if leg.length || before.length}<button
          onclick={play}
          aria-label={playing ? 'Pause' : fr ? 'Lire le trajet' : 'Play route'}
          ><Icon name={playing ? 'pause' : 'play'} filled size={16} /></button
        >{/if}
      <button
        disabled={index <= 0}
        aria-label={fr ? 'Lieu précédent' : 'Previous location'}
        onclick={() => jump(trail[index - 1])}>←</button
      >
      {index + 1} / {trail.length}
      <button
        disabled={!next}
        aria-label={fr ? 'Lieu suivant' : 'Next location'}
        onclick={() => jump(next)}>→</button
      >
    </div>
  {/if}
  <footer>
    {#each list as p (p.id)}
      <button
        aria-pressed={p.id === current?.id}
        onclick={() => jump(atlas?.hits.filter((h) => h.id === p.id).at(-1))}
      >
        <Face id={p.id} size={29} />{p.minor
          ? p.name
          : atlas?.hits.find((h) => h.id === p.id)?.name}
      </button>
    {/each}
  </footer>
</dialog>

<style>
  dialog {
    width: 100%;
    height: 100dvh;
    max-height: none;
    max-width: none;
    padding: 0;
    margin: 0;
    border: 0;
    background: #0a171e;
    color: #f5f0e2;
  }
  dialog[open] {
    display: flex;
    flex-direction: column;
  }
  .cb-deck {
    position: relative;
    display: grid;
    place-items: center;
    min-height: 0;
    flex: 1;
    background: #0b141a;
    overflow: hidden;
  }
  .cb-deck p {
    max-width: 340px;
    text-align: center;
    padding: 1rem;
  }
  header,
  footer,
  .cb-stop {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 18px;
    font-size: 13px;
    border-bottom: 1px solid #ffffff24;
  }
  header {
    justify-content: space-between;
  }
  header span,
  .cb-stop small {
    color: #ebc779;
  }
  .cb-stop {
    border-top: 1px solid #d5b474;
    gap: 7px;
  }
  .cb-stop div {
    display: grid;
    gap: 3px;
    margin-right: auto;
  }
  .cb-stop small {
    font: 500 11px var(--font-mono);
  }
  footer {
    overflow-x: auto;
    flex: none;
  }
  :global(#hs-influence) dialog button {
    min-width: 36px;
    min-height: 36px;
    padding: 4px 8px;
    white-space: nowrap;
    border-radius: 4px;
  }
  :global(#hs-influence) dialog button[aria-pressed='true'] {
    color: #efd599;
    background: #2c3840;
  }
  :global(#hs-influence) .cb-stop button {
    font-size: 18px;
    border: 1px solid #b5c5ce47;
  }
  @media (max-width: 650px) {
    header,
    footer,
    .cb-stop {
      font-size: 12px;
      padding-inline: 8px;
      gap: 4px;
    }
    header span {
      font-size: 11px;
    }
  }
</style>
