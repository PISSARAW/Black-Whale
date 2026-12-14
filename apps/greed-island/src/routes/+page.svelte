<script lang="ts">
  import { onMount, tick, untrack } from 'svelte'
  import { base } from '$app/paths'
  import { storyObjective } from '$lib/mainStory'
  import { competitionMember } from '$lib/cards/roomMembership'
  import RewardCase from '$lib/cards/RewardCase.svelte'
  import BookDrawer from '$lib/cards/BookDrawer.svelte'
  import FieldControls from '$lib/cards/effects/FieldControls.svelte'
  import {
    islandPlacement,
    placePendingArtifacts,
    type CardCue,
    type CardStage,
  } from '$lib/cards/effects/stage'
  import type { FieldProp } from '$lib/cards/effects/state'
  import CardActivities from '$lib/cards/CardActivities.svelte'
  import { keepMoving } from '$lib/cards/effects/encounters'
  import { settleVouchers } from '$lib/cards/activities'
  import { hasRoadOffers, settleExpedition } from '$lib/cards/settleExpedition'
  import { expire, owned } from '$lib/cards/book'
  import { cities, closestCity, safeArrival, visit } from '$lib/cards/locations'
  import { urbanWardAt } from '$lib/urbanLayout'
  import { presentRival } from '$lib/cards/effects/spellManifestations'
  import { resolveAttack } from '$lib/cards/spellAttacks'
  import { replaceState } from '$app/navigation'
  import GameMenu from '$lib/GameMenu.svelte'
  import ExpeditionHeader from '$lib/ExpeditionHeader.svelte'
  import WorldNotices from '$lib/WorldNotices.svelte'
  import CharacterMenu from '$lib/CharacterMenu.svelte'
  import ExpeditionCollection from '$lib/ExpeditionCollection.svelte'
  import IslandScene from '$lib/IslandScene.svelte'
  import IslandSound from '$lib/IslandSound.svelte'
  import SectorSession from '$lib/SectorSession.svelte'
  import { sectorEntry, type SectorEntry } from '$lib/sectorAtlas'
  import { type IslandEffect, type IslandInteraction } from '$lib/interactionEffect'
  import { cards, describePlace, nearbyPlace, places, startExpedition } from '$lib/island'
  import { localLandmarks } from '$lib/localLandmarks'
  import { distance, type Point } from '$lib/terrain'
  import { tourCharacters, type TourCharacterId } from '$lib/tourCharacters'
  import { roomAt } from '$lib/worldBuildings'
  import { visitDestination, worldSites } from '$lib/worldPassages'
  import { sectorArrival, sectorEntranceAt } from '$lib/sectorEntrances'
  import { cityAvenues } from '$lib/cityAvenues'
  import { portOffice } from '$lib/civicInteriors'
  import { recoverExpedition, persistExpedition } from '$lib/expeditionStorage'
  import { outerCity } from '$lib/outerCities'
  import { outerDistrictAt, outerGroundAt } from '$lib/outerCityWorld'
  import { takeHanzoReturn } from '$lib/hanzoClash'
  import { ignoreGameKey, isEditing } from '$lib/gameKeys'
  import './island.css'
  import './interface.css'

  const defaultCharacter = tourCharacters[0]
  const departure = startExpedition().position
  const rubicutaActivities = [
    ['13', visitDestination('13')!],
    ['38', visitDestination('38')!],
  ] as const
  let expedition = $state(startExpedition())
  let selection = $state<TourCharacterId>(defaultCharacter.id)
  let exploring = $state(false)
  let sector = $state.raw<SectorEntry>()
  let ready = $state(false)
  let notice = $state('')
  let duelMessage = $state('')
  let heading = $state(0)
  let title = $state<HTMLHeadingElement>()
  let playArea = $state<HTMLElement>()
  let sound = $state<ReturnType<typeof IslandSound>>()
  let feedback = $state.raw<IslandEffect>()
  let scene = $state<IslandScene>()
  let destination = $state.raw<Point>()
  let drawer = $state<BookDrawer>()
  let worldQuiz = $state(false)
  let bookOpen = $state(false)
  let fieldOpen = $state(false)
  let cardCue = $state.raw<CardCue>()
  let fieldPanel = $state<FieldControls>()
  let paused = $state(false)
  let menuInitial = $state<'pause' | 'atlas' | 'journal'>('pause')
  let sectorView = $state<SectorSession>()
  let sectorArtifact = $state.raw<FieldProp>()
  const stage: CardStage = {
    revision: () => cardCue?.at,
    locate(reach) {
      if (sector)
        return sectorView?.cardPlacement(reach) ?? { sector: sector.id, point: { x: 0, y: -2 } }
      return islandPlacement(expedition.position, heading, {
        bridgeOpen: expedition.bridgeOpen,
        reach,
      })
    },
    emit(kind, id, { from, variant, spell, item } = {}) {
      if (id === '049' && item?.action.startsWith('Écouter'))
        sound?.playCue('mermaid-song', () => {})
      cardCue = {
        kind,
        id,
        at: performance.now(),
        wallAt: Date.now(),
        from: from ?? stage.locate(),
        variant,
        spell,
        item,
      }
    },
  }
  let cardMessage = $state(''),
    cardSite = $state<string>(),
    clock = $state(Date.now())
  let book = $derived(expedition.book)
  let islandArtifact = $state.raw<FieldProp>()
  let nearArtifact = $derived(sector ? sectorArtifact : islandArtifact)
  let outer = $derived(outerGroundAt(expedition.position))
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
  let ward = $derived(urbanWardAt(expedition.position))
  let interior = $derived(room?.name)
  let localVisit = $derived.by(() => {
    if (room) return room.entry
    let closest: string | undefined
    let range = 2.45
    const citySquares = cityAvenues().map(({ town, yard }) => [town, yard] as const)
    for (const [id, point] of [...worldSites, ...rubicutaActivities, ...citySquares]) {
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
  let outerName = $derived(outer && (outerDistrictAt(outer)?.name ?? outer.city.name))
  let locationName = $derived(
    sector?.name ??
      interior ??
      outerName ??
      landmark?.label ??
      ward?.name ??
      place?.name ??
      'En exploration',
  )
  let region = $derived(
    !sector
      ? outer
        ? cities.find(({ id }) => id === outer?.city.town)?.name
        : ward?.plan.name
      : undefined,
  )
  let story = $derived(storyObjective(book, Boolean($competitionMember), worldQuiz, selection))
  let storyWaypoint = $derived(
    story.site === '85' && !expedition.bridgeOpen
      ? places.bridge
      : story.site
        ? visitDestination(story.site)
        : undefined,
  )
  let waypoint = $derived(
    destination ??
      (cardSite ? visitDestination(cardSite) : undefined) ??
      (!book.outside && story.site !== localVisit ? storyWaypoint : undefined),
  )
  let route = $derived(
    waypoint
      ? Math.atan2(
          waypoint.x - expedition.position.x,
          (expedition.position.y - waypoint.y) / (3 / 2),
        )
      : undefined,
  )
  let liveSite = $derived(sector?.id ?? localVisit)
  let spellContext = $derived({
    book,
    now: clock,
    character: character.id,
    readNen: () => scene?.fieldNen(),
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
      Object.keys(book.quests).length > 0 ||
      Object.values(book.shopPurchases).some((purchases) => purchases > 0) ||
      book.flags.some((flag) => flag.startsWith('histoire:')) ||
      book.outside ||
      expedition.position.x !== departure.x ||
      expedition.position.y !== departure.y,
  )
  let card = $derived(cards.find(({ id }) => id === place?.card))
  let availableCard = $derived(card && !expedition.found.includes(card.id))
  let invited = $derived(
    owned(book).some(({ id }) => id === '110') ||
      book.flags.includes('souverain') ||
      Boolean(book.field.fields.badge),
  )
  let atClosedBridge = $derived(nearby === 'bridge' && !expedition.bridgeOpen)
  let canOpen = $derived(atClosedBridge && (invited || expedition.found.includes('tidal-key')))
  let entrance = $derived(sectorEntranceAt(expedition.position))
  let bridgeAction = $derived(
    invited ? 'Présenter l’invitation du souverain' : 'Présenter la carte du Parvis',
  )
  let action = $derived(
    entrance
      ? `Entrer · ${sectorEntry(entrance.entry)?.name}`
      : availableCard
        ? 'Fouiller le lieu'
        : canOpen
          ? bridgeAction
          : atClosedBridge
            ? 'Examiner le sceau'
            : '',
  )
  onMount(() => {
    const url = new URL(window.location.href)
    const duelReturn = takeHanzoReturn(url)
    expedition = duelReturn?.expedition ?? recoverExpedition()
    if (duelReturn) {
      exploring = true
      duelMessage = duelReturn.message
    }
    if (url.searchParams.has('hanzo-duel')) {
      url.searchParams.delete('hanzo-duel')
      url.searchParams.delete('clash-result')
      void tick().then(() => replaceState(url, {}))
    }
    selection = expedition.character ?? defaultCharacter.id
    cardSite = expedition.book.field.fields['repère-sort']
    ready = true
    const requested = url.searchParams.get('secteur')
    if (
      requested &&
      (requested === portOffice.visit || sectorEntry(requested) || outerCity(requested))
    ) {
      openSector(requested)
      exploring = true
    }
    function updateClock() {
      clock = Date.now()
      const elapsed = expire(book, clock)
      if (elapsed) reportCard(elapsed)
      if (!book.outside) reportCard(settleVouchers(book))
      const finished = settleExpedition({
        book,
        now: clock,
        stage,
        exploring,
        road: !sector && !room ? expedition.position : undefined,
      })
      if (finished) reportCard(finished)
      reportCard(keepMoving(spellContext))
      if (book.hex && book.hex.due <= clock) finishCardAttack()
    }
    updateClock()
    const timer = window.setInterval(updateClock, 250)
    const save = () => persistExpedition(JSON.stringify({ ...expedition, character: selection }))
    window.addEventListener('pagehide', save)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('pagehide', save)
    }
  })

  $effect(() => {
    if (!ready) return

    const snapshot = JSON.stringify({ ...expedition, character: selection })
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
    if (entrance) visitSector(entrance.entry)
    else if (card && availableCard) {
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
      duelMessage = ''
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
    } else if (sectorArrival(id)) visitSector(id)
    else openSector(id)
    bookOpen = fieldOpen = false
  }
  function showSite(id: string) {
    cardSite = id
  }
  function openCompetition() {
    paused = false
    openBook()
    drawer?.showCompetition()
  }

  function openMenu(page: 'pause' | 'atlas' | 'journal' = 'pause') {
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
    const city = outerCity(id)
    if (id !== portOffice.visit && !sectorEntry(id) && !city) return
    if ((id === '85' || id === '87') && !expedition.bridgeOpen) {
      if (sector) void leaveSector()
      destination = { ...places.bridge }
      notice = 'Le passage vers le château est scellé.'
      return
    }
    const point = city?.gate ?? visitDestination(id)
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
  bind:this={drawer}
  bind:open={bookOpen}
  bind:worldQuiz
  {book}
  context={spellContext}
  locate={openSector}
  message={cardMessage}
  report={reportCard}
  heal={() => scene?.healPlayer() ?? false}
/>
{#snippet siteCardActivities()}
  {#if liveSite || (!sector && !room && hasRoadOffers(book, expedition.position, clock))}
    <CardActivities
      {book}
      character={selection}
      site={liveSite ?? 'route'}
      position={expedition.position}
      city={activeCity}
      now={clock}
      {stage}
      report={reportCard}
      {openBook}
      close={() => (fieldOpen = false)}
      leave={leaveByCard}
      startGenthru={() => scene?.startGenthru() ?? 'Rejoins la clairière en 3D.'}
      startRazor={(request) => scene?.startRazor(request, () => (fieldOpen = false)) ?? false}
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
    activities={liveSite || (!sector && !room && hasRoadOffers(book, expedition.position, clock))
      ? siteCardActivities
      : undefined}
    heal={() => scene?.healPlayer() ?? false}
  />
{/snippet}
<main class="game-shell" class:playing={exploring} aria-busy={!ready}>
  {#if exploring}
    <h1 class="game-title" bind:this={title} tabindex="-1">Greed Island</h1>
    <ExpeditionHeader
      location={book.outside ? 'Hors de Greed Island' : locationName}
      {region}
      heading={!sector && !book.outside ? Math.PI - heading : undefined}
      {route}
      pending={book.pending.length}
      onPause={() => openMenu()}
      onMap={toggleMap}
      onBook={openBook}
      onStory={() => openMenu('journal')}
    >
      <a class="expedition-duo-link" href={`${base}/duo`}>À deux</a>
      {#if !book.outside && !sector}
        <IslandSound bind:this={sound} position={expedition.position} {heading} {playArea} />
      {/if}
    </ExpeditionHeader>
    <GameMenu
      bind:open={paused}
      initial={menuInitial}
      onCharacter={() => showExploration(false)}
      onRestart={restart}
      onBook={openBook}
      resumeFocus={() => playArea?.querySelector('canvas')?.focus()}
    >
      {#snippet journal()}
        <section class="story-objective" aria-label="Histoire principale">
          <h3>{story.title}</h3>
          <p>{story.instruction}</p>
          {#if story.competition}
            <button class="world-button" onclick={openCompetition}>Ouvrir Compétition</button>
          {:else if storyWaypoint && !book.outside && story.site !== liveSite && !sector && !destination && !cardSite}
            <p>La boussole indique le lieu de cette étape.</p>
          {/if}
        </section>
        {#if !sector}<p>{describePlace(nearby, expedition)}</p>{/if}
        <ExpeditionCollection
          {expedition}
          {feedback}
          onOpenBook={() => {
            paused = false
            openBook()
          }}
        />
      {/snippet}
      {#snippet map()}
        {#if sector}<a
            class="world-button"
            href="./cartographie/secteurs.html?lieu={sector.id}"
            target="_blank"
            rel="noreferrer">Plan · {sector.name}</a
          >{/if}
      {/snippet}
    </GameMenu>
    {#if !fieldOpen}
      <WorldNotices
        message={cardMessage}
        warning={notice}
        bind:site={cardSite}
        onClear={() => delete book.field.fields['repère-sort']}
      />
    {/if}
  {/if}
  {#if book.outside && exploring && !((cardCue?.spell?.exits || cardCue?.id === '266') && clock < (cardCue?.wallAt ?? 0) + 1450)}
    <section class="collection outside-screen" aria-label="Hors de Greed Island">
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
        {duelMessage}
        bind:this={scene}
        bookOpen={bookOpen || fieldOpen || paused || book.outside}
        {fieldControls}
        {cardCue}
        bind:nearArtifact={islandArtifact}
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
    <a class="expedition-duo-link" href={`${base}/duo`}>Expédition à deux</a>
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

<style>
  .expedition-duo-link {
    display: inline-block;
    margin: 0.35rem;
    padding: 0.48rem 0.7rem;
    border-radius: 0.25rem;
    color: #fff0cc;
    background: #192b23;
    border: 1px solid #8a8b70;
    text-decoration: none;
  }
</style>
