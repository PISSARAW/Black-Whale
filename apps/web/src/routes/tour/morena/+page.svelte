<script lang="ts">
  import { morenaCard } from '$lib/seo/morenaCard'
  import ModeCommand from '$lib/components/game/ModeCommand.svelte'
  import { ModeNenState } from '$lib/nen/modeState.svelte'
  import { onDestroy, onMount } from 'svelte'
  import Seo from '$lib/components/Seo.svelte'
  import Recommendations from '$lib/cinema/Recommendations.svelte'
  import TourScene from '$lib/components/tour/TourScene.svelte'
  import MorenaSceneOverlay from '$lib/components/tour/MorenaSceneOverlay.svelte'
  import { breadcrumbSchema } from '$lib/seo/schema'
  import { page } from '$app/stores'
  import { link, locale, t } from '$lib/i18n'
  import { emperorTimeLifeHours } from '$lib/nen/hatsuState'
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
    advanceMorenaEmperorTime,
    morenaLifeScorch,
    syncMorenaHatsuGate,
  } from '$lib/tour/morenaHatsuAdapter'
  import { MorenaSession } from '$lib/tour/morenaSession.svelte'
  import { readMorenaSave, writeMorenaSave } from '$lib/tour/morenaPersistence'

  import MorenaPanel from './MorenaPanel.svelte'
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
  const incomingChallenge = $derived(decodeMorenaChallenge($page.url.searchParams.get('challenge')))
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

  const screen = new Fullscreen()
  const immersive = $derived(screen.immersive)
  let panelOpen = $state(true)

  let engaged = $state(false)

  $effect(() => screen.watch())

  const toggleFullscreen = () => void screen.toggle()

  function editing(target: EventTarget | null) {
    return (
      target instanceof HTMLElement &&
      (target.isContentEditable || target.closest('input,textarea,select') !== null)
    )
  }
  function canLeaveImmersive() {
    return immersive && !screen.native && !engaged
  }
  function onWindowKeydown(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey) return
    const key = event.key.toLowerCase()
    if (key !== 'v' && key !== 'escape') return
    if (key === 'escape' && !canLeaveImmersive()) return
    if (editing(event.target)) return
    event.preventDefault()
    toggleFullscreen()
  }

  // Leaving the table leaves full screen with it.
  onDestroy(() => screen.leave())

  const seat = { at: GUEST_AT, heading: facing, eye: SEATED_EYE }

  const table = $derived(tableauOf(game, floor))

  const feed = $derived(eyeFeed(game, floor))

  const record = $derived(owlFilm(game, floor))

  const tint = $derived(game.forced.length ? REWIND_BLUE : null)
  const nameOfCard = (card: AnswerCard) => copy.cards[card].name
  const hatsu = $derived(adaptMorenaHatsu(game, $locale))
  const keyed = $derived(hatsu.keyed)
  const hands = $derived(hatsu.hands)
  function cast(
    _spaceId?: string | null,
    _solidId?: string | null,
    hand?: 'first' | 'second' | 'third',
  ) {
    const seat = keyed[hand === 'second' ? 1 : 0]
    if (!seat || seat.usedUp) return
    session.dispatch({ kind: 'play-technique', page: seat.page })
  }

  // ── The same game, played with the hands ───────

  let aimedExtra = $state<string | null>(null)
  const pointedAt = $derived<TableGesture | null>(
    aimedExtra ? (gesturesAt(game)[aimedExtra] ?? null) : null,
  )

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

  const burning = $derived(
    view === 'table' && game.phase !== 'over' && spentOn(game, 'scarlet') !== null,
  )

  const scorch = $derived(morenaLifeScorch($emperorTimeLifeHours))

  $effect(() => {
    if (!burning) return
    const clock = setInterval(() => {
      session.replaceGame(advanceMorenaEmperorTime(session.game))
      session.setEmperorTimeLifeHours($emperorTimeLifeHours)
    }, 1000)
    return () => clearInterval(clock)
  })

  $effect(() => {
    return syncMorenaHatsuGate(view === 'table' && game.phase !== 'over', copy.hatsu.sealed)
  })

  const lastAsked = $derived(game.asked.length ? game.asked[game.asked.length - 1] : null)
  function announceBeat(beat: (typeof game.log)[number]) {
    if (beat.kind === 'offered') return copy.announcements.offer
    if (beat.kind === 'declined') return copy.announcements.declined
    if (beat.kind === 'recovered') return copy.announcements.recovered(nameOfCard(beat.card))
    if (beat.kind === 'settled') return copy.announcements.settled(nameOfCard(beat.card))
    if (beat.kind === 'narrowed') return copy.announcements.narrowed
    return copy.announcements.updated
  }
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
    return announceBeat(beat)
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

      <MorenaPanel
        {session}
        {incomingChallenge}
        {hatsu}
        keyboardActive={!immersive || panelOpen}
        onCast={(hand) => cast(null, null, hand)}
      />
    </section>
  </div>
</div>
