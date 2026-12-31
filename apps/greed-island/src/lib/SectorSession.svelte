<script lang="ts">
  import { base } from '$app/paths'
  import { onMount, type Snippet } from 'svelte'
  import SectorPicker from './SectorPicker.svelte'
  import { boards, entryNode, relatedEntries, roomNode, type SectorEntry } from './sectorAtlas'
  import { sceneArtifacts, type CardCue, type Placement } from './cards/effects/stage'
  import type { Book } from './cards/book'
  import type { FieldProp } from './cards/effects/state'
  import type { TourCharacter } from './tourCharacters'
  import { visitDestination } from '@black-whale/island-kit/worldPassages'
  import type { Control, walkSector } from './three/sectors/walkSector'

  let {
    entry,
    character,
    onChoose,
    onLeave,
    bookOpen = false,
    book,
    cardCue,
    fieldControls,
    onArtifact,
    onArtifactUse,
  }: {
    entry: SectorEntry
    character: TourCharacter
    onChoose: (id: string) => void
    onLeave: () => void
    bookOpen?: boolean
    book?: Book
    cardCue?: CardCue
    fieldControls?: Snippet
    onArtifact?: (artifact: FieldProp | undefined) => void
    onArtifactUse?: (artifact: FieldProp) => void
  } = $props()

  const keys: Record<string, Control> = {
    arrowup: 'forward',
    z: 'forward',
    w: 'forward',
    arrowdown: 'back',
    s: 'back',
    a: 'left',
    q: 'left',
    d: 'right',
    arrowleft: 'turn-left',
    arrowright: 'turn-right',
  }
  const pad: { direction: Control; label: string; glyph: string }[] = [
    { direction: 'forward', label: 'Avancer', glyph: '↑' },
    { direction: 'left', label: 'Marcher à gauche', glyph: '←' },
    { direction: 'back', label: 'Reculer', glyph: '↓' },
    { direction: 'right', label: 'Marcher à droite', glyph: '→' },
  ]

  let canvas: HTMLCanvasElement
  let view: Awaited<ReturnType<typeof walkSector>> | undefined
  let status = $state<'loading' | 'ready' | 'error'>('loading')
  let near = $state<string>()
  let nearest: FieldProp | undefined
  let pointer: { id: number; x: number; y: number; dragged: boolean } | undefined
  let artifacts = $derived(book ? sceneArtifacts(book, entry.id) : [])
  let board = $derived(boards[entry.board])
  let interior = $derived(roomNode(entryNode(entry)))
  let related = $derived(relatedEntries(entry).filter((other) => other.id !== entry.id))

  onMount(() => {
    let active = true
    import('./three/sectors/walkSector')
      .then(async ({ walkSector }) => {
        if (!active) return
        const next = await walkSector({
          canvas,
          character,
          entry,
          eyeLevel: interior,
          onWalkOut: onLeave,
          readBook: () => book,
          readCardCue: () => cardCue,
          readArtifacts: () => artifacts,
          onArtifact: (artifact) => {
            nearest = artifact
            onArtifact?.(artifact)
          },
          onNear: (label) => (near = label),
        })
        if (!active) {
          next.dispose()
          return
        }
        view = next
        status = 'ready'
        canvas.focus({ preventScroll: true })
      })
      .catch((error: unknown) => {
        if (!active) return
        console.warn('Le secteur ne peut pas être affiché en 3D.', error)
        status = 'error'
      })
    return () => {
      active = false
      view?.dispose()
    }
  })

  $effect(() => {
    if (bookOpen) view?.pause()
  })

  export function cardPlacement(reach?: number): Placement {
    return { ...(view?.cardPoint(reach) ?? { point: { x: 0, y: -2 } }), sector: entry.id }
  }

  function keydown(event: KeyboardEvent) {
    if (bookOpen) return
    const target = event.target
    if (target instanceof Element && target.closest('button, a, input, select, dialog')) return
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (useNearby(event)) return
    const key = keys[event.key.toLowerCase()]
    if (!key) return
    event.preventDefault()
    view?.press(event.code, key)
  }

  function useNearby(event: KeyboardEvent) {
    if (event.key.toLowerCase() !== 'e' || event.repeat || !nearest) return false
    event.preventDefault()
    onArtifactUse?.(nearest)
    return true
  }

  function beginDrag(event: PointerEvent) {
    if (event.button !== 0 || !view) return
    canvas.focus()
    canvas.setPointerCapture(event.pointerId)
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, dragged: false }
  }

  function drag(event: PointerEvent) {
    if (pointer?.id !== event.pointerId) return
    const dx = event.clientX - pointer.x
    const dy = event.clientY - pointer.y
    if (!pointer.dragged && Math.hypot(dx, dy) < 4) return
    view?.turn(dx * -0.0065, dy * 0.0065)
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, dragged: true }
  }

  function endDrag(event: PointerEvent) {
    if (pointer?.id !== event.pointerId) return
    if (!pointer.dragged) {
      const artifact = view?.pickArtifact(event.clientX, event.clientY)
      if (artifact) onArtifactUse?.(artifact)
    }
    pointer = undefined
  }

  function press(event: PointerEvent & { currentTarget: HTMLButtonElement }, direction: Control) {
    event.currentTarget.setPointerCapture(event.pointerId)
    view?.press(String(event.pointerId), direction)
  }

  function release(event: PointerEvent) {
    view?.release(String(event.pointerId))
  }
</script>

<svelte:window
  onkeydown={keydown}
  onkeyup={(event) => view?.release(event.code)}
  onblur={() => view?.pause()}
/>

<section class="sector-session" aria-labelledby="sector-title">
  <header>
    <div>
      <h2 id="sector-title">{entry.name}</h2>
      <p>
        {interior ? 'Intérieur reconstitué' : board.title}
        · {visitDestination(entry.id) ? 'Relié à l’île' : 'Position sur l’île indéterminée'}
      </p>
    </div>
    <button onclick={onLeave}>Retour à l’île</button>
  </header>

  <div class="sector-view" aria-busy={status === 'loading'}>
    <canvas
      bind:this={canvas}
      aria-label={`Exploration 3D de ${entry.name}${interior ? ' à hauteur d’œil' : ''}`}
      tabindex="0"
      onpointerdown={beginDrag}
      onpointermove={drag}
      onpointerup={endDrag}
      onlostpointercapture={() => (pointer = undefined)}
    ></canvas>
    {@render fieldControls?.()}
    {#if status === 'loading'}
      <p class="overlay" role="status">Chargement du secteur…</p>
    {:else if status === 'error'}
      <p class="overlay" role="status">La vue 3D est indisponible sur cet appareil.</p>
    {:else}
      <p class="overlay" aria-live="polite">
        {near ?? ''}
      </p>
      <div class="sector-pad" aria-label="Déplacement tactile">
        {#each pad as key (key.direction)}
          <button
            type="button"
            aria-label={key.label}
            onpointerdown={(event) => press(event, key.direction)}
            onpointerup={release}
            onlostpointercapture={release}
            onpointercancel={release}>{key.glyph}</button
          >
        {/each}
      </div>
    {/if}
  </div>

  <details class="sector-reference">
    <summary class="world-button">Repères du secteur</summary>
    <div class="sector-info">
      <div>
        <p>{entry.note}</p>
        <p>{board.note}</p>
        <a
          href={`${base}/cartographie/secteurs.html?lieu=${entry.id}`}
          target="_blank"
          rel="noreferrer">Ouvrir le plan et ses sources</a
        >
        {#if related.length}
          <details>
            <summary>Autres repères de ce plan</summary>
            <ul>
              {#each related as item (item.id)}
                <li><button onclick={() => onChoose(item.id)}>{item.name}</button></li>
              {/each}
            </ul>
          </details>
        {/if}
      </div>
      <SectorPicker current={entry.id} {onChoose} />
    </div>
  </details>
</section>

<style>
  header,
  .sector-info {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 1rem;
    padding: 1rem;
  }
  header {
    align-items: center;
  }
  h2 {
    font: 1.55rem var(--display);
    margin: 0;
  }
  p {
    margin: 0.2rem 0 0.45rem;
    color: #dddcc9;
  }
  button {
    background: #243932;
    color: #f7e9c9;
    border: 1px solid #6f7865;
    border-radius: 0.4rem;
    cursor: pointer;
    padding: 0.45rem 0.6rem;
  }
  a {
    color: #f6d695;
  }
  .sector-session {
    background: #172625;
    border: 1px solid #536050;
    border-radius: 0.65rem;
    overflow: hidden;
  }
  .sector-view {
    position: relative;
    height: clamp(22rem, 63dvh, 43rem);
    background: #3e5954;
  }
  canvas {
    display: block;
    width: 100%;
    height: 100%;
    touch-action: none;
  }
  .overlay {
    position: absolute;
    inset: 0.6rem auto auto 0.6rem;
    max-width: calc(100% - 1.2rem);
    background: #182724e8;
    border-radius: 0.25rem;
    padding: 0.4rem 0.6rem;
    pointer-events: none;
  }
  .overlay:empty {
    display: none;
  }
  .sector-info > div {
    flex: 1 1 24rem;
  }
  .sector-info :global(.sector-picker) {
    flex: 1 1 14rem;
    max-width: 24rem;
  }
  details {
    margin-top: 0.55rem;
  }
  summary {
    cursor: pointer;
  }
  ul {
    padding-inline-start: 1.2rem;
  }
  li {
    margin-block: 0.35rem;
  }
  .sector-pad {
    position: absolute;
    inset: auto 0.65rem 0.65rem auto;
    display: grid;
    grid-template-columns: repeat(3, 2.7rem);
    gap: 0.3rem;
  }
  .sector-pad button {
    height: 2.7rem;
    font-size: 1.1rem;
    touch-action: none;
  }
  .sector-pad button:first-child {
    grid-column: 2;
  }
  .sector-pad button:nth-child(2) {
    grid-column: 1;
    grid-row: 2;
  }
  @media (pointer: fine) {
    .sector-pad {
      opacity: 0.8;
    }
  }
</style>
