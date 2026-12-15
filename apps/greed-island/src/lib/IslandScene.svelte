<script lang="ts">
  import { type IslandSceneProps } from './islandSceneProps'
  import { islandPointer, hasModifier } from './islandPointer'
  import type { FieldProp } from './cards/effects/state'
  import { nearestArtifact, sceneArtifacts } from './cards/effects/stage'
  import { onMount, untrack } from 'svelte'
  import RazorGymMatch from './cards/RazorGymMatch.svelte'
  import { makeRazorSession, type RazorSession, type RazorStart } from './cards/razorWorldSession'
  import { wardrobeEdition } from './expeditionWardrobe'
  import DuelHud from './DuelHud.svelte'
  import { launchHanzoClash } from './hanzoClash'
  import IslandMap from './IslandMap.svelte'
  import NenHud from './NenHud.svelte'
  import IslandMovement from './IslandMovement.svelte'

  import { explorationKeys } from './explorationControls'
  import { challengeRange, duelCentre, waitingDuel } from './duel'
  import { bridgeIsClear } from './interactionEffect'
  import { places, type PlaceId } from './island'
  import { createIslandNen, gyoRange } from './islandNen'
  import { readNenTrace } from './nenHatsu'
  import { observeRadioRat, radioRatTrace } from './cards/effects/radioRat'
  import { prepareGenthru, registerGenthruView } from './genthruDuel'
  import { genthruArena } from './genthruField'
  import { makeNenSession } from './nenSession'

  import type { Control, Exploration } from './three/exploration'
  import { distance, walkable, type Point } from './terrain'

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
    nearArtifact = $bindable<FieldProp | undefined>(undefined),
    onArtifactUse,
    duelMessage = '',
    sharedPeer,
    peerCharacter,
  }: IslandSceneProps = $props()
  let canvas = $state<HTMLCanvasElement>()

  let controller: Exploration | undefined
  let razor = $state.raw<RazorSession>()
  let guidedArrival = $state.raw<ReturnType<typeof guidedMapArrival>>()
  let mode = $state<'loading' | 'three' | 'map'>('loading')
  let artifacts = $derived(sceneArtifacts(expedition.book))
  $effect(() => {
    if (mode === 'map') nearArtifact = nearestArtifact(artifacts, expedition.position, distance)
  })
  let fallback = $state<IslandMap>()
  let surveying = $state(false)
  let eyeLevel = $derived(
    !surveying && Boolean(trailViewAt(expedition.position) || visitRoomAt(expedition.position)),
  )
  let mouse = $state<'available' | 'locked' | 'tracking' | 'drag'>('available')
  let nen = $state.raw(createIslandNen())
  let nenMessage = $state('')
  let duelView = $state.raw(waitingDuel)
  let nearDuel = $derived(
    !peerCharacter && distance(expedition.position, duelCentre) <= challengeRange,
  )
  let nearGenthru = $derived(
    Boolean(
      duelView.opponent === 'Genthru' &&
      distance(expedition.position, genthruArena.centre) <= challengeRange,
    ),
  )
  let gyoMessage = $derived(
    nen.technique.gyo
      ? (radioRatTrace(expedition.book, expedition.position) ??
          readNenTrace(expedition.position, expedition, gyoRange) ??
          'Aucune trace dissimulée à proximité.')
      : '',
  )
  $effect(() => observeRadioRat(expedition.book, expedition.position, nen.technique.gyo))
  const nenSession = makeNenSession({
    readCharacter: () => character.id,
    readExpedition: () => expedition,
    readHeading: () => heading,
    onState: (state) => (nen = state),
    onMessage: (message) => (nenMessage = message),
    onSong: () => onNenSong(),
    prepareHatsu: (hatsu) => controller?.prepareHatsu(hatsu),
  })
  export function healPlayer() {
    return controller?.healPlayer() ?? false
  }

  export function relocateWithCard(destination: Point) {
    if (controller) controller.relocate(destination)
    else onMove(destination)
  }

  $effect(() => {
    if (razor) {
      razor.paused = bookOpen
      if (bookOpen) razor.held.clear()
    }
    if (!bookOpen) return
    controller?.pause()
    releaseMouse()
  })

  $effect(() => {
    if (!destination || razor || bookOpen || mode === 'loading' || (mode === 'map' && !fallback))
      return
    const target = cityArrival(destination) ?? destination
    untrack(() => {
      if (mode === 'map') fallback?.walkTo(target)
      else walkTo(target)
      onDestinationRead()
    })
  })

  function unavailable() {
    razor = undefined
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
          onDuel: (state) => {
            duelView = state
            registerGenthruView(expedition.book, state)
          },
          onHatsuInterrupted: nenSession.interruptHatsu,
          onHatsuImpact: nenSession.reportImpact,
          onMove,
          onWalkEnd: () => (guidedArrival = undefined),
          onArtifact: (artifact) => {
            if (artifact !== nearArtifact) nearArtifact = artifact
          },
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
      nearArtifact = undefined
    }
  })

  function actionKey(event: KeyboardEvent) {
    if (event.key === 'Escape') releaseMouse()
    if (event.key.toLowerCase() !== 'e' || event.repeat) return
    if (action) onInteract()
    else if (nearArtifact && onArtifactUse) onArtifactUse(nearArtifact)
    else if (nearDuel) startHanzo()
  }
  function startHanzo() {
    releaseMouse()
    if (launchHanzoClash(expedition, character.id)) controller?.pause()
    else onBlocked('Clash n’a pas pu s’ouvrir. Tu peux réessayer depuis la prairie.')
  }
  export function startRazor(request: RazorStart, closeActivities: () => void) {
    if (!controller || razor || visitRoomAt(expedition.position, false) !== '67') return false
    const session = makeRazorSession(request)
    if (!controller.razor.start(session, wardrobeEdition(expedition.book.field))) return false
    releaseMouse()
    reset()
    controller.pause()
    razor = session
    closeActivities()
    canvas?.focus({ preventScroll: true })
    return true
  }
  function stopRazor() {
    controller?.razor.stop()
    razor = undefined
    canvas?.focus({ preventScroll: true })
  }
  export function fieldNen() {
    return nen.technique
  }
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
    if (razor || bookOpen || hasModifier(event)) return
    if (mode !== 'loading' && nenSession.keydown(event)) return
    const mapKey = () => {
      return mode === 'map' && !action && !nearArtifact ? actionKey(event) : undefined
    }
    if (!controller) return mapKey()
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
      reset()
      mouse = 'locked'
    } else if (mouse === 'locked') {
      mouse = 'available'
      controller?.clearControls()
    }
  }

  function useTracking() {
    if (!razor && mouse === 'available') mouse = 'tracking'
  }

  function lookWithMouse(event: MouseEvent) {
    if (!razor && mouse === 'locked') {
      controller?.lookBy(-event.movementX * 0.0038, event.movementY * 0.0038)
    }
  }

  const { turnStart, turnMove, resetTracking, turnCancel, turnEnd, reset } = islandPointer({
    get blocked() {
      return Boolean(razor)
    },
    get mouse() {
      return mouse
    },
    get controller() {
      return controller
    },
    get use() {
      return onArtifactUse
    },
    captureMouse,
  })
  function pressControl(source: string, control: Control) {
    controller?.press(source, control)
  }

  function releaseControl(source: string) {
    controller?.release(source)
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
    class:razor-active={razor}
    aria-busy={mode === 'loading'}
  >
    <canvas
      bind:this={canvas}
      tabindex="0"
      aria-keyshortcuts={razor ? 'J K E V Space' : 'Shift+W Shift+Z Shift+ArrowUp'}
      aria-label={razor
        ? 'Parquet 3D de Soufrabi'
        : `Greed Island en 3D, ${eyeLevel ? 'vue à hauteur d’œil' : 'exploration'}, ${character.name}`}
      onpointerdown={turnStart}
      onpointermove={turnMove}
      onpointerleave={resetTracking}
      onpointerup={turnEnd}
      onpointercancel={turnCancel}
      onlostpointercapture={turnCancel}
    ></canvas>
    {#if !razor}{@render fieldControls?.()}{/if}
    {#if mode === 'loading'}
      <p class="scene-loading" role="status">Chargement de l’île…</p>
    {:else if razor}
      {#key razor}<RazorGymMatch
          session={razor}
          onLook={() => {
            void canvas?.requestPointerLock()?.catch(() => undefined)
          }}
          onLeave={stopRazor}
        />{/key}
    {:else}
      <IslandMovement
        {mouse}
        {surveying}
        {captureMouse}
        {toggleSurvey}
        {bookOpen}
        position={expedition.position}
        bridgeOpen={expedition.bridgeOpen}
        {guidedArrival}
        {goTo}
        travelTo={peerCharacter ? undefined : travelTo}
        {walkFromMap}
        onSector={peerCharacter ? undefined : onSector}
        {pressControl}
        {releaseControl}
      />
      {#if action}<div class="scene-interaction">{@render interactionButton()}</div>{/if}
    {/if}
  </div>
{/if}

{#if mode !== 'loading' && !razor}
  <DuelHud
    view={nearDuel && duelView.phase !== 'active' ? waitingDuel : duelView}
    {character}
    result={duelMessage}
    near={(nearDuel || nearGenthru) && !bookOpen}
    onStart={() => (nearDuel ? startHanzo() : onBlocked(startGenthru()))}
    onLeave={() => controller?.leaveDuel()}
    onStrike={(kind) => controller?.strike(kind)}
    onGuard={(active) => controller?.guard(active)}
    onHatsu={nenSession.useHatsu}
    readsGuard={duelView.hiddenAura && nen.technique.gyo}
  />
  <NenHud
    state={nen}
    character={character.id}
    message={nenMessage || gyoMessage}
    onToggle={nenSession.toggle}
    onHatsu={nenSession.useHatsu}
  />
{/if}

<style>
  .map-stage {
    position: relative;
  }
</style>
