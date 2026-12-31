<script lang="ts">
  import GameMetadata from '$lib/discovery/GameMetadata.svelte'
  import { onMount, tick, untrack } from 'svelte'
  import { base } from '$app/paths'

  import RewardCase from '$lib/cards/RewardCase.svelte'
  import BookDrawer from '$lib/cards/BookDrawer.svelte'
  import FieldControls from '$lib/cards/effects/FieldControls.svelte'
  import { placePendingArtifacts } from '$lib/cards/effects/stage'
  import type { FieldProp } from '$lib/cards/effects/state'
  import CardActivities from '$lib/cards/CardActivities.svelte'
  import { keepMoving } from '$lib/cards/effects/encounters'
  import { settleVouchers } from '$lib/cards/activities'
  import { hasRoadOffers, settleExpedition } from '$lib/cards/settleExpedition'
  import { expire } from '$lib/cards/book'
  import { closestCity, safeArrival, visit } from '$lib/cards/locations'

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
  import { sectorEntry } from '$lib/sectorAtlas'
  import { type IslandInteraction } from '$lib/interactionEffect'
  import { describePlace, nearbyPlace, startExpedition } from '$lib/island'

  import { type Point } from '$lib/terrain'

  import { sectorArrival } from '@black-whale/island-kit/sectorEntrances'

  import { portOffice } from '@black-whale/island-kit/civicInteriors'
  import { recoverExpedition, persistExpedition } from '$lib/expeditionStorage'
  import { outerCity } from '$lib/outerCities'

  import { takeHanzoReturn } from '$lib/hanzoClash'
  import { ignoreGameKey, isEditing } from '$lib/gameKeys'
  import './island.css'
  import './interface.css'
  import './game-controls.css'
  import './responsive.css'

  import { ExpeditionState } from './expeditionState.svelte'
  const game = new ExpeditionState()
  let spellContext = $derived({
    book: game.book,
    now: game.clock,
    character: game.character.id,
    readNen: () => game.scene?.fieldNen(),
    stage: game.stage,
    city: game.activeCity,
    site: game.liveSite,
    inSector: Boolean(game.sector || game.localVisit),
    indoors: Boolean(game.room || game.sector),
    position: game.expedition.position,
    travel,
    showSite,
    visitSite: enterMaterialPlace,
    leave: () => leaveByCard(true),
  })
  onMount(() => {
    const url = new URL(window.location.href)
    const duelReturn = takeHanzoReturn(url)
    game.expedition = duelReturn?.expedition ?? recoverExpedition()
    if (duelReturn) {
      game.exploring = true
      game.duelMessage = duelReturn.message
    }
    if (url.searchParams.has('hanzo-duel')) {
      url.searchParams.delete('hanzo-duel')
      url.searchParams.delete('clash-result')
      void tick().then(() => replaceState(url, {}))
    }
    game.selection = game.expedition.character ?? game.defaultCharacter.id
    game.cardSite = game.expedition.book.field.fields['repère-sort']
    game.ready = true
    const requested = url.searchParams.get('secteur')
    if (
      requested &&
      (requested === portOffice.visit || sectorEntry(requested) || outerCity(requested))
    ) {
      openSector(requested)
      game.exploring = true
    }
    function updateClock() {
      game.clock = Date.now()
      const elapsed = expire(game.book, game.clock)
      if (elapsed) reportCard(elapsed)
      if (!game.book.outside) reportCard(settleVouchers(game.book))
      const finished = settleExpedition({
        book: game.book,
        now: game.clock,
        stage: game.stage,
        exploring: game.exploring,
        road: !game.sector && !game.room ? game.expedition.position : undefined,
      })
      if (finished) reportCard(finished)
      reportCard(keepMoving(spellContext))
      if (game.book.hex && game.book.hex.due <= game.clock) finishCardAttack()
    }
    updateClock()
    const timer = window.setInterval(updateClock, 250)
    const save = () =>
      persistExpedition(JSON.stringify({ ...game.expedition, character: game.selection }))
    window.addEventListener('pagehide', save)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('pagehide', save)
    }
  })

  $effect(() => {
    if (!game.ready) return

    const snapshot = JSON.stringify({ ...game.expedition, character: game.selection })
    const timeout = setTimeout(() => persistExpedition(snapshot), 250)
    return () => clearTimeout(timeout)
  })

  function move(position: Point) {
    if (nearbyPlace(position) !== game.nearby) game.notice = ''
    const previous = game.localVisit
    game.expedition.position = position
    if (previous !== game.localVisit) recordVillageDeparture(previous)
    visit(game.book, game.worldCity)
  }

  function showFeedback(interaction: IslandInteraction) {
    const pending = { ...interaction, startsAt: null }
    game.feedback = pending
    const startVisual = (startsAt: number) => {
      if (game.feedback === pending) game.feedback = { ...interaction, startsAt }
    }
    if (game.sound) game.sound.playCue(interaction.kind, startVisual)
    else startVisual(performance.now())
  }
  function interact() {
    if (game.entrance) visitSector(game.entrance.entry)
    else if (game.card && game.availableCard) {
      game.expedition.found.push(game.card.id)
      game.notice = `Carte trouvée · ${game.card.name}`
      showFeedback({ kind: 'card-collected', card: game.card.id })
    } else if (game.canOpen) {
      game.expedition.bridgeOpen = true
      if (game.invited && !game.book.flags.includes('chateau-ouvert'))
        game.book.flags.push('chateau-ouvert')
      game.notice = 'Le passage est ouvert.'
      showFeedback({ kind: 'seal-opened' })
    } else if (game.atClosedBridge) {
      game.notice = 'Cherche la carte du Parvis à Masadora.'
    }
  }
  async function showExploration(active: boolean) {
    game.exploring = active
    game.heading = 0
    if (!active) {
      game.feedback = undefined
      game.fieldOpen = game.paused = false
      game.duelMessage = ''
    }
    await tick()
    game.title?.focus()
  }
  function finishCardAttack() {
    const incoming = game.book.hex
    if (!incoming) return
    if (incoming.id !== '1013') {
      reportCard(presentRival(spellContext, incoming, () => resolveAttack(game.book)))
    } else {
      game.book.hex = undefined
      game.stage.emit('flight', '1013')
      travel(game.departure)
      reportCard('Le sort te renvoie à Shiso.')
    }
  }

  $effect(() => {
    if (!game.exploring || !game.book.pending.length) return
    untrack(() => placePendingArtifacts(game.book, game.stage))
  })
  function reportCard(message: string) {
    if (message) game.cardMessage = message
    if (game.exploring && !game.book.outside) placePendingArtifacts(game.book, game.stage)
  }
  const useArtifact = (artifact: FieldProp) => game.fieldPanel?.inspect(artifact)

  function openBook() {
    game.fieldOpen = false
    game.bookOpen = true
    if (!game.book.outside) game.stage.emit('book')
  }

  function enterMaterialPlace(id: string) {
    if (game.book.field.fields.passage === id) {
      visitSector(id)
      delete game.book.field.fields.passage
    } else if (sectorArrival(id)) visitSector(id)
    else openSector(id)
    game.bookOpen = game.fieldOpen = false
  }
  function showSite(id: string) {
    game.cardSite = id
  }
  function openCompetition() {
    game.paused = false
    openBook()
    game.drawer?.showCompetition()
  }

  function openMenu(page: 'pause' | 'atlas' | 'journal' = 'pause') {
    game.menuInitial = page
    game.fieldOpen = false
    game.paused = true
  }

  function toggleMap() {
    if (game.bookOpen) return
    const plan = game.playArea?.querySelector<HTMLDetailsElement>('.map-panel')
    if (!plan) {
      openMenu('atlas')
      return
    }
    game.fieldOpen = false
    if (document.pointerLockElement) document.exitPointerLock()
    plan.open = !plan.open
    if (plan.open) plan.querySelector('summary')?.focus()
    else game.playArea?.querySelector('canvas')?.focus()
  }

  function escapePlay(event: KeyboardEvent) {
    if (document.querySelector('dialog[open]') || document.pointerLockElement) return
    event.preventDefault()
    if (game.fieldPanel?.cancelInteraction()) return
    if (game.playArea?.querySelector('.map-panel[open]')) toggleMap()
    else openMenu()
  }

  function shortcuts(event: KeyboardEvent) {
    if (!game.exploring || ignoreGameKey(event)) return
    const key = event.key.toLowerCase()
    if (key === 'escape') return escapePlay(event)
    if (isEditing(event.target) || (!game.bookOpen && document.querySelector('dialog[open]')))
      return
    if (key === 'b') {
      event.preventDefault()
      if (game.bookOpen) game.bookOpen = false
      else openBook()
    } else if (key === 'm') {
      event.preventDefault()
      toggleMap()
    }
  }

  function travel(arrival: Point) {
    game.fieldOpen = false
    if (game.sector) void leaveSector()
    const target = safeArrival(arrival, game.expedition.bridgeOpen)
    if (game.scene) game.scene.relocateWithCard(target)
    else move(target)
    visit(game.book, closestCity(arrival)?.id)
  }
  function leaveByCard(preserveSector = false) {
    game.book.outside = true
    game.book.contact = undefined
    game.book.guards.eye = false
    game.book.hex = undefined
    game.book.luck = undefined
    if (game.sector && !preserveSector) void leaveSector()
  }

  const { visitSector, leaveSector, recordVillageDeparture, openSector } = game
  function restart() {
    if (game.sector) void leaveSector()
    game.expedition = startExpedition()
    game.selection = game.defaultCharacter.id
    game.notice = ''
    game.cardMessage = ''
    game.bookOpen = game.fieldOpen = false
    game.cardCue = undefined
    void showExploration(false)
  }
</script>

<GameMetadata />
<svelte:head>
  <meta name="theme-color" content="#111a1b" />
</svelte:head>
<svelte:window onkeydown={shortcuts} />
<BookDrawer
  bind:this={game.drawer}
  bind:open={game.bookOpen}
  bind:worldQuiz={game.worldQuiz}
  book={game.book}
  context={spellContext}
  locate={openSector}
  message={game.cardMessage}
  report={reportCard}
  heal={() => game.scene?.healPlayer() ?? false}
/>
{#snippet siteCardActivities()}
  {#if game.liveSite || (!game.sector && !game.room && hasRoadOffers(game.book, game.expedition.position, game.clock))}
    <CardActivities
      book={game.book}
      character={game.selection}
      site={game.liveSite ?? 'route'}
      position={game.expedition.position}
      city={game.activeCity}
      now={game.clock}
      stage={game.stage}
      report={reportCard}
      {openBook}
      close={() => (game.fieldOpen = false)}
      leave={leaveByCard}
      startGenthru={() => game.scene?.startGenthru() ?? 'Rejoins la clairière en 3D.'}
      startRazor={(request) =>
        game.scene?.startRazor(request, () => (game.fieldOpen = false)) ?? false}
    />
  {/if}
{/snippet}
{#snippet fieldControls()}
  <FieldControls
    bind:this={game.fieldPanel}
    bind:open={game.fieldOpen}
    context={spellContext}
    report={reportCard}
    nearby={game.nearArtifact}
    message={game.cardMessage}
    activities={game.liveSite ||
    (!game.sector && !game.room && hasRoadOffers(game.book, game.expedition.position, game.clock))
      ? siteCardActivities
      : undefined}
    heal={() => game.scene?.healPlayer() ?? false}
  />
{/snippet}
<main class="game-shell" class:playing={game.exploring} aria-busy={!game.ready}>
  {#if game.exploring}
    <h1 class="game-title" bind:this={game.title} tabindex="-1">Greed Island</h1>
    <ExpeditionHeader
      location={game.book.outside ? 'Hors de Greed Island' : game.locationName}
      region={game.region}
      heading={!game.sector && !game.book.outside ? Math.PI - game.heading : undefined}
      route={game.route}
      pending={game.book.pending.length}
      onPause={() => openMenu()}
      onMap={toggleMap}
      onBook={openBook}
      onStory={() => openMenu('journal')}
    >
      <a class="expedition-duo-link" href={`${base}/duo`}>À deux</a>
      {#if !game.book.outside && !game.sector}
        <IslandSound
          bind:this={game.sound}
          position={game.expedition.position}
          heading={game.heading}
          playArea={game.playArea}
        />
      {/if}
    </ExpeditionHeader>
    <GameMenu
      bind:open={game.paused}
      initial={game.menuInitial}
      onCharacter={() => showExploration(false)}
      onRestart={restart}
      onBook={openBook}
      resumeFocus={() => game.playArea?.querySelector('canvas')?.focus()}
    >
      {#snippet journal()}
        <section class="story-objective" aria-label="Histoire principale">
          <h3>{game.story.title}</h3>
          <p>{game.story.instruction}</p>
          {#if game.story.competition}
            <button class="world-button" onclick={openCompetition}>Ouvrir Compétition</button>
          {:else if game.storyWaypoint && !game.book.outside && game.story.site !== game.liveSite && !game.sector && !game.destination && !game.cardSite}
            <p>La boussole indique le lieu de cette étape.</p>
          {/if}
        </section>
        {#if !game.sector}<p>{describePlace(game.nearby, game.expedition)}</p>{/if}
        <ExpeditionCollection
          expedition={game.expedition}
          feedback={game.feedback}
          onOpenBook={() => {
            game.paused = false
            openBook()
          }}
        />
      {/snippet}
      {#snippet map()}
        {#if game.sector}<a
            class="world-button"
            href="./cartographie/secteurs.html?lieu={game.sector.id}"
            target="_blank"
            rel="noreferrer">Plan · {game.sector.name}</a
          >{/if}
      {/snippet}
    </GameMenu>
    {#if !game.fieldOpen}
      <WorldNotices
        message={game.cardMessage}
        warning={game.notice}
        bind:site={game.cardSite}
        onClear={() => delete game.book.field.fields['repère-sort']}
      />
    {/if}
  {/if}
  {#if game.book.outside && game.exploring && !((game.cardCue?.spell?.exits || game.cardCue?.id === '266') && game.clock < (game.cardCue?.wallAt ?? 0) + 1450)}
    <section class="collection outside-screen" aria-label="Hors de Greed Island">
      <h2>Hors de Greed Island</h2>
      <p>Ton classeur est sauvegardé. Reviens par la console pour reprendre l’expédition.</p>
      <RewardCase book={game.book} report={reportCard} />
      <button
        class="restart"
        onclick={() => {
          game.book.outside = false
          travel(game.departure)
          reportCard('Retour à Shiso.')
        }}>Reprendre depuis Shiso</button
      >
    </section>
  {:else if game.exploring && game.sector}
    {#key game.sector.id}
      <SectorSession
        bind:this={game.sectorView}
        entry={game.sector}
        character={game.character}
        bookOpen={game.bookOpen || game.fieldOpen || game.paused || game.book.outside}
        {fieldControls}
        cardCue={game.cardCue}
        book={game.book}
        onArtifactUse={useArtifact}
        onArtifact={(artifact) => (game.sectorArtifact = artifact)}
        onChoose={openSector}
        onLeave={leaveSector}
      />
    {/key}
  {:else if game.exploring}
    <section class="island-panel" aria-label="Exploration de l’île" bind:this={game.playArea}>
      <IslandScene
        duelMessage={game.duelMessage}
        bind:this={game.scene}
        bookOpen={game.bookOpen || game.fieldOpen || game.paused || game.book.outside}
        {fieldControls}
        cardCue={game.cardCue}
        bind:nearArtifact={game.islandArtifact}
        onArtifactUse={useArtifact}
        character={game.character}
        expedition={game.expedition}
        destination={game.destination}
        onDestinationRead={() => (game.destination = undefined)}
        action={game.action}
        effect={game.feedback}
        bind:heading={game.heading}
        onFootstep={(contact) => game.sound?.footstep(contact)}
        onNenSong={() => game.sound?.playCue('nen-song', () => {})}
        onMove={move}
        onInteract={interact}
        onBlocked={(message) => (game.notice = message)}
        onSector={openSector}
      />
    </section>
  {:else}
    <a class="expedition-duo-link" href={`${base}/duo`}>Expédition à deux</a>
    <CharacterMenu
      bind:title={game.title}
      bind:selection={game.selection}
      character={game.character}
      field={game.expedition.book.field}
      resume={game.hasProgress}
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
