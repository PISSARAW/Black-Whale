<script lang="ts">
  import { onMount, tick, untrack } from 'svelte'
  import OutsideIsland from '$lib/OutsideIsland.svelte'
  import BookDrawer from '$lib/cards/BookDrawer.svelte'
  import FieldControls from '$lib/cards/effects/FieldControls.svelte'
  import {
    islandPlacement,
    placePendingArtifacts,
    nearestArtifact,
    sceneArtifacts,
    type CardCue,
  } from '$lib/cards/effects/stage'
  import type { FieldProp } from '$lib/cards/effects/state'
  import CardActivities from '$lib/cards/CardActivities.svelte'
  import { owned } from '$lib/cards/book'
  import { makeExpeditionCardStage } from '$lib/expeditionCardStage'
  import { tickExpeditionCards } from '$lib/expeditionCardClock'
  import { cities, closestCity, safeArrival, visit } from '$lib/cards/locations'
  import { presentRival } from '$lib/cards/effects/spellManifestations'
  import { resolveAttack } from '$lib/cards/spellAttacks'
  import { replaceState } from '$app/navigation'
  import CharacterMenu from '$lib/CharacterMenu.svelte'
  import IslandScene from '$lib/IslandScene.svelte'
  import type IslandSound from '$lib/IslandSound.svelte'
  import ExpeditionChrome from '$lib/ExpeditionChrome.svelte'
  import SectorSession from '$lib/SectorSession.svelte'
  import { sectorEntry, type SectorEntry } from '$lib/sectorAtlas'
  import { type IslandEffect, type IslandInteraction } from '$lib/interactionEffect'
  import { cards, nearbyPlace, places, startExpedition } from '$lib/island'
  import { distance, type Point } from '$lib/terrain'
  import { tourCharacters, type TourCharacterId } from '$lib/tourCharacters'
  import { roomAt } from '$lib/worldBuildings'
  import { visitDestination } from '$lib/worldPassages'
  import { hasExpeditionProgress, nearbyExpeditionSite } from '$lib/expeditionSite'
  import { portOffice } from '$lib/civicInteriors'
  import { recoverExpedition, persistExpedition, trackExpedition } from '$lib/expeditionStorage'
  import { ignoreGameKey, isEditing } from '$lib/gameKeys'
  import './island.css'
  import './interface.css'
  const defaultCharacter = tourCharacters[0]
  const departure = startExpedition().position
  let expedition = $state(startExpedition())
  let selection = $state<TourCharacterId>(defaultCharacter.id)
  let exploring = $state(false),
    ready = $state(false)
  let sector = $state.raw<SectorEntry>()
  let notice = $state('')
  let heading = $state(0)
  let title = $state<HTMLHeadingElement>()
  let playArea = $state<HTMLElement>()
  let sound = $state<ReturnType<typeof IslandSound>>()
  let feedback = $state.raw<IslandEffect>()
  let scene = $state<IslandScene>()
  let destination = $state.raw<Point>()
  let bookOpen = $state(false),
    fieldOpen = $state(false)
  let cardCue = $state.raw<CardCue>()
  let fieldPanel = $state<FieldControls>()
  let paused = $state(false)
  let menuInitial = $state<'pause' | 'atlas'>('pause')
  let sectorView = $state<SectorSession>()
  let sectorArtifact = $state.raw<FieldProp>()
  const stage = makeExpeditionCardStage({
    readCue: () => cardCue,
    writeCue: (cue) => {
      cardCue = cue
    },
    locate: (reach) =>
      sector && sectorView
        ? sectorView.cardPlacement(reach)
        : islandPlacement(expedition.position, heading, {
            bridgeOpen: expedition.bridgeOpen,
            reach,
          }),
    playMermaidSong: () => sound?.playCue('mermaid-song', () => {}),
  })
  let cardMessage = $state(''),
    cardSite = $state<string>(),
    clock = $state(Date.now())
  let book = $derived(expedition.book)
  let artifacts = $derived(sceneArtifacts(book))
  let nearArtifact = $derived(
    sector ? sectorArtifact : nearestArtifact(artifacts, expedition.position, distance),
  )
  let worldCity = $derived(
    cities.find(({ board }) => board === sectorEntry(localVisit ?? null)?.board)?.id ??
      closestCity(expedition.position)?.id,
  )
  let activeCity = $derived(
    sector ? cities.find(({ board }) => board === sector?.board)?.id : worldCity,
  )
  let character = $derived(tourCharacters.find(({ id }) => id === selection) ?? defaultCharacter)
  let nearby = $derived(nearbyPlace(expedition.position))
  let place = $derived(nearby ? places[nearby] : undefined)
  let room = $derived(roomAt(expedition.position))
  let localVisit = $derived(room?.entry ?? nearbyExpeditionSite(expedition.position))
  let liveSite = $derived(sector?.id ?? localVisit)
  let spellContext = $derived({
    book,
    now: clock,
    stage,
    city: activeCity,
    site: liveSite,
    inSector: Boolean(sector || localVisit),
    indoors: Boolean(room || sector),
    position: expedition.position,
    travel,
    showSite,
    visitSite: enterMaterialPlace,
    leave: () => leaveByCard(true),
  })
  let hasProgress = $derived(hasExpeditionProgress(expedition, departure))
  let card = $derived(cards.find(({ id }) => id === place?.card))
  let availableCard = $derived(card && !expedition.found.includes(card.id))
  let invited = $derived(
    owned(book).some(({ id }) => id === '110') ||
      book.flags.includes('souverain') ||
      Boolean(book.field.fields.badge),
  )
  let atClosedBridge = $derived(nearby === 'bridge' && !expedition.bridgeOpen)
  let canOpen = $derived(atClosedBridge && (invited || expedition.found.includes('tidal-key')))
  let action = $derived(
    availableCard
      ? 'Fouiller le lieu'
      : canOpen
        ? invited
          ? 'Présenter l’invitation du souverain'
          : 'Présenter la carte du Parvis'
        : atClosedBridge
          ? 'Examiner le sceau'
          : '',
  )
  onMount(() => {
    expedition = recoverExpedition()
    cardSite = expedition.book.field.fields['repère-sort']
    ready = true
    const requested = new URL(window.location.href).searchParams.get('secteur')
    if (requested && (requested === portOffice.visit || sectorEntry(requested))) {
      openSector(requested)
      exploring = true
    }

    function updateClock() {
      clock = Date.now()
      tickExpeditionCards(spellContext, reportCard)
      if (book.hex && book.hex.due <= clock) finishCardAttack()
    }
    return trackExpedition(() => expedition, updateClock)
  })

  $effect(() => {
    if (!ready) return

    const snapshot = JSON.stringify(expedition)
    const timeout = setTimeout(() => persistExpedition(snapshot), 250)
    return () => clearTimeout(timeout)
  })

  function move(position: Point) {
    if (nearbyPlace(position) !== nearby) notice = ''
    const previous = localVisit
    expedition.position = position
    if (previous !== localVisit) recordVillageDeparture(previous)
    visit(book, worldCity)
  }

  function showFeedback(interaction: IslandInteraction) {
    const pending = { ...interaction, startsAt: null }
    feedback = pending
    const startVisual = (startsAt: number) => {
      if (feedback === pending) feedback = { ...interaction, startsAt }
    }
    if (sound) sound.playCue(interaction.kind, startVisual)
    else startVisual(performance.now())
  }

  function interact() {
    if (card && availableCard) {
      expedition.found.push(card.id)
      notice = `Carte trouvée · ${card.name}`
      showFeedback({ kind: 'card-collected', card: card.id })
    } else if (canOpen) {
      expedition.bridgeOpen = true
      if (invited && !book.flags.includes('chateau-ouvert')) book.flags.push('chateau-ouvert')
      notice = 'Le passage est ouvert.'
      showFeedback({ kind: 'seal-opened' })
    } else if (atClosedBridge) {
      notice = 'Cherche la carte du Parvis à Masadora.'
    }
  }
  async function showExploration(active: boolean) {
    exploring = active
    heading = 0
    if (!active) {
      feedback = undefined
      fieldOpen = paused = false
    }
    await tick()
    title?.focus()
  }
  function finishCardAttack() {
    const incoming = book.hex
    if (!incoming) return
    if (incoming.id !== '1013') {
      reportCard(presentRival(spellContext, incoming, () => resolveAttack(book)))
    } else {
      book.hex = undefined
      stage.emit('flight', '1013')
      travel(departure)
      reportCard('Le sort te renvoie à Shiso.')
    }
  }

  $effect(() => {
    if (!exploring || !book.pending.length) return
    untrack(() => placePendingArtifacts(book, stage))
  })
  function reportCard(message: string) {
    if (message) cardMessage = message
    if (exploring && !book.outside) placePendingArtifacts(book, stage)
  }
  const useArtifact = (artifact: FieldProp) => fieldPanel?.inspect(artifact)

  function openBook() {
    fieldOpen = false
    bookOpen = true
    if (!book.outside) stage.emit('book')
  }

  function enterMaterialPlace(id: string) {
    if (book.field.fields.passage === id) {
      visitSector(id)
      delete book.field.fields.passage
    } else openSector(id)
    bookOpen = fieldOpen = false
  }
  function showSite(id: string) {
    cardSite = id
  }

  function openMenu(page: 'pause' | 'atlas' = 'pause') {
    menuInitial = page
    fieldOpen = false
    paused = true
  }

  function toggleMap() {
    if (bookOpen) return
    const plan = playArea?.querySelector<HTMLDetailsElement>('.map-panel')
    if (!plan) {
      openMenu('atlas')
      return
    }
    fieldOpen = false
    if (document.pointerLockElement) document.exitPointerLock()
    plan.open = !plan.open
    if (plan.open) plan.querySelector('summary')?.focus()
    else playArea?.querySelector('canvas')?.focus()
  }

  function escapePlay(event: KeyboardEvent) {
    if (document.querySelector('dialog[open]') || document.pointerLockElement) return
    event.preventDefault()
    if (fieldPanel?.cancelInteraction()) return
    if (playArea?.querySelector('.map-panel[open]')) toggleMap()
    else openMenu()
  }

  function shortcuts(event: KeyboardEvent) {
    if (!exploring || ignoreGameKey(event)) return
    const key = event.key.toLowerCase()
    if (key === 'escape') return escapePlay(event)
    if (isEditing(event.target) || (!bookOpen && document.querySelector('dialog[open]'))) return
    if (key === 'b') {
      event.preventDefault()
      if (bookOpen) bookOpen = false
      else openBook()
    } else if (key === 'm') {
      event.preventDefault()
      toggleMap()
    }
  }

  function travel(destination: Point) {
    fieldOpen = false
    if (sector) void leaveSector()
    const target = safeArrival(destination, expedition.bridgeOpen)
    if (scene) scene.relocateWithCard(target)
    else move(target)
    visit(book, closestCity(destination)?.id)
  }
  function leaveByCard(preserveSector = false) {
    book.outside = true
    book.contact = undefined
    book.guards.eye = false
    book.hex = undefined
    book.luck = undefined
    if (sector && !preserveSector) void leaveSector()
  }

  function recordVillageDeparture(id = sector?.id) {
    if (
      id === '15' &&
      book.flags.includes('aide-village') &&
      !book.flags.includes('retour-village')
    ) {
      book.flags.push('retour-village')
    }
  }

  function openSector(id: string) {
    if (id !== portOffice.visit && !sectorEntry(id)) return
    if ((id === '85' || id === '87') && !expedition.bridgeOpen) {
      if (sector) void leaveSector()
      destination = { ...places.bridge }
      notice = 'Le passage vers le château est scellé.'
      return
    }
    const point = visitDestination(id)
    if (point) {
      if (sector) void leaveSector()
      destination = { ...point }
      return
    }

    visitSector(id)
  }

  function visitSector(id: string) {
    sectorArtifact = undefined
    const next = sectorEntry(id)
    if (
      !next ||
      ((id === '85' || id === '87') &&
        !expedition.bridgeOpen &&
        !invited &&
        book.field.fields.passage !== id)
    )
      return
    if (sector?.id !== id) recordVillageDeparture()
    visit(book, cities.find(({ board }) => board === next.board)?.id)
    sector = next
    destination = undefined
    feedback = undefined
  }

  async function leaveSector() {
    sectorArtifact = undefined
    recordVillageDeparture()
    sector = undefined
    const url = new URL(window.location.href)
    if (url.searchParams.has('secteur')) {
      url.searchParams.delete('secteur')
      replaceState(url, {})
    }
    await tick()
    title?.focus()
  }

  function returnToShiso() {
    book.outside = false
    travel(departure)
    reportCard('Retour à Shiso.')
  }

  function restart() {
    if (sector) void leaveSector()
    expedition = startExpedition()
    selection = defaultCharacter.id
    notice = ''
    cardMessage = ''
    bookOpen = fieldOpen = false
    cardCue = undefined
    void showExploration(false)
  }
</script>

<svelte:head>
  <title>Explore Greed Island</title>
  <meta
    name="description"
    content="Explore Greed Island en 3D, de la prairie de Shiso au château de Limeiro."
  />
  <meta name="theme-color" content="#111a1b" />
</svelte:head>
<svelte:window onkeydown={shortcuts} />
<BookDrawer
  bind:open={bookOpen}
  {book}
  context={spellContext}
  message={cardMessage}
  report={reportCard}
  heal={() => scene?.healPlayer() ?? false}
/>
{#snippet siteCardActivities()}
  {#if liveSite}
    <CardActivities
      {book}
      site={liveSite}
      city={activeCity}
      now={clock}
      {stage}
      report={reportCard}
      {openBook}
      character={character.id}
      startGenthru={() => {
        const problem = scene?.startGenthru() ?? 'Rejoins la clairière en 3D.'
        if (problem) reportCard(problem)
        else fieldOpen = false
      }}
      leave={leaveByCard}
    />
  {/if}
{/snippet}
{#snippet fieldControls()}
  <FieldControls
    bind:this={fieldPanel}
    bind:open={fieldOpen}
    context={spellContext}
    report={reportCard}
    nearby={nearArtifact}
    message={cardMessage}
    activities={liveSite ? siteCardActivities : undefined}
    heal={() => scene?.healPlayer() ?? false}
  />
{/snippet}
<main class="game-shell" class:playing={exploring} aria-busy={!ready}>
  {#if exploring}
    <ExpeditionChrome
      {expedition}
      {heading}
      {sector}
      {localVisit}
      interior={room?.name}
      placeName={place?.name}
      {destination}
      {nearby}
      {feedback}
      {menuInitial}
      {playArea}
      {fieldOpen}
      {cardMessage}
      {notice}
      bind:title
      bind:paused
      bind:sound
      bind:cardSite
      {openMenu}
      {toggleMap}
      {openBook}
      {restart}
      chooseCharacter={() => showExploration(false)}
    />
  {/if}
  {#if book.outside && exploring && !((cardCue?.spell?.exits || cardCue?.id === '266') && clock < (cardCue?.wallAt ?? 0) + 1450)}
    <OutsideIsland {book} report={reportCard} onResume={returnToShiso} />
  {:else if exploring && sector}
    {#key sector.id}
      <SectorSession
        bind:this={sectorView}
        entry={sector}
        {character}
        bookOpen={bookOpen || fieldOpen || paused || book.outside}
        {fieldControls}
        {cardCue}
        {book}
        onArtifactUse={useArtifact}
        onArtifact={(artifact) => (sectorArtifact = artifact)}
        onChoose={openSector}
        onLeave={leaveSector}
      />
    {/key}
  {:else if exploring}
    <section class="island-panel" aria-label="Exploration de l’île" bind:this={playArea}>
      <IslandScene
        bind:this={scene}
        bookOpen={bookOpen || fieldOpen || paused || book.outside}
        {fieldControls}
        {cardCue}
        {nearArtifact}
        onArtifactUse={useArtifact}
        {character}
        {expedition}
        {destination}
        onDestinationRead={() => (destination = undefined)}
        {action}
        effect={feedback}
        bind:heading
        onFootstep={(contact) => sound?.footstep(contact)}
        onNenSong={() => sound?.playCue('nen-song', () => {})}
        onMove={move}
        onInteract={interact}
        onBlocked={(message) => (notice = message)}
        onSector={openSector}
      />
    </section>
  {:else}
    <CharacterMenu
      bind:title
      bind:selection
      {character}
      field={expedition.book.field}
      resume={hasProgress}
      onStart={() => showExploration(true)}
    />
  {/if}
</main>
