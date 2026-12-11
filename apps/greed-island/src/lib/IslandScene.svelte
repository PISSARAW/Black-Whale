<script lang="ts">
  import type { FieldProp } from './cards/effects/state'
  import { sceneArtifacts, type CardCue } from './cards/effects/stage'
  import { onMount, untrack, type Snippet } from 'svelte'
  import DuelHud from './DuelHud.svelte'
  import IslandMap from './IslandMap.svelte'
  import NenHud from './NenHud.svelte'
  import LocationMap from './LocationMap.svelte'
  import type { Footstep } from './footsteps'
  import { explorationKeys, explorationPad } from './explorationControls'
  import { challengeRange, duelCentre, waitingDuel } from './duel'
  import { bridgeIsClear, type IslandEffect } from './interactionEffect'
  import { places, type Expedition, type PlaceId } from './island'
  import { createIslandNen, gyoRange } from './islandNen'
  import { readNenTrace } from './nenHatsu'
  import { observeRadioRat, radioRatTrace } from './cards/effects/radioRat'
  import { prepareGenthru, registerGenthruView } from './genthruDuel'
  import { genthruArena } from './genthruField'
  import { makeNenSession } from './nenSession'
  import type { DuoView } from './cards/duo'
  import type { Control, Exploration } from './three/exploration'
  import { distance, walkable, type Point } from './terrain'
  import type { TourCharacter } from './tourCharacters'
  import { visitRoomAt } from './worldBuildings'
  import { trailViewAt } from './trailView'
  import { cityArrival } from './townRoads'
  import { guidedMapArrival, walkingPlace } from './islandWalk'
  import './island-scene.css'

  let {
    character,
    expedition,
    action,
    effect: interactionEffect,
    heading = $bindable(0),
    onFootstep,
    onNenSong,
    onMove,
    onInteract,
    onBlocked,
    onSector,
    destination,
    onDestinationRead,
    bookOpen = false,
    fieldControls,
    cardCue,
    nearArtifact,
    onArtifactUse, sharedPeer, peerCharacter,
  }: {
    character: TourCharacter
    expedition: Expedition
    action: string
    effect: IslandEffect | undefined
    heading?: number
    onFootstep: (contact: Footstep) => void
    onNenSong: () => void
    onMove: (point: Point) => void
    onInteract: () => void
    onBlocked: (message: string) => void
    onSector: (id: string) => void
    destination?: Point
    onDestinationRead: () => void
    bookOpen?: boolean
    fieldControls?: Snippet
    cardCue?: CardCue
    nearArtifact?: FieldProp
    onArtifactUse?: (artifact: FieldProp) => void
    sharedPeer?: DuoView['peer']
    peerCharacter?: TourCharacter
  } = $props()
  let canvas = $state<HTMLCanvasElement>()
  let pointer: { id: number; x: number; y: number; dragged: boolean } | undefined
  let trackingPoint: Point | undefined
  let controller: Exploration | undefined
  let guidedArrival = $state.raw<ReturnType<typeof guidedMapArrival>>()
  let mode = $state<'loading' | 'three' | 'map'>('loading')
  let artifacts = $derived(sceneArtifacts(expedition.book))
  let fallback = $state<IslandMap>()
  let surveying = $state(false)
  let eyeLevel = $derived(!surveying && Boolean(trailViewAt(expedition.position) || visitRoomAt(expedition.position)))
  let mouse = $state<'available' | 'locked' | 'tracking' | 'drag'>('available')
  let nen = $state.raw(createIslandNen())
  let nenMessage = $state('')
  let duelView = $state.raw(waitingDuel)
  let nearDuel = $derived(!peerCharacter && distance(expedition.position, duelCentre) <= challengeRange)
  let nearGenthru = $derived(Boolean(duelView.opponent === 'Genthru' && distance(expedition.position, genthruArena.centre) <= challengeRange))
  let gyoMessage = $derived(nen.technique.gyo ? radioRatTrace(expedition.book, expedition.position) ??
    readNenTrace(expedition.position, expedition, gyoRange) ?? 'Aucune trace dissimulée à proximité.' : '')
  $effect(() => observeRadioRat(expedition.book, expedition.position, nen.technique.gyo))
  const nenSession = makeNenSession({
    readCharacter: () => character.id,
    readExpedition: () => expedition,
    readHeading: () => heading,
    onState: (state) => (nen = state),
    onMessage: (message) => (nenMessage = message),
    onSong: () => onNenSong(),
    prepareDuelHatsu: (hatsu) => controller?.prepareDuelHatsu(hatsu),
  })

  export function healPlayer() {
    return controller?.healPlayer() ?? false
  }

  export function relocateWithCard(destination: Point) {
    if (controller) controller.relocate(destination)
    else onMove(destination)
  }

  $effect(() => {
    if (!bookOpen) return
    controller?.pause()
    releaseMouse()
  })

  $effect(() => {
    if (!destination || bookOpen || mode === 'loading' || (mode === 'map' && !fallback)) return
    const target = cityArrival(destination) ?? destination
    untrack(() => {
      if (mode === 'map') fallback?.walkTo(target)
      else walkTo(target)
      onDestinationRead()
    })
  })

  function unavailable() {
    releaseMouse()
    controller?.dispose()
    controller = undefined
    mode = 'map'
  }

  onMount(() => {
    let active = true
    const stopNen = nenSession.mount()
    document.addEventListener('pointerlockchange', syncMouse)
    document.addEventListener('pointerlockerror', useTracking)

    async function launch() {
      try {
        const { startExploration } = await import('./three/exploration')
        if (!active || !canvas) return
        const scene = await startExploration({
          canvas,
          character,
          peer: peerCharacter && { character: peerCharacter, read: () => sharedPeer },
          readExpedition: () => expedition,
          readEffect: () => interactionEffect,
          readCardCue: () => cardCue,
          readArtifacts: () => artifacts,
          readNen: () => nen,
          onDuel: (state) => { duelView = state; registerGenthruView(expedition.book, state) },
          onHatsuInterrupted: nenSession.interruptHatsu,
          onMove,
          onWalkEnd: () => (guidedArrival = undefined),
          onHeading: (next) => (heading = next),
          onFootstep,
          onUnavailable: unavailable,
        })
        if (!active) {
          scene.dispose()
          return
        }
        controller = scene
        mode = 'three'
      } catch {
        if (active) unavailable()
      }
    }
    void launch()
    return () => {
      active = false
      stopNen()
      document.removeEventListener('pointerlockchange', syncMouse)
      document.removeEventListener('pointerlockerror', useTracking)
      releaseMouse()
      controller?.dispose()
    }
  })

  function isMapInput(event: KeyboardEvent) {
    return event.target instanceof Element && Boolean(event.target.closest('[data-map-controls]'))
  }

  function hasModifier(event: KeyboardEvent) {
    return event.altKey || event.ctrlKey || event.metaKey || (event.shiftKey && !explorationKeys[event.key.toLowerCase()]) || isMapInput(event)
  }
  function actionKey(event: KeyboardEvent) {
    if (event.key === 'Escape') releaseMouse()
    if (event.key.toLowerCase() !== 'e' || event.repeat) return
    if (action) onInteract()
    else if (nearArtifact && onArtifactUse) onArtifactUse(nearArtifact)
    else if (nearDuel && duelView.phase !== 'active') controller?.startDuel()
  }
  export function fieldNen() { return nen.technique }
  export function startGenthru() {
    const problem = prepareGenthru(expedition.book)
    if (problem) return problem
    return controller?.startGenthru() ? '' : 'Approche-toi de la fosse dans la vue 3D.'
  }
  function duelKey(event: KeyboardEvent, scene: Exploration) {
    if (duelView.phase !== 'active') return false
    const key = event.key.toLowerCase()
    if (key !== 'j' && key !== 'k' && key !== ' ') return false
    if (key === ' ' && event.target instanceof HTMLButtonElement) return false
    event.preventDefault()
    if (!event.repeat) {
      if (key === ' ') scene.guard(true)
      else scene.strike(key === 'j' ? 'light' : 'heavy')
    }
    return true
  }

  function keydown(event: KeyboardEvent) {
    if (bookOpen || hasModifier(event)) return
    if (mode !== 'loading' && nenSession.keydown(event)) return
    if (!controller) return
    if (duelKey(event, controller)) return
    explorationKey(event, controller)
  }
  function explorationKey(event: KeyboardEvent, scene: Exploration) {
    const key = event.key.toLowerCase()
    const control = explorationKeys[key]
    if (!control) {
      actionKey(event)
      return
    }
    event.preventDefault()
    if (!event.repeat) scene.press(event.code || key, control)
  }
  function keyup(event: KeyboardEvent) {
    nenSession.keyup(event)
    if (event.key === ' ') controller?.guard(false)
    controller?.release(event.code || event.key.toLowerCase())
  }

  function releaseMouse() {
    if (canvas && document.pointerLockElement === canvas) document.exitPointerLock()
    if (mouse === 'tracking') {
      mouse = 'drag'
      resetTracking()
      controller?.clearControls()
    }
  }

  function captureMouse() {
    if (!controller || !canvas) return
    if (mouse === 'drag') {
      mouse = 'tracking'
      return
    }
    if (mouse !== 'available') return
    try {
      void Promise.resolve(canvas.requestPointerLock()).catch(useTracking)
    } catch {
      useTracking()
    }
  }

  function syncMouse() {
    if (canvas && document.pointerLockElement === canvas) {
      pointer = undefined
      mouse = 'locked'
    } else if (mouse === 'locked') {
      mouse = 'available'
      controller?.clearControls()
    }
  }

  function useTracking() {
    if (mouse === 'available') mouse = 'tracking'
  }

  function lookWithMouse(event: MouseEvent) {
    if (mouse === 'locked') {
      controller?.lookBy(-event.movementX * 0.0038, event.movementY * 0.0038)
    }
  }

  function turnStart(event: PointerEvent & { currentTarget: HTMLCanvasElement }) {
    if (event.button !== 0 || pointer) return
    if (mouse === 'locked') {
      const rect = event.currentTarget.getBoundingClientRect()
      const artifact = controller?.pickArtifact(rect.left + rect.width / 2, rect.top + rect.height / 2)
      if (artifact) onArtifactUse?.(artifact)
      return
    }
    if (mouse === 'tracking' && event.pointerType === 'mouse') return
    event.currentTarget.setPointerCapture(event.pointerId)
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, dragged: false }
  }

  function turnMove(event: PointerEvent) {
    if (mouse === 'tracking' && event.pointerType === 'mouse') {
      trackMouse(event)
      return
    }
    if (pointer?.id !== event.pointerId) return
    const dx = event.clientX - pointer.x
    const dy = event.clientY - pointer.y
    if (!pointer.dragged && Math.hypot(dx, dy) < 4) return
    pointer.dragged = true
    controller?.lookBy(-dx * 0.008, dy * 0.008)
    pointer.x = event.clientX
    pointer.y = event.clientY
  }

  function trackMouse(event: PointerEvent) {
    const point = { x: event.clientX, y: event.clientY }
    if (trackingPoint) {
      controller?.lookBy((trackingPoint.x - point.x) * 0.008, (point.y - trackingPoint.y) * 0.008)
    }
    trackingPoint = point
  }

  function resetTracking() {
    trackingPoint = undefined
  }

  function turnCancel(event: PointerEvent) {
    if (pointer?.id === event.pointerId) pointer = undefined
  }

  function turnEnd(event: PointerEvent) {
    if (pointer?.id !== event.pointerId) return
    const clicked = !pointer.dragged
    pointer = undefined
    if (!clicked) return
    const artifact = controller?.pickArtifact(event.clientX, event.clientY)
    if (artifact) onArtifactUse?.(artifact)
    else if (event.pointerType === 'mouse') captureMouse()
  }

  function pressPad(event: PointerEvent & { currentTarget: HTMLButtonElement }, control: Control) {
    event.currentTarget.setPointerCapture(event.pointerId)
    controller?.press(`pointer:${event.pointerId}`, control)
  }

  function releasePad(event: PointerEvent) {
    controller?.release(`pointer:${event.pointerId}`)
  }
  function goTo(id: PlaceId) {
    walkFromMap(walkingPlace(expedition.position, places[id]))
  }

  function walkTo(point: Point) {
    const accepted = controller?.goTo(point)
    guidedArrival = accepted ? guidedMapArrival(expedition.position, point) : undefined
    if (accepted === false) onBlocked('Aucun trajet à pied jusqu’à ce repère.')
    return accepted
  }
  function walkFromMap(point: Point) {
    if (walkTo(point)) canvas?.focus({ preventScroll: true })
  }
  function toggleSurvey() {
    releaseMouse()
    surveying = !surveying
    controller?.setSurvey(surveying)
  }

  function travelTo(id: PlaceId) {
    const { x, y } = places[id]
    if (
      !walkable(
        { x, y },
        bridgeIsClear(expedition.bridgeOpen, interactionEffect, performance.now()),
      )
    ) {
      onBlocked('La destination est inaccessible.')
      return
    }
    if (duelView.phase === 'active') controller?.leaveDuel()
    controller?.relocate({ x, y })
  }

  function moveOnMap(position: Point) {
    heading = Math.atan2(
      position.x - expedition.position.x,
      (position.y - expedition.position.y) / (3 / 2),
    )
    onMove(position)
  }
</script>

<svelte:window onkeydown={keydown} onkeyup={keyup} />
<svelte:document onmousemove={lookWithMouse} />

{#snippet interactionButton()}
  <button type="button" class="action" onclick={onInteract}>
    {action} <kbd aria-hidden="true">E</kbd>
  </button>
{/snippet}

{#if mode === 'map'}
  <div class="map-stage">
  <p class="map-mode" role="status">Choisis une destination sur le plan jouable.</p>
  <IslandMap
    bind:this={fallback}
    position={expedition.position}
    bridgeOpen={expedition.bridgeOpen}
    effect={interactionEffect}
    onMove={moveOnMap}
    {onInteract}
    {onBlocked}
    onSector={peerCharacter ? undefined : onSector}
    walkingOnly={Boolean(peerCharacter)}
    paused={Boolean(peerCharacter) && bookOpen}
  />
  {#if action}<div class="map-interaction">{@render interactionButton()}</div>{/if}
  {@render fieldControls?.()}
  </div>
{:else}
  <div
    class="exploration-view"
    class:mouse-locked={mouse === 'locked'}
    class:mouse-tracking={mouse === 'tracking'}
    aria-busy={mode === 'loading'}
  >
    <canvas
      bind:this={canvas}
      tabindex="0" aria-keyshortcuts="Shift+W Shift+Z Shift+ArrowUp"
      aria-label={`Greed Island en 3D, ${eyeLevel ? 'vue à hauteur d’œil' : 'exploration'}, ${character.name}`}
      onpointerdown={turnStart}
      onpointermove={turnMove}
      onpointerleave={resetTracking}
      onpointerup={turnEnd}
      onpointercancel={turnCancel}
      onlostpointercapture={turnCancel}
    ></canvas>

    {@render fieldControls?.()}
    {#if mode === 'loading'}
      <p class="scene-loading" role="status">Chargement de l’île…</p>
    {:else}
      {#if mouse === 'available' || mouse === 'drag'}
        <button type="button" class="mouse-control" onclick={captureMouse}>Activer la souris</button
        >
      {:else}
        <p class="mouse-control" role="status">
          {mouse === 'locked'
            ? 'Échap pour libérer la souris'
            : 'Souris dans la vue · Échap pour quitter'}
        </p>
      {/if}
      <button class="survey-control" type="button" aria-pressed={surveying} onclick={toggleSurvey}>
        Vue aérienne
      </button>
      <LocationMap docked position={expedition.position} bridgeOpen={expedition.bridgeOpen} {guidedArrival}
        onWalk={goTo} onTravel={peerCharacter ? undefined : travelTo} onLocalWalk={walkFromMap}
        onSector={peerCharacter ? undefined : onSector} />

      <div class="direction-pad" role="group" aria-label="Déplacement tactile">
        {#each explorationPad as button (button.control)}
          <button
            type="button"
            class={button.control}
            aria-label={button.label}
            onpointerdown={(event) => pressPad(event, button.control)}
            onpointerup={releasePad}
            onpointercancel={releasePad}
            onlostpointercapture={releasePad}>{button.symbol}</button
          >
        {/each}
      </div>
      {#if action}<div class="scene-interaction">{@render interactionButton()}</div>{/if}
    {/if}
  </div>
{/if}

{#if mode !== 'loading'}
  {#if mode === 'three'}<DuelHud
    view={nearDuel && duelView.opponent === 'Genthru' ? waitingDuel : duelView}
    character={character.name}
    near={(nearDuel || nearGenthru) && !bookOpen}
    onStart={() => nearDuel ? controller?.startDuel() : onBlocked(startGenthru())}
    onLeave={() => controller?.leaveDuel()}
    onStrike={(kind) => controller?.strike(kind)}
    onGuard={(active) => controller?.guard(active)}
    onHatsu={nenSession.useHatsu}
    readsGuard={duelView.hiddenAura && nen.technique.gyo}
  />{/if}
  <NenHud
    state={nen}
    character={character.id}
    message={nenMessage || gyoMessage}
    onToggle={nenSession.toggle}
    onHatsu={nenSession.useHatsu}
  />
{/if}

<style>
  .map-stage { position: relative; }
</style>
