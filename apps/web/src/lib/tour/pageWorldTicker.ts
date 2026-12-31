import type { Ship } from '$lib/tour/blueprint'
import { HOURS_IN_A_YEAR, isTheVisitors } from '$lib/tour/emperor'
import { wormExit, type TourReport, type TourWorld } from '$lib/tour/hatsu'
import {
  stepBeast,
  stepCoin,
  stepFish,
  stepOwl,
  stepConsole,
  stepOwlAge,
  stepCopies,
  stepPolarity,
  stepScarlet,
  stepScout,
  type WorldStep,
} from '$lib/tour/pageWorldSteps'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'

export function scarletWashOf(
  world: TourWorld,
  label: (hours: number) => string,
): { share: number; label: string } | null {
  if (!isTheVisitors(world.scarlet)) return null
  const spent = world.emperorLifeHours ?? world.scarlet?.hours ?? 0
  return { share: Math.min(1, spent / HOURS_IN_A_YEAR), label: label(Math.floor(spent)) }
}

interface TickerContext {
  world: TourWorld
  ship: Ship
  position: Vec2
  /** The room the visitor is standing in, which the console measures against. */
  standingIn: string | null
}

interface TickerOptions {
  read: () => TickerContext
  updateWorld: (world: TourWorld) => void
  updateReport: (report: TourReport) => void
  show: (report: TourReport) => void
}

export class TourWorldTicker {
  constructor(private readonly options: TickerOptions) {}

  private apply(step: WorldStep | null, audible = false) {
    if (!step) return
    this.options.updateWorld(step.world)
    if (!step.report) return
    const reports = Array.isArray(step.report) ? step.report : [step.report]
    for (const report of reports) {
      this.options.updateReport(report)
      if (audible) this.options.show(report)
    }
  }

  fishEat = () => {
    const { world, ship } = this.options.read()
    this.apply(stepFish({ world, ship }))
  }

  beastStep = () => {
    const { world, ship, position } = this.options.read()
    this.apply(stepBeast({ world, ship, position }), true)
  }

  takeCoin = () => {
    this.apply(stepCoin(this.options.read().world), true)
  }

  polarityWalk = (seconds: number, delta: number) => {
    const { world, ship } = this.options.read()
    this.apply(stepPolarity({ world, ship, seconds, delta }), true)
  }

  owlFlight = () => {
    const { world, ship } = this.options.read()
    this.apply(stepOwl({ world, ship }))
  }

  scoutFlight = () => {
    const { world, ship } = this.options.read()
    this.apply(stepScout({ world, ship }))
  }

  /** One day of the walk on the console. See `stepConsole`. */
  consoleDay = () => {
    const { world, standingIn } = this.options.read()
    this.apply(stepConsole({ world, standingIn }), true)
  }

  owlSecond = () => {
    this.apply(stepOwlAge(this.options.read().world), true)
  }

  /** One hour of the walk on the copies, which last a day. */
  copyHour = () => {
    this.apply(stepCopies(this.options.read().world), true)
  }

  scarletSecond = () => {
    this.apply(stepScarlet(this.options.read().world, Date.now()))
  }

  crossWorm = (spaceId: string | null, arrivedFrom: string | null) => {
    const crossing = wormExit(this.options.read().world, spaceId, arrivedFrom)
    if (!crossing) return null
    this.apply(crossing)
    return crossing.to
  }
}
