/**
 * What the scene keeps of an apparition between two builds.
 *
 * Everything here is cheap to change and none of it is part of the build key:
 * a body that takes a step is the same mesh somewhere else, not a new one. It
 * is read every frame, which is what lets a pacing body be a function of the
 * clock — see `cast/pace.ts`.
 */
import type { Apparition } from './apparitions'
import { presenceProfile } from './humanPresence'
import { pacedAt } from './cast/pace'

export function shownState(seen: Apparition, seconds: number) {
  const step = stepAt(seen, seconds)
  return {
    y: seen.y,
    at: step?.at ?? seen.at,
    stage: seen.stage,
    spread: seen.spread ?? 0,
    size: seen.size,
    tierId: seen.tierId,
    pair: seen.pair,
    humanPose: step?.walking ? ('walk' as const) : seen.human?.pose,
    humanHeading: seen.heading,
    contact: seen.human?.contact,
    presence: presenceProfile(seen),
    humanPinned: wornByCamera(seen),
    pick: seen.pick ?? false,
  }
}

/** The body the camera is wearing goes where the eyes go, without walking. */
const wornByCamera = (seen: Apparition) => seen.human?.firstPerson === true

function stepAt(seen: Apparition, seconds: number) {
  return seen.human?.pace ? pacedAt(seen.human.pace, seconds) : null
}
