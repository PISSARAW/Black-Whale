import type { HatsuInteractionKind } from '$lib/nen/hatsuRegistry'
import { get } from 'svelte/store'
import { activeHatsu } from '$lib/nen/hatsuState'
import { trackHatsuUse } from '$lib/analytics/client'
import { turnTheBook, type TourReport, type TourWorld } from '$lib/tour/hatsu'
import {
  advanceCastHand,
  pageHand,
  performPageCast,
  performTourCast,
  type CastHand,
} from '$lib/tour/pageCasting'
import type { Space, Vec2 } from '$lib/tour/types'
import {
  aimedSolidId,
  aimedTargetId,
  standingInId,
  vowRulesFor,
  type CastContext,
  type Hands,
} from '$lib/tour/castAim'

interface CastOptions {
  read: () => CastContext
  isVision?: () => boolean
  updateWorld: (world: TourWorld) => void
  updateReport: (report: TourReport) => void
  updateHands: (hands: Hands) => void
  show: (report: TourReport) => void
  goToSpace: (space: Space, landing?: Vec2 | null) => void
  /** The two rules spoken aloud by Judgment Chain for the given subject. */
  vowRules: (subjectId: string) => string[]
}

const selectedKind = (context: CastContext, hand: CastHand) =>
  context.pages?.[hand === 'second' ? 1 : 0] ?? context.activeKind

function recordCast(context: CastContext, hand: CastHand, result: string) {
  const kind = selectedKind(context, hand)
  if (kind) trackHatsuUse(get(activeHatsu)?.id ?? kind, kind, result)
}

export class TourCastController {
  constructor(private readonly options: CastOptions) {}

  castOn = (spaceId: string | null, solidId: string | null = null, hand: CastHand = 'first') => {
    const context = this.options.read()
    const cast = performTourCast({
      world: context.world,
      ship: context.ship,
      activeKind: context.activeKind,
      pages: context.pages,
      hands: context.hands,
      hand,
      targetId: spaceId,
      targetSolidId: solidId,
      standingIn: standingInId(context),
      at: context.position,
      heading: context.heading,
      now: Date.now(),
      rules: vowRulesFor(selectedKind(context, hand), spaceId, this.options.vowRules),
    })
    if (!cast) return null
    const { result, mark } = cast
    if (!this.options.isVision?.()) recordCast(context, hand, result.report.kind)
    this.finish(result.world, result.report)
    this.options.updateHands(
      advanceCastHand({
        hands: context.hands,
        hand: context.pages ? pageHand(hand) : hand,
        mark,
        marked: result.report?.kind === 'marked',
      }),
    )
    if (result.travelTo) {
      const landing = result.landing ?? result.world.landed[result.travelTo] ?? null
      this.options.goToSpace(context.ship.spaces.get(result.travelTo)!, landing)
    }
    return result.report
  }

  castPage = (kind: HatsuInteractionKind, solidId?: string | null) => {
    const context = this.options.read()
    const targetId = aimedTargetId(context)
    const result = performPageCast({
      world: context.world,
      kind,
      ship: context.ship,
      targetId,
      targetSolidId: solidId === undefined ? aimedSolidId(context) : solidId,
      standingIn: standingInId(context),
      at: context.position,
      heading: context.heading,
      now: Date.now(),
      rules: vowRulesFor(kind, targetId, this.options.vowRules),
    })
    if (!this.options.isVision?.())
      trackHatsuUse(get(activeHatsu)?.id ?? kind, kind, result.report.kind)
    this.finish(result.world, result.report)
    if (result.travelTo)
      this.options.goToSpace(context.ship.spaces.get(result.travelTo)!, result.landing)
    return result.report
  }

  castHand = (hand: CastHand) => {
    const context = this.options.read()
    return this.castOn(aimedTargetId(context), aimedSolidId(context), hand)
  }

  turnRibbon = () => {
    const { world } = this.options.read()
    this.options.updateWorld({ ...world, book: turnTheBook(world.book) })
  }

  private finish(world: TourWorld, report: TourReport) {
    this.options.updateWorld(world)
    this.options.updateReport(report)
    this.options.show(report)
  }
}
