import { grimmelBodyIsInCast } from '$lib/tour/grimmel'
import { untrack } from 'svelte'

import { activeHatsu } from '$lib/nen/hatsuState'
import { watchLaplaceBeat } from '$lib/tour/pageLaplace.svelte'
import { type HatsuInteractionKind } from '$lib/nen/hatsuRegistry'
import { exchangeHands } from '$lib/tour/convertHands'
import type { ConvertHandsCast } from '$lib/tour/ConvertHandsGesture'
import type { Reach } from '$lib/tour/cast/reach'
import { reducedMotion } from '$lib/tour/comfort'
import { punchRuns } from '$lib/tour/punch'
import { daysLeft } from '$lib/tour/decipher'
import { isTheVisitors } from '$lib/tour/emperor'
import { onFloorOf, TOUR_KINDS, wearTheMask } from '$lib/tour/hatsu'
import { TourCastView } from '$lib/tour/pageCastView.svelte'
import { TourBodyView } from '$lib/tour/pageBodyView.svelte'
import { readingIsFelt, spacesForLocation } from '$lib/tour/cast'

import { fromStore } from 'svelte/store'
import type { createTourPlay } from './tourPlay.svelte'
export function createTourPeople(tour: ReturnType<typeof createTourPlay>) {
  const { ship, visit, readouts } = tour
  const activeProfile = fromStore(activeHatsu)
  const calm = fromStore(reducedMotion)
  let convertHandsCast = $state<(ConvertHandsCast & { reach: Reach }) | null>(null)
  let convertHandsSequence = 0

  function finishConvertHands(sequence: number, touched: boolean) {
    const cast = convertHandsCast
    if (!cast || cast.sequence !== sequence) return
    convertHandsCast = null
    if (!touched || !tour.hatsuSession.canUse(tour.activeKind)) return
    if (tour.activeKind === 'identity-swap' || tour.openPages?.includes('identity-swap')) {
      tour.updateWorld(exchangeHands(tour.world, cast.characterId))
      readouts.announceBodyReach(cast.reach)
    }
  }
  let chainTarget = $state.raw<{
    sequence: number
    id: string
    characterId: string
    kind: string
  } | null>(null)
  let chainSequence = 0
  const castView = new TourCastView({
    ship,
    readCast: () => tour.cast,
    read: () => ({
      world: { ...tour.world, vestiges: tour.cast.vestiges },
      tierId: visit.tierId,
      visitorIn: visit.currentSpace?.id ?? null,
      casting: Boolean(tour.technique),
      mangaView: visit.activeMangaView,
      concert: tour.concert,
    }),
    simulation: () => tour.simulation,
    calm: () => calm.current,
    readBodies: () => ({
      aimedAt: readingIsFelt(tour.hatsuSession.nen) ? bodyView.aimedId : null,
      ...bodyView.castHolds,
      drained: [tour.world.book.stolenFrom, bodyView.jailedId].filter(
        (id): id is string => id != null,
      ),
    }),
    readVisitor: () => ({
      at: visit.position,
      nen: tour.hatsuSession.nen,
      awakened: tour.hatsuSession.awakened,
    }),
    updateWorld: tour.updateWorld,
  })
  /**
   * The people, as things one can read, reach and address (ADR-004).
   *
   * It reads the distribution the cast view already computed rather than
   * aiming a second time, which is §2.1: the body one interrogates is the body
   * whose fiche is already on screen.
   */
  const availableCastPosts = $derived(
    castView.walking.filter((post) =>
      grimmelBodyIsInCast(
        `cast:${post.member.characterId}`,
        tour.grimmelPossession,
        tour.grimmelActive,
      ),
    ),
  )
  const bodyView: TourBodyView = new TourBodyView({
    read: () => ({
      cast: tour.cast,
      posts: availableCastPosts,
      spaceId: visit.currentSpace?.id ?? null,
      position: visit.position,
      heading: visit.heading,
      ...tour.hatsuSession.perceiver,
      emperorTime: isTheVisitors(tour.world.scarlet),
      activeKind: tour.technique?.kind ?? null,
      beastFor: castView.beastFor,
      auraFor: castView.auraOf,
      book: tour.world.book,
      decipherDays: tour.world.decipher ? daysLeft(tour.world.decipher) : 0,
      throughMatter: (to) =>
        punchRuns({ from: visit.position, to, onFloor: onFloorOf(ship, visit.tierId) }) !== null,
    }),
    words: () => readouts.addressWords,
    placeOf: (location) => {
      const space = spacesForLocation(ship, location)[0]
      return space ? visit.nameOf(visit.named(space)) : null
    },
    report: readouts.announceBodyReach,
    // The console goes on somebody and starts counting. Which of the three
    // attested readings it is follows from who they are: Beyond's curse is the
    // one the archive puts a year on, and everything else the walk can read is
    // a Guardian Spirit Beast at ten days. There is no fourth duration to pick.
    // The room is taken with them, because the days are counted against the
    // compartment rather than against the person: outside one there is nothing
    // to be beside, and a reading opened there could never bank a day.
    startReading: (characterId) => {
      const spaceId = visit.currentSpace?.id
      if (!spaceId) return
      const cursed =
        tour.world.curse?.victim === characterId || tour.world.curse?.sacrifice === characterId
      tour.updateWorld({
        ...tour.world,
        decipher: {
          characterId,
          spaceId,
          reading: cursed ? 'decodeCurse' : 'guardianBeast',
          days: 0,
        },
      })
    },
    wear: (characterId) => tour.updateWorld(wearTheMask(tour.world, characterId)),
    sendChain: (characterId, kind) => {
      if (!chainTarget)
        chainTarget = {
          characterId,
          id: `cast:${characterId}`,
          sequence: ++chainSequence,
          kind,
        }
    },
    exchangeHands: (reach) => {
      if (!convertHandsCast)
        convertHandsCast = {
          characterId: reach.characterId,
          sequence: ++convertHandsSequence,
          reach,
        }
    },
    // The book holds what a technique *does* rather than whose it was, and a
    // cast member's repertoire is already in that vocabulary: the server builds
    // it from the catalogue's `kind`, filtered to what the walk performs. Asking
    // the registry to turn it into a kind a second time — by *ability id* — was
    // the whole of why Steal Chain took nothing: the lookup never matched, the
    // page returned early, and the finger went in and came out empty.
    // One the walk cannot perform is still not filed: a page the visitor could
    // turn to and get nothing from would be worse than none.
    steal: (characterId, technique) => {
      const kind = TOUR_KINDS.has(technique as HatsuInteractionKind)
        ? (technique as HatsuInteractionKind)
        : null
      if (!kind) return
      tour.world = {
        ...tour.world,
        book: {
          ...tour.world.book,
          pages: [...new Set([...tour.world.book.pages, kind])],
          open: kind,
          // The person, in `stolenFrom`. `zetsu` is a list of *rooms* — the
          // engine tests it with `ship.spaces.get(target.id)` — and pushing a
          // character id into it put the two vocabularies in one array, where
          // a drained guard read as a drained compartment.
          stolenFrom: characterId,
          stolenTechnique: kind,
        },
      }
    },
    // The thumb aimed back at whoever it emptied. The page comes out of the
    // book with the ability, because a technique the visitor can still cast
    // after giving it back is a technique that was never given back.
    giveBack: (characterId) => {
      if (tour.world.book.stolenFrom !== characterId) return
      const gone = tour.world.book.stolenTechnique ?? tour.world.book.open
      tour.world = {
        ...tour.world,
        book: {
          ...tour.world.book,
          pages: tour.world.book.pages.filter((page) => page !== gone),
          open: tour.world.book.open === gone ? null : tour.world.book.open,
          bookmark: tour.world.book.bookmark === gone ? null : tour.world.book.bookmark,
          loan: tour.world.book.loan === gone ? null : tour.world.book.loan,
          stolenFrom: null,
          stolenTechnique: null,
        },
      }
    },
  })
  watchLaplaceBeat(tour.laplace, {
    ...tour.simulationAccess,
    cast: castView,
    body: bodyView,
    hatsu: tour.hatsuSession,
    ticker: tour.ticker,
  })
  /**
   * Everybody is let go of when the aura comes down.
   *
   * The other half of §2.3 — walking out of the room — is `arrived`. Between
   * the two there is no way to keep a hold on somebody the visitor is not
   * standing in front of with their aura up.
   */
  $effect(() => {
    const held = Boolean(activeProfile.current) && tour.hatsuSession.nen.mode !== 'zetsu'
    if (!held) untrack(() => bodyView.release())
  })

  /**
   * The far end of the filament when it is stuck to a person rather than a thing.
   *
   * Resolved here because this is the one place holding both halves: the hold
   * lives in `bodyView` and the position lives in `castView`. The scene is
   * handed a point rather than an identity, so it never has to look anybody up.
   * Somebody the projection has stopped drawing takes the strand with them,
   * which is the honest answer — the walk cannot draw a line to a body it is
   * not drawing.
   */
  const strandOn = $derived.by(() => {
    if (!bodyView.strandOn) return null
    const post = availableCastPosts.find((each) => each.member.characterId === bodyView.strandOn)
    return post ? { spaceId: post.spaceId, at: post.at } : null
  })

  return {
    get convertHandsCast() {
      return convertHandsCast
    },
    finishConvertHands,
    get chainTarget() {
      return chainTarget
    },
    set chainTarget(value) {
      chainTarget = value
    },
    castView,
    get availableCastPosts() {
      return availableCastPosts
    },
    bodyView,
    get strandOn() {
      return strandOn
    },
  }
}
