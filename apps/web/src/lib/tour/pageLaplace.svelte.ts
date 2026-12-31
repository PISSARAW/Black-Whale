import { untrack } from 'svelte'
import { trackBodyReach } from '$lib/analytics/client'
import type { HatsuInteractionKind } from '$lib/nen/hatsuRegistry'
import type { TourWorld } from './hatsu'
import { get } from 'svelte/store'
import {
  activeHatsu,
  emperorTimeLifeHours,
  forcedZetsuUntil,
  parallelFutureVisible,
  tourFutureSeconds,
} from '$lib/nen/hatsuState'
import type { NenTechniqueAction } from '@black-whale/nen-engine'
import { playNenTechniqueSound } from '$lib/audio/nenSounds'
import { playTourHatsuSound } from './hatsuSound'
import { keepTheBeat } from './pageBeat.svelte'
import { advanceDynamicEvents } from './simulation/events'
import { useSystemicNen } from './simulation/systemicNen'
import { pressureWitnesses, systemicNenWitnesses } from './simulation/nenWitnesses'
import { applyLaplacePatch, laplacePatch, laplaceWorldPatch } from './laplaceWorldPatch'
import type { TourSimulationV1 } from './simulation/state'
import type { TourWorldTicker } from './pageWorldTicker'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import type { LaplaceTimeline } from './laplaceTimeline'
import type { TourBodyView } from './pageBodyView.svelte'
import type { TourCastView } from './pageCastView.svelte'
import type { AppliedTourNenTransition, TourHatsuSession } from './pageHatsuSession.svelte'

interface Controllers {
  hatsu: TourHatsuSession
  body: TourBodyView
  cast: TourCastView
}

interface LaplacePage<State> {
  read: () => State
  restore: (snapshot: State) => void
  setVision: (active: boolean) => void
}

function saveControllers({ hatsu, body, cast }: Controllers): () => void {
  const nen = $state.snapshot(hatsu.nen)
  const causes = $state.snapshot(hatsu.causes)
  const visitor = {
    nen,
    causes,
    reserve: hatsu.reserve,
    awakened: hatsu.awakened,
    staggeredUntil: hatsu.staggeredUntil,
    penalty: hatsu.penalty,
  }
  const people = $state.snapshot({
    bodies: body.bodies,
    talk: body.talk,
    conversation: body.conversation,
    extracted: body.extracted,
  })
  const archive = $state.snapshot({ clock: cast.clock, secret: cast.secret, memory: cast.memory })
  return () => {
    Object.assign(hatsu, visitor)
    Object.assign(body, people)
    Object.assign(cast, archive)
  }
}

export function endTourVision(): void {
  parallelFutureVisible.set(false)
  tourFutureSeconds.set(null)
}

export function beginTourVision<State>(
  timeline: LaplaceTimeline,
  controllers: Controllers,
  page: LaplacePage<State>,
): void {
  const profile = get(activeHatsu)
  const forced = get(forcedZetsuUntil)
  const emperor = get(emperorTimeLifeHours)
  const restoreControllers = saveControllers(controllers)
  const checkpoint = $state.snapshot(page.read()) as State
  if (
    !timeline.begin((seconds) => {
      page.restore(checkpoint)
      restoreControllers()
      if (get(activeHatsu) !== profile) activeHatsu.set(profile)
      forcedZetsuUntil.set(forced)
      emperorTimeLifeHours.set(emperor)
      endTourVision()
      page.setVision(false)
      if (seconds > 0) playTourHatsuSound(profile, { kind: 'vision-ended' })
    })
  )
    return
  page.setVision(true)
  tourFutureSeconds.set(0)
  parallelFutureVisible.set(true)
}

export function watchLaplaceBeat(timeline: LaplaceTimeline, options: LaplaceBeatOptions): void {
  let epoch = 0
  function step(clock: number) {
    if (!epoch) epoch = Date.now() - clock * 1000
    options.cast.step(Math.floor(epoch / 1000 + clock), clock)
    options.body.step(Date.now())
    options.ticker.consoleDay()
    options.ticker.scarletSecond()
    options.ticker.copyHour()
    options.hatsu.breathe(options.cast.pressureAtVisitor)
    advanceLaplaceSimulation(options)
  }
  keepTheBeat(
    [() => step(timeline.clock(performance.now() / 1000))],
    () => timeline.phase === 'idle',
  )
  timeline.onSecond = (clock, elapsed, phase) => {
    step(clock)
    if (phase === 'vision') tourFutureSeconds.set(elapsed)
  }
}

interface SimulationAccess {
  readSimulation: () => TourSimulationV1 | null
  writeSimulation: (state: TourSimulationV1) => void
}

interface LaplaceBeatOptions extends Controllers, SimulationAccess {
  ticker: TourWorldTicker
}

function advanceLaplaceSimulation(options: LaplaceBeatOptions): void {
  const prior = options.readSimulation()
  if (!prior) return
  const incidents = new Set(prior.incidents)
  const knowledge = new Set(prior.player.knowledge)
  const simulation = advanceDynamicEvents(prior, 1)
  simulation.player.aura = options.hatsu.reserve
  simulation.player.nen = options.hatsu.nen
  options.writeSimulation(simulation)
  for (const incident of simulation.incidents)
    if (!incidents.has(incident) && incident.startsWith('security-sweep:'))
      options.hatsu.note({ code: 'SECURITY_SWEEP', spaceId: incident.slice(15) })
  for (const fact of simulation.player.knowledge)
    if (!knowledge.has(fact) && fact.startsWith('rumor:'))
      options.hatsu.note({ code: 'RUMOR_SPREAD', spaceId: fact.slice(6) })
}

type AuraPressure = 'none' | 'ren' | 'on'
interface LaplaceNenOptions extends SimulationAccess {
  cast: TourCastView
  position: Vec2
  spaceId: string | null
  previousPressure: AuraPressure
  writePressure: (pressure: AuraPressure) => void
  note: TourHatsuSession['note']
}

function recordNenContacts(options: LaplaceNenOptions, action: NenTechniqueAction) {
  if (action.type !== 'EN' || action.radius === null) return
  for (const echo of options.cast.echoes) {
    const post = options.cast.walking.find((p) => p.member.characterId === echo.id)
    if (post) options.note({ code: 'EN_CONTACT', name: post.member.name })
  }
}

function recordNenSimulation(
  timeline: LaplaceTimeline,
  options: SimulationAccess,
  states: { before: TourSimulationV1; after: TourSimulationV1 },
) {
  if (timeline.phase !== 'vision') return
  const {
    player: _beforePlayer,
    revision: _beforeRevision,
    ...before
  } = $state.snapshot(states.before)
  const { player: _afterPlayer, revision: _afterRevision, ...after } = $state.snapshot(states.after)
  const patch = laplacePatch(before, after)
  if (patch)
    timeline.record(() => {
      const current = options.readSimulation()
      if (current) options.writeSimulation(applyLaplacePatch(current, patch))
    })
}

function markedObject(action: NenTechniqueAction) {
  return action.type === 'SHU' ? action.objectId : null
}
export function projectLaplaceNen(
  timeline: LaplaceTimeline,
  options: LaplaceNenOptions,
  applied: AppliedTourNenTransition,
) {
  const pressure = applied.nen.on ? 'on' : applied.nen.mode === 'ren' ? 'ren' : 'none'
  const pressureRising = options.previousPressure === 'none' && pressure !== 'none'
  options.writePressure(pressure)
  recordNenContacts(options, applied.action)
  const postsHere = options.cast.walking.filter((post) => post.spaceId === options.spaceId)
  const situation = options.cast.situation
  if (pressureRising)
    for (const post of pressureWitnesses(postsHere, situation))
      options.note({
        code: 'PRESSURE_WITNESS',
        name: post.member.name,
        pressure: pressure === 'on' ? 'on' : 'ren',
      })
  recordLaplaceNen(timeline, applied)
  const simulation = options.readSimulation()
  if (!simulation) return
  const result = useSystemicNen(
    simulation,
    { ...applied, pressureRising },
    {
      ...options.cast.trailContext(markedObject(applied.action)),
      spaceId: options.spaceId,
      witnesses: systemicNenWitnesses(postsHere, situation),
    },
  )
  recordNenSimulation(timeline, options, { before: simulation, after: result.state })
  options.writeSimulation(result.state)
  for (const event of result.scheduled)
    options.note({ code: event, spaceId: options.spaceId ?? result.state.player.spaceId })
}

function recordLaplaceNen(timeline: LaplaceTimeline, applied: AppliedTourNenTransition): void {
  if (timeline.phase !== 'vision') return
  timeline.recordNen(applied.action, $state.snapshot(applied.nen))
  timeline.gesture()
  timeline.record(() => playNenTechniqueSound(applied.action))
}

export function playLaplaceReport(timeline: LaplaceTimeline, play: () => void): void {
  play()
  timeline.gesture()
  timeline.record(play)
}

interface TourWorldAccess {
  read: () => TourWorld
  update: (world: TourWorld) => void
}

export function updateLaplaceWorld(
  timeline: LaplaceTimeline,
  access: TourWorldAccess,
  next: TourWorld,
): void {
  if (timeline.phase === 'vision') {
    const patch = untrack(() =>
      laplaceWorldPatch($state.snapshot(access.read()), $state.snapshot(next)),
    )
    if (patch) timeline.record(() => access.update(applyLaplacePatch(access.read(), patch)))
  }
  access.update(next)
}

export function reachLaplaceBody(
  timeline: LaplaceTimeline,
  body: TourBodyView,
  options: { technique: Parameters<typeof trackBodyReach>[1]; kind?: HatsuInteractionKind },
): boolean {
  const before = timeline.phase === 'vision' ? $state.snapshot(body.bodies) : null
  const reached = body.reach(Date.now(), options.kind)
  if (!before) return trackBodyReach(reached, options.technique)
  if (reached) {
    timeline.gesture()
    const patch = laplacePatch(before, $state.snapshot(body.bodies))
    if (patch)
      timeline.record(() => {
        body.bodies = applyLaplacePatch(body.bodies, patch)
      })
  }
  return reached
}
