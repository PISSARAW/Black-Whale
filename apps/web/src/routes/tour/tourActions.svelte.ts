import { activeHatsu, activateHatsu } from '$lib/nen/hatsuState'
import { beginTourVision, reachLaplaceBody } from '$lib/tour/pageLaplace.svelte'
import { hatsuById, type HatsuInteractionKind } from '$lib/nen/hatsuRegistry'
import { localizeHatsu } from '$lib/i18n/hatsu'
import type { GalleryFakeCast } from '$lib/tour/galleryFake'
import {
  reachableGallerySolid,
  requiresAimedCast,
  aimedCastTarget,
  routeAimedCast,
} from '$lib/tour/pageCastRouting'
import { t } from '$lib/i18n'
import { locale } from '$lib/i18n'
import { reducedMotion } from '$lib/tour/comfort'
import { presentationFor, type AbilitySurfaceAdapter } from '$lib/nen/abilityPresentation'
import {
  tourAbilitySurfaceAdapter,
  tourSupportsAbility,
  type TourAbilityCommand,
} from '$lib/tour/abilitySurface'
import { hearTheRoom } from '$lib/tour/cast/hearing'
import { type CastHand } from '$lib/tour/pageCasting'
import { disturbTourProjection, type TourReport } from '$lib/tour/hatsu'
import { evolveTourSimulation } from '$lib/tour/simulation/state'

import { fromStore } from 'svelte/store'
import type { createTourPlay } from './tourPlay.svelte'
import type { createTourPeople } from './tourPeople.svelte'
export function createTourActions(
  tour: ReturnType<typeof createTourPlay>,
  people: ReturnType<typeof createTourPeople>,
) {
  const { ship, visit, readouts } = tour
  const words = fromStore(t)
  const activeProfile = fromStore(activeHatsu)
  const language = fromStore(locale)
  const calm = fromStore(reducedMotion)
  const cycleDouble = () => tour.hatsuSession.turn('guardian')
  const cycleEye = () => tour.hatsuSession.turn('scout')
  const cycleOwl = () => tour.hatsuSession.turn('surveillance')
  const turn = tour.hatsuSession.turn
  const release = tour.hatsuSession.release
  let galleryFakeCast = $state.raw<GalleryFakeCast | null>(null)
  let galleryFakeSequence = 0
  let completeGalleryFake: (() => TourReport | null) | null = null

  function startGalleryFake(solidId: string | null, cast: () => TourReport | null) {
    if (galleryFakeCast) return null
    const solid = reachableGallerySolid(ship, tour.world, {
      id: solidId,
      position: visit.position,
      spaceId: visit.currentSpace?.id ?? null,
    })
    if (!solid) return cast()
    tour.readouts.note = null
    completeGalleryFake = cast
    galleryFakeCast = { sequence: ++galleryFakeSequence, solidId: solid.id }
    return null
  }

  function finishGalleryFake(sequence: number, touched: boolean) {
    if (galleryFakeCast?.sequence !== sequence) return false
    const cast = completeGalleryFake
    completeGalleryFake = null
    if (touched) return cast?.()?.kind === 'copied'
    tour.report = { kind: 'copy-out-of-reach' }
    tour.show(tour.report)
    return false
  }
  function endGalleryFake(sequence: number) {
    if (galleryFakeCast?.sequence !== sequence) return
    galleryFakeCast = null
    completeGalleryFake = null
  }
  const canCast = () =>
    tour.hatsuSession.canUse(tour.activeKind) && (tour.activeKind !== 'future' || canStartLaplace())
  const castOn = (
    spaceId: string | null,
    solidId: string | null = null,
    hand: CastHand = 'first',
  ) => {
    if (!canCast()) return null
    if (kindAtHand(hand) === 'chain-bind') {
      const missed: TourReport = { kind: 'no-target' }
      tour.report = missed
      tour.show(missed)
      return missed
    }
    if (kindAtHand(hand) === 'clone')
      return startGalleryFake(solidId, () =>
        kindAtHand(hand) === 'clone' && tour.hatsuSession.canUse(tour.activeKind)
          ? tour.casting.castOn(spaceId, solidId, hand)
          : null,
      )
    const castReport = tour.casting.castOn(spaceId, solidId, hand)
    if (castReport?.kind === 'foreseen') startLaplace()
    return castReport
  }
  const castPage = (kind: HatsuInteractionKind) => {
    if (!tour.hatsuSession.canUse(kind)) return
    if (kind === 'clone') {
      const target = visit.aimedSolidAt?.id ?? null
      const profile = tour.technique?.id
      return startGalleryFake(target, () =>
        tour.technique?.id === profile && tour.hatsuSession.canUse(kind)
          ? tour.casting.castPage(kind, target)
          : null,
      )
    }
    if (kind === 'identity-swap' && reachBody(kind)) return
    tour.casting.castPage(kind)
  }
  const castHand = (hand: CastHand) => {
    if (!canCast()) return
    const aim = aimedCastTarget(visit.aimedAt, visit.aimedSolidAt)
    if (requiresAimedCast(tour.activeKind)) return castAt(aim.space, aim.solid, hand)
    if (tour.grimmelActive && tour.fireGrimmel) {
      tour.fireGrimmel()
      return
    }
    if (kindAtHand(hand) === 'clone') return castOn(aim.space, aim.solid, hand)
    if (kindAtHand(hand) === 'identity-swap' && reachBody('identity-swap')) return
    const castReport = tour.casting.castHand(hand)
    if (castReport?.kind === 'foreseen') startLaplace()
  }
  const canStartLaplace = () => tour.laplace.ready && tour.laplace.phase === 'idle'
  function startLaplace() {
    beginTourVision(
      tour.laplace,
      { hatsu: tour.hatsuSession, body: people.bodyView, cast: people.castView },
      {
        read: () => ({
          world: tour.world,
          simulation: tour.simulation,
          previousPressure: tour.previousPressure,
          concert: tour.concert,
          note: tour.readouts.note,
          exhibit: visit.exhibit,
          asking: visit.asking,
          activeMangaView: visit.activeMangaView,
          nextHand: tour.nextHand,
          grimmelPossession: tour.grimmelPossession,
        }),
        restore: (saved) => {
          tour.world = { ...saved.world, foreseen: null }
          tour.simulation = saved.simulation
          tour.previousPressure = saved.previousPressure
          tour.concert = saved.concert
          tour.readouts.note = saved.note
          visit.exhibit = saved.exhibit
          visit.asking = saved.asking
          visit.activeMangaView = saved.activeMangaView
          tour.nextHand = saved.nextHand
          tour.grimmelPossession = saved.grimmelPossession
          tour.flash = null
          tour.report = null
        },
        setVision: (active) => (tour.inVision = active),
      },
    )
  }
  const turnTheRibbon = tour.casting.turnRibbon
  const bookAction = $derived.by(() => {
    if (tour.openPages) return 'turn' as const
    if (tour.technique?.kind === 'devour' && tour.world.book.pages.length) return 'reopen' as const
    if (tour.technique?.kind === 'theft' && tour.world.book.pages.length > 1) return 'pin' as const
    return null
  })
  function useBookShortcut() {
    if (!bookAction || !tour.hatsuSession.canUse(tour.technique?.kind ?? null)) return
    if (bookAction === 'turn') return turnTheRibbon()
    const profile = hatsuById(bookAction === 'reopen' ? 'skill-hunter' : 'double-face')
    if (profile) activateHatsu(profile)
  }
  function hanzoContact() {
    const result = disturbTourProjection(tour.world)
    const destination = result?.travelTo && ship.spaces.get(result.travelTo)
    if (!result || !destination) return
    tour.updateWorld(result.world)
    tour.report = result.report
    tour.show(result.report)
    visit.goToSpace(destination, result.landing)
  }

  function arrived(spaceId: string | null) {
    tour.hatsuSession.arrived(spaceId)
    if (tour.simulation && spaceId)
      tour.simulation = evolveTourSimulation(tour.simulation, (draft) => {
        draft.player.spaceId = spaceId
      })
    // Walking out ends everything the walk was holding on anybody, and closes
    // the exchange with them: ADR-004 §2.3, kept by the mechanism rather than
    // by discipline.
    people.bodyView.release()
  }
  /**
   * A cast, offered to the body in front of you before it is offered to the room.
   *
   * The order is the gesture's own: a visitor with a technique up and a person
   * down the reticle meant the person. A technique that has nothing to say to
   * anybody falls straight through and does to the ship what it always did —
   * `reach` returns false for exactly that case, and for nobody being there.
   */
  const kindAtHand = (hand: CastHand) =>
    tour.openPages?.[hand === 'second' ? 1 : 0] ?? tour.technique?.kind

  const reachBody = (kind?: HatsuInteractionKind) =>
    reachLaplaceBody(tour.laplace, people.bodyView, {
      kind,
      technique: kind === 'identity-swap' ? hatsuById('convert-hands') : tour.technique,
    })
  const castAt = (spaceId: string | null, solidId?: string | null, hand: CastHand = 'first') => {
    if (!tour.hatsuSession.canUse(tour.activeKind)) return
    if (tour.grimmelActive && tour.fireGrimmel) return tour.fireGrimmel()
    const route = routeAimedCast({
      hand,
      activeKind: tour.activeKind,
      heldKind: kindAtHand(hand),
      space: spaceId,
      current: visit.currentSpace,
      loan: tour.world.book.loan,
    })
    if (route.kind === 'loan') return tour.casting.castPage(route.page, solidId)
    if (route.kind === 'room') return castOn(route.space, null, hand)
    if (route.kind === 'body' && reachBody(route.page)) return
    return castOn(spaceId, solidId, hand)
  }
  const fishEat = tour.ticker.fishEat
  const beastStep = tour.ticker.beastStep
  const takeCoin = tour.ticker.takeCoin
  const polarityWalk = tour.ticker.polarityWalk
  const owlFlight = tour.ticker.owlFlight
  const scoutFlight = tour.ticker.scoutFlight
  const owlSecond = tour.ticker.owlSecond
  const crossWorm = tour.ticker.crossWorm
  const abilitySurfaceTargetId = $derived.by(
    () => people.bodyView.aimedId ?? visit.aimedSolidAt?.id ?? visit.aimedAt?.id ?? null,
  )
  const abilitySurfaceWorldHolds = $derived(tour.world.gumTraps.length + (tour.world.gum ? 1 : 0))
  const abilitySurfaceBodyRefusal = $derived.by(() => {
    if (!people.bodyView.aimedId) return null
    const result = people.bodyView.preview(Date.now())
    return result.outcome === 'refused' ? readouts.bodyWords.refusal(result.reason) : null
  })

  function executeTourAbility(command: TourAbilityCommand) {
    if (command === 'cast-body') {
      reachBody()
      return
    }
    if (command === 'cast-primary') {
      castAt(visit.aimedAt?.id ?? null, visit.aimedSolidAt?.id ?? null)
      return
    }
    if (command === 'release-bodies') {
      people.bodyView.release()
      return
    }
    tour.hatsuSession.release()
    people.bodyView.release()
  }

  const abilityAdapter = $derived.by<AbilitySurfaceAdapter | null>(() => {
    const profile = activeProfile.current
    const presentation = presentationFor(profile?.id)
    if (!profile || !presentation) return null
    if (!tourSupportsAbility(presentation.abilityId)) return null

    return tourAbilitySurfaceAdapter({
      presentation,
      name: localizeHatsu(profile, language.current).name,
      owner: localizeHatsu(profile, language.current).owner,
      reducedMotion: calm.current,
      targetId: abilitySurfaceTargetId,
      bodyTargetId: people.bodyView.aimedId,
      bodyRefusal: abilitySurfaceBodyRefusal,
      concealed: tour.hatsuSession.nen.in,
      bodyHolds: people.bodyView.bodies.holds.length,
      worldHolds: abilitySurfaceWorldHolds,
      reasons: words.current.abilities.surface,
      execute: executeTourAbility,
    })
  })

  /**
   * What Melody's ear picks up in the room, or null when she is not the one
   * being held.
   *
   * Continuous rather than cast, because that is what absolute hearing is: she
   * is not doing anything, she is in the room. So it follows the technique in
   * hand and the flute — put the flute up and the listening stops, which is
   * `hearing.ts`'s own first answer.
   */
  const heard = $derived.by(() =>
    tour.technique?.kind === 'melody'
      ? hearTheRoom({
          posts: people.castView.posts,
          spaceId: visit.currentSpace?.id ?? null,
          auraFor: people.castView.auraOf,
          playing: tour.world.body.playing !== null,
        })
      : null,
  )

  return {
    cycleDouble,
    cycleEye,
    cycleOwl,
    turn,
    release,
    get galleryFakeCast() {
      return galleryFakeCast
    },
    finishGalleryFake,
    endGalleryFake,
    castOn,
    castPage,
    castHand,
    get bookAction() {
      return bookAction
    },
    useBookShortcut,
    hanzoContact,
    arrived,
    castAt,
    fishEat,
    beastStep,
    takeCoin,
    polarityWalk,
    owlFlight,
    scoutFlight,
    owlSecond,
    crossWorm,
    get abilityAdapter() {
      return abilityAdapter
    },
    get heard() {
      return heard
    },
  }
}
