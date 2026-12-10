<script lang="ts">
  import { onMount, tick, untrack } from 'svelte'
  import RewardCase from '$lib/cards/RewardCase.svelte'
  import BookDrawer from '$lib/cards/BookDrawer.svelte'
  import FieldControls from '$lib/cards/effects/FieldControls.svelte'
  import { islandPlacement, placePendingArtifacts, nearestArtifact, sceneArtifacts, type CardCue, type CardStage } from '$lib/cards/effects/stage'
  import type { FieldProp } from '$lib/cards/effects/state'
  import CardActivities from '$lib/cards/CardActivities.svelte'
  import { keepMoving } from '$lib/cards/effects/encounters'
  import { settleVouchers } from '$lib/cards/activities'
  import { settleField } from '$lib/cards/effects/play'
  import { expire, owned } from '$lib/cards/book'
  import { cities, closestCity, safeArrival, visit } from '$lib/cards/locations'
  import { urbanWardAt } from '$lib/urbanLayout'
  import { presentRival } from '$lib/cards/effects/spellManifestations'
  import { resolveAttack } from '$lib/cards/spellAttacks'
  import { replaceState } from '$app/navigation'
  import ExpeditionHeader from '$lib/ExpeditionHeader.svelte'
  import FieldNotice from '$lib/cards/effects/FieldNotice.svelte'
  import CharacterMenu from '$lib/CharacterMenu.svelte'
  import ExpeditionCollection from '$lib/ExpeditionCollection.svelte'
  import IslandScene from '$lib/IslandScene.svelte'
  import IslandSound from '$lib/IslandSound.svelte'
  import SectorSession from '$lib/SectorSession.svelte'
  import { sectorEntry, type SectorEntry } from '$lib/sectorAtlas'
  import { type IslandEffect, type IslandInteraction } from '$lib/interactionEffect'
  import {
    cards,
    describePlace,
    nearbyPlace,
    places,
    startExpedition,
  } from '$lib/island'
  import { localLandmarks } from '$lib/localLandmarks'
  import { distance, type Point } from '$lib/terrain'
  import { tourCharacters, type TourCharacterId } from '$lib/tourCharacters'
  import { roomAt } from '$lib/worldBuildings'
  import { visitDestination, worldSites } from '$lib/worldPassages'
  import { portOffice } from '$lib/civicInteriors'
  import { recoverExpedition, persistExpedition } from '$lib/expeditionStorage'
  import './island.css'

  const defaultCharacter = tourCharacters[0]
  const departure = startExpedition().position

  let expedition = $state(startExpedition())
  let selection = $state<TourCharacterId>(defaultCharacter.id)
  let exploring = $state(false)
  let sector = $state.raw<SectorEntry>()
  let ready = $state(false)
  let notice = $state('')
  let heading = $state(0)
  let title = $state<HTMLHeadingElement>()
  let playArea = $state<HTMLElement>()
  let sound = $state<ReturnType<typeof IslandSound>>()
  let feedback = $state.raw<IslandEffect>()
  let scene = $state<IslandScene>()
  let destination = $state.raw<Point>()
  let bookOpen = $state(false)
  let fieldOpen = $state(false)
  let cardCue = $state.raw<CardCue>()
  let fieldPanel = $state<FieldControls>()
  let fieldAtSite = $state(false)
  let sectorView = $state<SectorSession>()
  let sectorArtifact = $state.raw<FieldProp>()
  const stage: CardStage = { revision: () => cardCue?.at,
    locate(reach) {
      if (sector && sectorView) return sectorView.cardPlacement(reach)
      return islandPlacement(expedition.position, heading, { bridgeOpen: expedition.bridgeOpen, reach })
    },
    emit(kind, id, { from, variant, spell, item } = {}) {
      if (id === '049' && item?.action.startsWith('Écouter')) sound?.playCue('mermaid-song', () => {})
      cardCue = { kind, id, at: performance.now(), wallAt: Date.now(), from: from ?? stage.locate(), variant, spell, item }
    },
  }
  let cardMessage = $state(''), cardSite = $state<string>(), clock = $state(Date.now())
  let book = $derived(expedition.book)
  let artifacts = $derived(sceneArtifacts(book))
  let nearArtifact = $derived(sector ? sectorArtifact : nearestArtifact(artifacts, expedition.position, distance))
  let worldCity = $derived(cities.find(({ board }) => board === sectorEntry(localVisit ?? null)?.board)?.id ?? closestCity(expedition.position)?.id)
  let activeCity = $derived(
    sector ? cities.find(({ board }) => board === sector?.board)?.id : worldCity,
  )
  let character = $derived(tourCharacters.find(({ id }) => id === selection) ?? defaultCharacter)
  let nearby = $derived(nearbyPlace(expedition.position))
  let place = $derived(nearby ? places[nearby] : undefined)
  let room = $derived(roomAt(expedition.position))
  let ward = $derived(urbanWardAt(expedition.position))
  let interior = $derived(room?.name)
  let localVisit = $derived.by(() => {
    if (room) return room.entry
    let closest: string | undefined
    let range = 2.45
    for (const [id, point] of worldSites) {
      if (id === '85') continue
      const gap = distance(expedition.position, point)
      if (gap >= range) continue
      closest = id
      range = gap
    }
    return closest
  })
  let landmark = $derived(
    localLandmarks.find(
      ({ entry, point }) => entry === localVisit && distance(expedition.position, point) < 2.45,
    ),
  )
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
  let hasProgress = $derived(
    expedition.found.length > 0 ||
      book.serial > 0 ||
      book.outside ||
      expedition.position.x !== departure.x ||
      expedition.position.y !== departure.y,
  )
  let card = $derived(cards.find(({ id }) => id === place?.card))
  let availableCard = $derived(card && !expedition.found.includes(card.id))
  let invited = $derived(
    owned(book).some(({ id }) => id === '110') || book.flags.includes('souverain') || Boolean(book.field.fields.badge),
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
      const elapsed = expire(book, clock)
      if (elapsed) reportCard(elapsed)
      if (!book.outside) reportCard(settleVouchers(book))
      const finished = settleField(book, clock, stage)
      if (finished) reportCard(finished)
      reportCard(keepMoving(spellContext))
      if (book.hex && book.hex.due <= clock) finishCardAttack()
    }
    updateClock()
    const timer = window.setInterval(updateClock, 250)
    const save = () => persistExpedition(JSON.stringify(expedition))
    window.addEventListener('pagehide', save)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('pagehide', save)
    }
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
    if (!active) { feedback = undefined; fieldOpen = false }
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
    fieldOpen = fieldAtSite = false
    bookOpen = true
    if (!book.outside) stage.emit('book')
  }

  function enterMaterialPlace(id: string) {
    if (book.field.fields.passage === id) {
      visitSector(id)
      delete book.field.fields.passage
    } else openSector(id)
    bookOpen = fieldOpen = fieldAtSite = false
  }
  function showSite(id: string) {
    cardSite = id
  }

  function toggleBook(event: KeyboardEvent) {
    if (!exploring || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key.toLowerCase() !== 'b') return
    if (event.target instanceof Element && event.target.closest('input, select, textarea')) return
    event.preventDefault()
    if (bookOpen) bookOpen = false
    else openBook()
  }

  function travel(destination: Point) {
    fieldOpen = fieldAtSite = false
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
    if (!next || ((id === '85' || id === '87') && !expedition.bridgeOpen && !invited && book.field.fields.passage !== id)) return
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

  function restart() {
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
<svelte:window onkeydown={toggleBook} />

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
    <CardActivities {book} site={liveSite} city={activeCity} now={clock} {stage}
      report={reportCard} {openBook} leave={leaveByCard} />
  {/if}
{/snippet}
{#snippet fieldControls()}
  <FieldControls bind:this={fieldPanel} bind:open={fieldOpen} bind:showActivities={fieldAtSite}
    context={spellContext} report={reportCard} nearby={nearArtifact} message={cardMessage}
    activities={liveSite ? siteCardActivities : undefined} heal={() => scene?.healPlayer() ?? false} />
{/snippet}

<ExpeditionHeader {exploring} {book} {openBook}>
  {#if exploring && !book.outside}
    <IslandSound bind:this={sound} position={expedition.position} {heading} {playArea} />
  {/if}
</ExpeditionHeader>

<main class="shell" aria-busy={!ready}>
  <div class="intro">
    <div>
      <h1 bind:this={title} tabindex="-1">Greed <em>Island</em></h1>
      <p>Pars de Shiso et découvre les villes de Greed Island.</p>
    </div>
    {#if exploring && !book.outside}
      <p class="controls">
        <kbd>Z</kbd> <kbd>Q</kbd> <kbd>S</kbd> <kbd>D</kbd> Se déplacer
        <span aria-hidden="true">·</span> Souris pour regarder
        <span aria-hidden="true">·</span> <kbd>E</kbd> Interagir <span aria-hidden="true">·</span>
        <kbd>F</kbd> Cartes en main · <kbd>B</kbd> Book
      </p>
      <p class="pointer-controls">Glisse sur la vue pour orienter la caméra.</p>
    {/if}
  </div>

  {#if exploring}<FieldNotice message={fieldOpen ? '' : cardMessage} bind:site={cardSite} onClear={() => delete book.field.fields['repère-sort']} />{/if}

  {#if book.outside && exploring && !((cardCue?.spell?.exits || cardCue?.id === '266') && clock < (cardCue?.wallAt ?? 0) + 1450)}
    <section class="collection" aria-label="Hors de Greed Island">
      <h2>Hors de Greed Island</h2>
      <p>Ton classeur est sauvegardé. Reviens par la console pour reprendre l’expédition.</p>
      <RewardCase {book} report={reportCard} />
      <button
        class="restart"
        onclick={() => {
          book.outside = false
          travel(departure)
          reportCard('Retour à Shiso.')
        }}>Reprendre depuis Shiso</button
      >
    </section>
  {:else if sector}
    {#key sector.id}
      <SectorSession
        bind:this={sectorView}
        entry={sector}
        {character}
        bookOpen={bookOpen || fieldOpen || book.outside}
        {fieldControls}
        {cardCue}
        {book}
        onArtifactUse={useArtifact}
        onArtifact={(artifact) => (sectorArtifact = artifact)}
        onChoose={openSector}
        onLeave={leaveSector}
      >
        {#snippet activities()}
          {#if !fieldAtSite}{@render siteCardActivities()}{/if}
        {/snippet}
      </SectorSession>
    {/key}
  {:else if exploring}
    <div class="layout">
      <section class="island-panel" aria-label="Exploration de l’île" bind:this={playArea}>
        <IslandScene
          bind:this={scene}
          bookOpen={bookOpen || fieldOpen || book.outside}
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
        <div class="location">
          <div class="location-copy" aria-live="polite">
            <h2>{interior ?? landmark?.label ?? ward?.name ?? place?.name ?? 'En exploration'}</h2>
            {#if place}<p class="placement">{place.placement}</p>{/if}
            <p>{ward && !landmark ? ward.plan.name : describePlace(nearby, expedition)}</p>
            {#if notice}<p class="notice">{notice}</p>{/if}
          </div>
          <div class="location-actions">
            <button type="button" class="restart" onclick={() => showExploration(false)}>
              Changer de personnage
            </button>
          </div>
        </div>
        {#if !fieldAtSite}{@render siteCardActivities()}{/if}
      </section>

      <ExpeditionCollection
        {expedition}
        {feedback}
        onOpenBook={openBook}
        onRestart={restart}
      />
    </div>
  {:else}
    <CharacterMenu
      bind:selection
      {character}
      resume={hasProgress}
      onStart={() => showExploration(true)}
    />
  {/if}
</main>
