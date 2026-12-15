<script lang="ts">
  import { morenaCard } from '$lib/seo/morenaCard'
  import ModeCommand from '$lib/components/game/ModeCommand.svelte'
  import { ModeNenState } from '$lib/nen/modeState.svelte'
  /**
   * Morena's game: the one room of the walk you sit down in.
   *
   * The walk is a walk, and this is the exception the ship earns — ch. 407-410
   * is two people at a table and twelve cards, and there is nothing to see in it
   * that walking past would show you. So the same engine draws the same deck
   * from the same blueprint, the visitor is put in the chair the chapters put
   * Borksen in, and the legs stop answering.
   *
   * The rules live in `$lib/tour/morena` and are pure: one session holds the game
   * and hands it to two consumers — the DOM, which is where the cards are
   * legible, and `TourScene`, which lays the same cards on the table in front
   * of you. Nothing about the negotiation is decided here.
   *
   * The technique the visitor sits down with is the one they are already
   * carrying in the site-wide Nen dock, exactly as in `/tour`: there is no
   * second roster to keep in step, and picking an aura up before walking in
   * here is the whole gesture.
   */
  import { onDestroy, onMount } from 'svelte'
  import Seo from '$lib/components/Seo.svelte'
  import Recommendations from '$lib/cinema/Recommendations.svelte'
  import TourScene from '$lib/components/tour/TourScene.svelte'
  import MorenaPiles from '$lib/components/tour/MorenaPiles.svelte'
  import MorenaSetupPanel from '$lib/components/tour/MorenaSetupPanel.svelte'
  import MorenaSceneOverlay from '$lib/components/tour/MorenaSceneOverlay.svelte'
  import MorenaGameStatus from '$lib/components/tour/MorenaGameStatus.svelte'
  import MorenaPhaseActions from '$lib/components/tour/MorenaPhaseActions.svelte'
  import MorenaVerdictPanel from '$lib/components/tour/MorenaVerdictPanel.svelte'
  import MorenaChallengeCard from '$lib/components/tour/MorenaChallengeCard.svelte'
  import MorenaHatsuSeats from '$lib/components/tour/MorenaHatsuSeats.svelte'
  import MorenaLabPanel from '$lib/components/tour/MorenaLabPanel.svelte'
  import MorenaTranscript from '$lib/components/tour/MorenaTranscript.svelte'
  import MorenaQuestionDossier from '$lib/components/tour/MorenaQuestionDossier.svelte'
  import MorenaEpilogue from '$lib/components/tour/MorenaEpilogue.svelte'
  import ContagionDashboard from '$lib/nen/ContagionDashboard.svelte'
  import AbilityActionWheel from '$lib/nen/AbilityActionWheel.svelte'
  import NenWhyPanel from '$lib/nen/NenWhyPanel.svelte'
  import { presentationFor } from '$lib/nen/abilityPresentation'
  import { breadcrumbSchema } from '$lib/seo/schema'
  import { page } from '$app/stores'
  import { link, locale, t } from '$lib/i18n'
  import { emperorTimeLifeHours } from '$lib/nen/hatsuState'
  import { activeHatsu } from '$lib/nen/hatsuState'
  import { hatsuById } from '$lib/nen/hatsuRegistry'
  import { localizeHatsu } from '$lib/i18n/hatsu'
  import { sitsAtTheTable } from '$lib/tour/morena'
  import { floorOf, theShip } from '$lib/tour/blueprint'
  import { Fullscreen } from '$lib/tour/fullscreen.svelte'
  import {
    DEALER_AT,
    GUEST_AT,
    HIDEOUT_OFFICE,
    HIDEOUT_TIER,
    SEATED_EYE,
    eyeFeed,
    REWIND_BLUE,
    owlFilm,
    spentOn,
    tableauOf,
    type AnswerCard,
  } from '$lib/tour/morena'
  import { commandForGesture, gesturesAt, type TableGesture } from '$lib/tour/morenaHands'
  import { decodeMorenaChallenge } from '$lib/tour/morenaChallenge'
  import {
    adaptMorenaHatsu,
    activateMorenaLabHatsu,
    advanceMorenaEmperorTime,
    morenaLabLoadout,
    morenaLabTechniques,
    morenaDockLoadout,
    morenaLifeScorch,
    syncMorenaHatsuGate,
  } from '$lib/tour/morenaHatsuAdapter'
  import { MorenaSession } from '$lib/tour/morenaSession.svelte'
  import { readMorenaSave, writeMorenaSave } from '$lib/tour/morenaPersistence'
  import { reducedMotion } from '$lib/tour/comfort'
  import { contagionSurfaceAdapter, type ContagionSurfaceCommand } from '$lib/tour/contagionSurface'

  const ship = theShip()
  const modeNen = new ModeNenState()
  const french = $derived($locale === 'fr')
  const copy = $derived($t.tour.morena)

  const office = ship.spaces.get(HIDEOUT_OFFICE)!
  const hideout = ship.plans.get(HIDEOUT_TIER)!
  /** Every `y` in the walk is metres above the keel, and the table's is this. */
  const floor = floorOf(office, hideout.tier)

  /**
   * Which way the chair faces.
   *
   * A camera at yaw looks along `(-sin, -cos)`, so facing the dealer across a
   * table laid out along `z` is a matter of which side of her the guest sits:
   * she is at the lower `z`, so the guest looks along `-z`, which is yaw zero.
   */
  const facing = Math.atan2(-(DEALER_AT[0] - GUEST_AT[0]), -(DEALER_AT[1] - GUEST_AT[1]))

  const session = new MorenaSession()
  const view = $derived(session.view)
  const game = $derived(session.game)
  const choice = $derived(session.choice)
  const incomingChallenge = $derived(decodeMorenaChallenge($page.url.searchParams.get('challenge')))
  const challengeWaiting = $derived(session.challengeWaiting)
  const currentChallengeSeed = $derived(session.currentChallengeSeed)
  const previousChallengeStreak = $derived(session.previousChallengeStreak)
  const labTechniques = $derived(morenaLabTechniques($locale))
  const dockHatsu = $derived($activeHatsu ? localizeHatsu($activeHatsu, $locale) : null)
  const dockHatsuFits = $derived(Boolean($activeHatsu && sitsAtTheTable($activeHatsu.kind)))
  const contagionProfile = hatsuById('contagion')!
  const contagionNamed = $derived(localizeHatsu(contagionProfile, $locale))
  const contagionPresentation = presentationFor('contagion')
  let selectedContagionActionId = $state<string | null>('open-game')
  const selectedContagionAction = $derived(
    contagionPresentation?.actions.find(({ entry }) => entry.id === selectedContagionActionId) ??
      contagionPresentation?.actions.find(({ entry }) => entry.visibility === 'available') ??
      null,
  )

  $effect(() => {
    if (!contagionPresentation) return
    if (contagionPresentation.actions.some(({ entry }) => entry.id === selectedContagionActionId))
      return
    selectedContagionActionId =
      contagionPresentation.actions.find(({ entry }) => entry.visibility === 'available')?.entry
        .id ?? null
  })

  $effect(() => {
    session.setChallenge(incomingChallenge)
  })

  onMount(() => {
    session.hydrate(readMorenaSave())
    emperorTimeLifeHours.update((hours) => Math.max(hours, session.emperorTimeLifeHours))
    session.onChange = () => writeMorenaSave(session.snapshot())
    return () => {
      session.onChange = null
    }
  })

  let tierId = $state(HIDEOUT_TIER)

  // ── The table at the size of the screen ────────
  /**
   * Full screen here is the same bargain the walk makes, for the opposite
   * reason: on the walk the panel is what you steer with, and at the table it
   * is where the cards are legible. So the screen takes both — the room on the
   * left, the hand on the right — and the hand folds away when you want to look
   * across the table at her instead. It is the one page of the archive where
   * the panel, not the scene, is the thing you came for; it is also the one
   * that is a game, and a game is played at the size of the screen.
   */
  const screen = new Fullscreen()
  const immersive = $derived(screen.immersive)
  let panelOpen = $state(true)
  /**
   * Whether the table has the pointer.
   *
   * Looking around the room takes the mouse, and the cards are played with it —
   * so at this table, unlike on the walk, giving the pointer back is a move in
   * the game and not an aside. Tab is the scene's own way of handing it back;
   * the hint below says so, because Esc would take the screen with it.
   */
  let engaged = $state(false)

  $effect(() => screen.watch())

  const toggleFullscreen = () => void screen.toggle()

  /**
   * V gives the table the screen, and Esc gives it back — but only where
   * nothing else has a claim on Esc: in native full screen the browser answers
   * it first, an engaged pointer answers it with "let go of my mouse", and
   * either way a keystroke aimed at a radio or a field is not aimed at us.
   */
  function onWindowKeydown(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey) return
    const key = event.key.toLowerCase()
    if (key !== 'v' && key !== 'escape') return
    if (key === 'escape' && !(immersive && !screen.native && !engaged)) return
    const target = event.target
    if (
      target instanceof HTMLElement &&
      (target.isContentEditable || target.closest('input, textarea, select') !== null)
    ) {
      return
    }
    event.preventDefault()
    toggleFullscreen()
  }

  // Leaving the table leaves full screen with it.
  onDestroy(() => screen.leave())

  /**
   * The seat.
   *
   * Held rather than derived so it is one object for the whole visit: the scene
   * sits the visitor down whenever this changes identity, and a chair that was
   * rebuilt every render would put them back in it on every keystroke.
   */
  const seat = { at: GUEST_AT, heading: facing, eye: SEATED_EYE }

  const table = $derived(tableauOf(game, floor))
  /**
   * What Little Eye is sending back, or nothing if there is no eye here.
   *
   * The insect was in the room from the first commit and the picture it was
   * taking was not: the descent onto her fan read as a fly landing. The walk
   * has always inset the feed in the corner when the sphere is sent into a room
   * — this is the same inset, a metre away instead of a deck.
   */
  const feed = $derived(eyeFeed(game, floor))
  /**
   * And what the owl already filmed, which is the other corner.
   *
   * Two techniques read her hand from a camera and they are not the same
   * gesture: Little Eye is flown in and watched live, Secret Window was stuck
   * to the bulkhead before anyone sat down and is *reviewed*. So one is a feed
   * in the top corner and the other is a recording in the bottom one — the same
   * two corners the walk has always used for the same two things.
   */
  const record = $derived(owlFilm(game, floor))
  /** Her fan as that recording has it, which is not her fan as it is now. */
  /**
   * The colour the room is standing in, and why.
   *
   * One technique changes the light rather than the table: while Morena still
   * owes the ten seconds back, everybody in this room but the guest is living
   * a stretch that has already been decided, and the room says so by not being
   * its own colour. `null` the moment she is choosing again.
   */
  const tint = $derived(game.forced.length ? REWIND_BLUE : null)
  /** Which quatrain the beast wrote, or nothing while it has written none. */

  const nameOfCard = (card: AnswerCard) => copy.cards[card].name

  /**
   * The aura in hand, as the table sees it.
   *
   * Two questions, and they are different ones: what the dock is holding, and
   * whether that has anything to say to twelve cards. Most techniques do not —
   * a punch is a punch and this is a card game — and saying so plainly is part
   * of what the page is for.
   */
  const hatsu = $derived(adaptMorenaHatsu(game, $locale))
  const seats = $derived(hatsu.seats)
  const keyed = $derived(hatsu.keyed)
  const hands = $derived(hatsu.hands)
  const knowsInfection = $derived(session.discoveredQuestions.includes('if-yes'))

  function dealCanonical() {
    session.setCheats(true)
    session.deal(morenaDockLoadout(), 'canonical')
  }

  function dealLab() {
    activateMorenaLabHatsu(session.labHatsuId)
    session.setCheats(!session.labClean)
    session.deal(morenaLabLoadout(session.labHatsuId), 'lab')
  }

  /**
   * Play a page, which for everybody but Chrollo is *the* page.
   *
   * F is the first and R is the second, the same two keys the walk gives the
   * book — and the scene reports which was pressed without knowing what it
   * means, so this is where the ribbon is read.
   */
  function cast(
    _spaceId?: string | null,
    _solidId?: string | null,
    hand?: 'first' | 'second' | 'third',
  ) {
    const seat = keyed[hand === 'second' ? 1 : 0]
    if (!seat || seat.usedUp) return
    session.dispatch({ kind: 'play-technique', page: seat.page })
  }

  function walkOut() {
    session.dispatch({ kind: 'leave' })
  }

  const contagionAdapter = $derived(
    contagionPresentation
      ? contagionSurfaceAdapter({
          presentation: contagionPresentation,
          name: contagionNamed.name,
          owner: contagionNamed.owner,
          reducedMotion: $reducedMotion,
          state: {
            view,
            game,
            progress: session.progress,
            choice,
            techniquePage: keyed.find((seat) => !seat.usedUp)?.page ?? null,
          },
          reasons: $t.abilities.surface,
          execute: (command: ContagionSurfaceCommand) => {
            if (command.kind === 'open-game') {
              dealCanonical()
              return
            }
            if (command.kind === 'game') {
              session.dispatch(command.command)
              return
            }
            if (command.kind === 'witness-murder') {
              session.observeMurder()
              return
            }
            session.showMenu()
          },
        })
      : null,
  )
  const contagionModel = $derived(
    contagionPresentation && selectedContagionAction && contagionAdapter
      ? contagionAdapter.modelFor(contagionPresentation, selectedContagionAction.entry.id)
      : null,
  )

  // ── The same game, played with the hands ───────
  /**
   * The card the visitor is looking at, and what taking it would do.
   *
   * The panel is a complete way to play this game and stays one: there is a
   * button for every move, and a reader who never touches the room can play a
   * whole hand with them. This is the other pair of hands — the cards are lying
   * on a table a metre away, and pointing at one and clicking is the move it
   * already is. Nothing here is a rule; `morenaHands` says which card is which
   * gesture, and the reducer in the ability module plays it.
   */
  let aimedExtra = $state<string | null>(null)
  const pointedAt = $derived<TableGesture | null>(
    aimedExtra ? (gesturesAt(game)[aimedExtra] ?? null) : null,
  )

  /** What the room says the pointed card would do, in the reader's language. */
  const pointedLabel = $derived.by(() => {
    const gesture = pointedAt
    if (!gesture) return null
    if (gesture.kind === 'ask') return copy.reach.ask(copy.questions[gesture.question].title)
    if (gesture.kind === 'kiss') return copy.reach.kiss(nameOfCard(gesture.card))
    if (gesture.kind === 'decline') return copy.reach.decline
    if (gesture.kind === 'point') return copy.reach.point(nameOfCard(gesture.side))
    if (gesture.kind === 'reach') return copy.reach.reachFor(nameOfCard(gesture.card))
    return copy.reach.play(nameOfCard(gesture.card))
  })

  /**
   * Take hold of a card.
   *
   * The gesture is looked up again rather than read off `pointedAt`: a click is
   * a frame or two behind the ray that found the card, and the only honest
   * answer to "what does this card do" is the one the game gives at the moment
   * the hand closes on it. A card that stopped being a move in between is not
   * one, and the reducer would refuse it in any case.
   */
  function takeHold(id: string) {
    const gesture = gesturesAt(game)[id]
    if (!gesture) return
    session.dispatch(commandForGesture(gesture))
  }

  function playPointedCard() {
    if (view === 'table' && aimedExtra) takeHold(aimedExtra)
  }

  const castable = $derived(
    view === 'table' && game.phase !== 'over' && keyed.some((seat) => !seat.usedUp),
  )

  // Nothing is pointed at from the menu, and a card left lifted by a hand that
  // ended would be a card waiting to be played in a game that is over.
  $effect(() => {
    if (view !== 'table') aimedExtra = null
  })

  // ── Emperor Time, which is the only seat with a clock ──
  /**
   * How much life a second at this table costs, in hours.
   *
   * The walk spends an hour a second, which is the ability's own rate and the
   * right one for somebody crossing rooms. A negotiation is not crossing a
   * room: Kurapika's eyes are open for the whole of it, and the canon price of
   * that is the thing this seat exists to say — a hand of seven questions is
   * paid for in years, not in afternoons. So the table runs the same clock at
   * two days a second, which is what makes the bill arrive inside a hand
   * rather than inside an evening.
   *
   * The counter itself is the site's, not the table's: it is the visitor's own
   * year, they may have spent some of it walking the ship, and a page that kept
   * its own would let them spend it twice.
   */
  /** Whether the eyes are open at this table, which is what starts the clock. */
  const burning = $derived(
    view === 'table' && game.phase !== 'over' && spentOn(game, 'scarlet') !== null,
  )
  /** How far through the year the visitor is, from nothing to all of it. */
  const scorch = $derived(morenaLifeScorch($emperorTimeLifeHours))

  $effect(() => {
    if (!burning) return
    const clock = setInterval(() => {
      session.replaceGame(advanceMorenaEmperorTime(session.game))
      session.setEmperorTimeLifeHours($emperorTimeLifeHours)
    }, 1000)
    return () => clearInterval(clock)
  })

  /**
   * The dock, while a hand is live.
   *
   * Sitting down is a commitment, and the menu is where it is made: it names
   * what you are carrying and says plainly whether it has a seat. Once the
   * cards are dealt, going shopping is not one of the moves — so the dock
   * stops offering the seventy techniques that would do nothing here, and says
   * why. The one already in hand is untouched: walking into a room does not
   * take an aura off anybody, it only stops them picking up a new one.
   *
   * The gate is lifted the moment the hand is over, so reading the verdict and
   * choosing a different technique for the next deal is one gesture again.
   */
  $effect(() => {
    return syncMorenaHatsuGate(view === 'table' && game.phase !== 'over', copy.hatsu.sealed)
  })

  /** What Morena said to the last question asked, for the panel's read-out. */
  const lastAsked = $derived(game.asked.length ? game.asked[game.asked.length - 1] : null)
  /** The answer card removed during that exchange, shown beside Morena's reply. */
  const lastRemoved = $derived.by(() => {
    for (let index = game.log.length - 1; index >= 0; index -= 1) {
      const beat = game.log[index]
      if (beat.kind === 'taken') return beat.card
    }
    return null
  })
  /** The complete turn result, announced without requiring the WebGL table. */
  const liveAnnouncement = $derived.by(() => {
    if (view !== 'table') return ''
    if (game.verdict) return copy.announcements.verdict(copy.verdicts[game.verdict].title)

    const beat = game.log[game.log.length - 1]
    if (!beat || beat.kind === 'marked') return copy.announcements.started
    if (beat.kind === 'taken' && lastAsked) {
      return copy.announcements.turn(
        copy.questions[lastAsked].title,
        copy.questions[lastAsked].morena,
        nameOfCard(beat.card),
      )
    }
    if (beat.kind === 'offered') return copy.announcements.offer
    if (beat.kind === 'declined') return copy.announcements.declined
    if (beat.kind === 'recovered') return copy.announcements.recovered(nameOfCard(beat.card))
    if (beat.kind === 'settled') return copy.announcements.settled(nameOfCard(beat.card))
    if (beat.kind === 'narrowed') return copy.announcements.narrowed
    return copy.announcements.updated
  })
</script>

<Seo
  card={morenaCard(incomingChallenge)}
  title={copy.seoTitle}
  description={copy.seoDescription}
  jsonLd={breadcrumbSchema([
    { name: $t.common.home, path: $link('/') },
    { name: $t.nav.virtualTour, path: $link('/tour') },
    { name: copy.breadcrumb, path: $link('/tour/morena') },
  ])}
/>

<svelte:window onkeydown={onWindowKeydown} />

<p
  class="sr-only"
  role="status"
  aria-live="polite"
  aria-atomic="true"
  data-testid="morena-announcement"
>
  {liveAnnouncement}
</p>

<div class="mx-auto max-w-[1600px] px-4 py-8 sm:px-8" data-hatsu-pass>
  <header class="archive-page-heading mb-6">
    <p class="text-xs uppercase tracking-widest text-[#FFD700]/70">
      <a class="hover:text-[#FFD700]" href={$link('/tour')}>{$t.nav.virtualTour}</a>
      <span class="px-1 text-[#FFFFF0]/30">/</span>
      {copy.breadcrumb}
    </p>
    <h1 class="mt-2 text-3xl font-bold tracking-tight text-[#FFFFF0] sm:text-4xl">{copy.title}</h1>
    <p class="mt-2 hidden max-w-3xl text-sm leading-relaxed text-[#FFFFF0]/70 sm:block">
      {copy.intro}
    </p>
    <Recommendations target="/tour/morena" />
  </header>
  <!-- Full screen is this grid over everything else rather than the canvas
       alone: a table with no hand beside it is a room with a chair in it, and
       the game would be somewhere behind the screen it just took. -->
  <div
    class="grid {immersive
      ? // Over the archive's own sticky header (80) and under its Nen dock
        // (100): the aura is picked up outside the route, and full screen must
        // not be where it cannot be reached.
        `fixed inset-0 z-[90] h-[100dvh] w-screen overflow-hidden bg-[#0b0b0d] ${
          panelOpen ? 'grid-cols-[1fr_min(26rem,55vw)]' : 'grid-cols-1'
        }`
      : 'gap-4 lg:grid-cols-[1fr_380px]'}"
  >
    <!-- The room, drawn by the walk's own engine off the walk's own blueprint. -->
    <section
      class="relative order-2 overflow-hidden lg:order-1 {immersive
        ? 'h-full min-h-0'
        : 'h-[36dvh] min-h-[260px] rounded-sm border border-[#333] lg:h-[65svh] lg:min-h-[360px]'}"
      data-testid="morena-scene"
    >
      <TourScene
        {ship}
        roomDetailMode="morena-game"
        bind:tierId
        bind:engaged
        seated={seat}
        extras={table}
        {feed}
        {record}
        {tint}
        {hands}
        bind:aimedExtra
        onPick={view === 'table' ? takeHold : undefined}
        onPhysicalNenAction={playPointedCard}
        modeKeyboard
        aiming={castable}
        onCast={cast}
        onHatsu={cast}
        nen={modeNen.value}
        onNenChange={modeNen.use}
        auraColour={hatsu.auraColor}
        castOnClick={false}
        touchLabels={{
          move: $t.tour.touch.move,
          cast: keyed.length === 1 ? copy.hatsu.effects[keyed[0].move.effect] : $t.tour.touch.cast,
        }}
        soundLabels={{ silence: $t.tour.sound.silence, restore: $t.tour.sound.restore }}
        loadingLabel={copy.loading}
        unsupportedLabel={copy.unsupported}
      />

      <!-- Emperor Time, which is the one seat you look through rather than at.
           The room goes scarlet the way the eyes do, and it goes further with
           every second the visitor sits there: what is being spent is not a
           resource, it is the year, and the only honest way to draw that is to
           put it over everything. The number is said as well as shown — a tint
           is a feeling and a year is a quantity, and this ability is the one
           whose whole argument is the quantity. -->
      <!-- The table, played with the hands.
           A reticle only while the pointer is held — with a cursor on the glass
           there is already a thing pointing at the card, and two would be one
           too many — and, above it, what the card under it would do. The line is
           the whole of the interface: it is the only thing that says a hand of
           cards a metre away is something you may reach for. -->
      <MorenaSceneOverlay
        tierName={french ? hideout.tier.nameFr : hideout.tier.name}
        officeName={french ? office.nameFr : office.name}
        {engaged}
        tableActive={view === 'table'}
        scarletActive={spentOn(game, 'scarlet') !== null}
        {scorch}
        {pointedLabel}
        phaseOver={game.phase === 'over'}
        {castable}
        castHints={keyed.map((seat) => ({
          id: seat.page,
          effect: copy.hatsu.effects[seat.move.effect],
          usedUp: seat.usedUp,
        }))}
        auraColor={hatsu.auraColor}
        {immersive}
        onFullscreen={toggleFullscreen}
      />
      {#if pointedLabel && view === 'table'}
        <div
          class="mode-hud absolute bottom-3 right-3 z-30 hidden pointer-coarse:block"
          data-tone="rose"
        >
          <ModeCommand label={pointedLabel} shortcut="F" primary onclick={playPointedCard} />
        </div>
      {/if}
    </section>

    <!-- The hand, once it is folded away: the table is still there to be looked
         at, and the cards are one press from coming back. -->
    {#if immersive && !panelOpen}
      <button
        type="button"
        onclick={() => (panelOpen = true)}
        aria-expanded="false"
        class="absolute right-0 top-1/2 z-30 -translate-y-1/2 rounded-l border border-r-0 border-[#333] bg-[#050505]/90 px-2 py-3 text-xs text-[#FFFFF0]/70 transition-colors hover:border-[#FFD700]/50 hover:text-[#FFFFF0]"
      >
        {$t.tour.fullscreen.showPanel}
      </button>
    {/if}

    <!-- The game, where the cards are legible. -->
    <section
      class="order-1 flex flex-col border-[#333] bg-[#0b0b0d] p-4 lg:order-2 {immersive
        ? `min-h-0 overflow-y-auto border-l ${panelOpen ? '' : 'hidden'}`
        : 'overflow-visible rounded-lg border'}"
      data-testid="morena-panel"
    >
      <!-- Folding the hand away is offered only where it buys something: full
           screen, where what it uncovers is the table itself. -->
      {#if immersive}
        <div class="sticky top-0 z-10 -m-4 mb-0 flex gap-1.5 bg-[#0b0b0d] p-4 pb-3">
          <button
            type="button"
            onclick={() => (panelOpen = false)}
            aria-expanded="true"
            class="rounded border border-[#333] px-2.5 py-1 text-xs text-[#FFFFF0]/70 transition-colors hover:border-[#FFD700]/50 hover:text-[#FFFFF0]"
          >
            {$t.tour.fullscreen.hidePanel}
          </button>
          <button
            type="button"
            onclick={toggleFullscreen}
            class="rounded border border-[#FFD700]/50 px-2.5 py-1 text-xs text-[#FFD700] transition-colors hover:bg-[#FFD700]/10"
          >
            {$t.tour.fullscreen.exit}
            <kbd class="ml-1 text-[10px] text-[#FFD700]/70">V</kbd>
          </button>
        </div>
      {/if}

      {#if contagionPresentation && selectedContagionAction && contagionAdapter}
        <details
          class="mb-4 rounded border border-[#d94f68]/30 bg-[#0b0b0d]"
          data-module-wheel="contagion"
        >
          <summary
            class="cursor-pointer list-none px-3 py-2 text-xs font-semibold uppercase tracking-widest text-[#d94f68] marker:hidden"
          >
            {contagionNamed.name} · {$t.abilities.actionWheel}
          </summary>
          <div class="grid gap-2 border-t border-[#d94f68]/20 p-3">
            <AbilityActionWheel
              presentation={contagionPresentation}
              selected={selectedContagionAction.entry.id}
              onSelect={(actionId) => (selectedContagionActionId = actionId)}
              availability={contagionAdapter.availability}
              onDispatch={(actionId) => contagionAdapter.dispatch(actionId)}
            />
            <NenWhyPanel
              plan={selectedContagionAction.plan}
              text={selectedContagionAction.text[$locale]}
              compact
            />
          </div>
        </details>
      {/if}

      {#if (view === 'menu' || view === 'rules') && challengeWaiting}
        <MorenaChallengeCard incoming={incomingChallenge} path={$link('/tour/morena')} />
      {/if}

      {#if view === 'menu'}
        {#if session.resumeAvailable && !challengeWaiting}
          <section
            class="mb-4 rounded border border-[#FFD700]/50 bg-[#171407] p-3"
            data-testid="morena-resume"
          >
            <h2 class="text-sm font-semibold text-[#FFD700]">{copy.menu.resumeTitle}</h2>
            <p class="mt-1 text-xs text-[#FFFFF0]/65">{copy.menu.resumeBody}</p>
            <div class="mt-3 flex flex-wrap gap-2">
              <button
                class="rounded bg-[#FFD700] px-3 py-2 text-xs font-semibold text-black"
                onclick={() => session.resume()}>{copy.menu.resume}</button
              >
              <button
                class="rounded border border-[#555] px-3 py-2 text-xs text-[#FFFFF0]"
                onclick={() => session.abandonResume()}>{copy.menu.abandonSave}</button
              >
            </div>
          </section>
        {/if}
        <MorenaSetupPanel
          mode="menu"
          onDeal={dealCanonical}
          onRules={() => session.showRules()}
          onBack={() => session.showMenu()}
        />
        {#if dockHatsu}
          <p
            class="mt-3 rounded border border-[#333] px-3 py-2 text-xs {dockHatsuFits
              ? 'text-[#8ecae6]'
              : 'text-[#FFFFF0]/50'}"
          >
            {dockHatsuFits
              ? copy.menu.carrying(dockHatsu.name)
              : copy.menu.incompatible(dockHatsu.name)}
          </p>
        {/if}
        {#if session.labUnlocked}
          <button
            type="button"
            data-testid="morena-open-lab"
            class="mt-3 w-full rounded border border-[#805ad5]/70 bg-[#140f20] px-4 py-3 text-sm font-semibold text-[#cbb6ff] transition hover:border-[#a78bfa] hover:bg-[#1d1530]"
            onclick={() => session.showLab()}
          >
            {copy.lab.open}
          </button>
        {/if}
        <MorenaQuestionDossier discovered={session.discoveredQuestions} />
        {#if session.progress.member}
          <MorenaEpilogue
            state={null}
            progress={session.progress}
            onWitness={() => session.observeMurder()}
            onLeave={() => session.leaveEpilogue()}
            onKill={(status) => session.recordKill(status)}
          />
        {/if}
      {:else if view === 'rules'}
        <MorenaSetupPanel
          mode="rules"
          onDeal={dealCanonical}
          onRules={() => session.showRules()}
          onBack={() => session.showMenu()}
        />
      {:else if view === 'lab'}
        <MorenaLabPanel
          techniques={labTechniques}
          selectedId={session.labHatsuId}
          clean={session.labClean}
          onSelect={(id) => session.selectLabHatsu(id)}
          onCleanChange={(clean) => session.setLabClean(clean)}
          onDeal={dealLab}
          onBack={() => session.showMenu()}
        />
      {:else}
        <MorenaGameStatus {game} {nameOfCard} />

        <!-- The room, ten seconds behind itself. Said while it is true and not
             a word afterwards: what the reader can see is that the light is
             wrong, and this is the sentence that names why. -->
        <!-- The quatrain, once the beast has written it. Printed as a poem and
             not as a read-out: the technique is cryptic verse, and a line
             saying "she marked the Back" would be the page playing the game
             for the reader. Kept for the rest of the hand, and after it — a
             prophecy that came true is still what was written. -->
        <!-- The owl's recording, which is the one thing at this table that does
             not go out of date because it is already out of date: seven cards
             as a bird on the bulkhead had them at the moment somebody thought
             to look. The ones spent since are still in it — that is what a
             recording is — and the corner of the room is showing the same
             footage as a picture. -->
        {#if lastAsked}
          <div
            class="mode-hud mode-hud-surface mt-3 p-3"
            data-tone="rose"
            data-testid="morena-turn-result"
          >
            <p class="mode-hud-label">
              {copy.askedLabel}
            </p>
            <p class="text-sm font-semibold text-[#FFFFF0]">{copy.questions[lastAsked].title}</p>
            <p class="mode-hud-label mt-2">
              {copy.answerLabel}
            </p>
            <p class="mt-1 text-sm italic leading-relaxed text-[#FFFFF0]/80">
              {copy.questions[lastAsked].morena}
            </p>
            {#if lastRemoved}
              <p class="mt-3 border-t border-[#3a2b33] pt-2 text-xs text-[#FFFFF0]/55">
                <span class="text-[#d94f68]">{copy.removedLabel}</span>
                {nameOfCard(lastRemoved)}
              </p>
            {/if}
          </div>
        {/if}

        {#if game.phase !== 'over'}
          {#if seats.length}
            <MorenaHatsuSeats
              {game}
              {seats}
              {keyed}
              auraColor={hatsu.auraColor}
              onCast={(hand) => cast(null, null, hand)}
            />
          {/if}
          <MorenaPhaseActions
            {game}
            {choice}
            {nameOfCard}
            onCommand={(command) => session.dispatch(command)}
            onChoice={(card) => session.choose(card)}
            {knowsInfection}
            keyboardActive={!immersive || panelOpen}
          />
          <div class="mt-4 border-t border-[#222] pt-3">
            <p class="text-[11px] leading-snug text-[#FFFFF0]/45">{copy.hatsu.leaveWarning}</p>
            <button
              class="mt-2 rounded border border-[#444] px-3 py-1.5 text-xs text-[#FFFFF0]/80 hover:border-[#ef3340]"
              onclick={walkOut}>{copy.hatsu.leave}</button
            >
          </div>
        {:else if game.verdict}
          <MorenaVerdictPanel
            {game}
            progress={session.progress}
            {knowsInfection}
            onAgain={() => session.replay()}
            onLeave={() => session.showMenu()}
            onLab={session.labUnlocked ? () => session.showLab() : undefined}
          />
          <MorenaEpilogue
            state={session.epilogue}
            progress={session.progress}
            onWitness={() => session.observeMurder()}
            onLeave={() => session.leaveEpilogue()}
            onKill={(status) => session.recordKill(status)}
          />
          <MorenaQuestionDossier discovered={session.discoveredQuestions} />
          <MorenaChallengeCard
            {game}
            seed={currentChallengeSeed}
            detectionSeed={session.currentDetectionSeed}
            previousStreak={previousChallengeStreak}
            path={$link('/tour/morena')}
          />
        {/if}

        <details
          class="mt-5 rounded border border-[#292929] bg-[#080808]"
          data-testid="morena-analysis"
        >
          <summary
            class="cursor-pointer list-none px-3 py-2 text-xs font-semibold text-[#FFFFF0]/65 marker:hidden hover:text-[#FFFFF0]"
          >
            {copy.analysis.title}
          </summary>
          <div class="border-t border-[#222] p-3">
            <p class="text-xs leading-relaxed text-[#FFFFF0]/45">{copy.analysis.hint}</p>

            <div class="mt-5 border-t border-[#222] pt-4">
              <MorenaPiles {game} {copy} />
            </div>

            <div class="mt-5">
              <ContagionDashboard
                {game}
                model={contagionModel ?? undefined}
                progress={session.progress}
                members={session.progress.member
                  ? [
                      {
                        memberId: session.progress.member.memberId,
                        label: session.progress.member.label,
                        level: session.progress.member.level,
                        kills: session.progress.member.kills,
                      },
                    ]
                  : []}
              />
            </div>

            <MorenaTranscript {game} {nameOfCard} />
          </div>
        </details>
      {/if}
    </section>
  </div>
</div>
