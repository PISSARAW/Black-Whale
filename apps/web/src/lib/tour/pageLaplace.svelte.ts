import { get } from 'svelte/store'
import {
  activeHatsu,
  emperorTimeLifeHours,
  forcedZetsuUntil,
  parallelFutureVisible,
  tourFutureSeconds,
} from '$lib/nen/hatsuState'
import { playTourHatsuSound } from './hatsuSound'
import type { LaplaceTimeline } from './laplaceTimeline'
import type { TourBodyView } from './pageBodyView.svelte'
import type { TourCastView } from './pageCastView.svelte'
import type { TourHatsuSession } from './pageHatsuSession.svelte'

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
  const archive = $state.snapshot({ clock: cast.clock, secret: cast.secret })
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
