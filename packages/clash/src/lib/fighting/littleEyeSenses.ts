import { animalPictures } from './littleEyeVision'
import { advancePersonLittleEyeSenses, capturePersonLittleEyeSpeech } from './dolphinPeopleSenses'
import { changeDolphinBody, dolphinBody } from './dolphinBodies'
import { arsenalMindAvailable } from './arsenalMind'
import { gyoSight } from './nenPerception'
import { liveEntity } from './preparationWorld'
import type { PreparedEntity } from './preparationTypes'
import type { ArcadeFighter, FightSide, FightState } from './types'
export function advanceLittleEyeSenses(state: FightState): FightState {
  if (state.pvpSeat) return state // The referee supplies private perception; clients cannot reconstruct it from redacted bodies.
  let next = advancePersonLittleEyeSenses(state)
  for (const animal of state.battlefield?.entities ?? []) {
    const body = sensoryUser(state, animal)
    if (!body) continue
    const control = animal.controller!
    next = changeDolphinBody(
      next,
      { owner: control.side, member: control.member ?? 0 },
      (actor) => ({
        ...actor,
        littleEyeScreen: {
          animal: animal.id,
          frame: state.frame,
          x: animal.x,
          y: animal.y,
          pictures: animalPictures(state, animal, gyoSight(body)),
          words: actor.littleEyeScreen?.animal === animal.id ? actor.littleEyeScreen.words : [],
        },
      }),
    )
  }
  return next
}
function sensoryUser(state: FightState, animal: PreparedEntity): ArcadeFighter | undefined {
  const control = animal.controller
  if (
    !control ||
    control.person ||
    control.source !== 'sayird' ||
    !liveEntity(animal) ||
    animal.sleepingFrames
  )
    return undefined
  const body = dolphinBody(state, { owner: control.side, member: control.member ?? 0 })
  return body && arsenalMindAvailable(body) ? body : undefined
}
export function captureLittleEyeSpeech(
  state: FightState,
  speech: { side: FightSide; text: string },
): FightState {
  if (state.pvpSeat) return state // The referee supplies private perception; clients cannot reconstruct it from redacted bodies.
  let next = capturePersonLittleEyeSpeech(state, speech)
  for (const animal of state.battlefield?.entities ?? []) {
    if (!sensoryUser(state, animal)) continue
    const speaker = state[speech.side]
    if (Math.hypot(speaker.x - animal.x, speaker.y - animal.y) > 18) continue
    const control = animal.controller!
    next = changeDolphinBody(next, { owner: control.side, member: control.member ?? 0 }, (body) => {
      const screen = body.littleEyeScreen
      return !screen || screen.animal !== animal.id
        ? body
        : {
            ...body,
            littleEyeScreen: {
              ...screen,
              words: [...screen.words, { frame: state.frame, text: speech.text }].slice(-4),
            },
          }
    })
  }
  return next
}

export { animalSeesPoint, animalPictures } from './littleEyeVision'
