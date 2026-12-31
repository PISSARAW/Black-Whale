import { createThrowFourthProps } from './fourthProps'
import { createThrowRemoteGrip } from './remoteGrip'
import { poseThrowBlinky } from './blinkyGrip'
import { alignThrowScissors } from './scissors'
import type { EffectSceneOptions } from '@black-whale/clash/fighterEffectScene'
import type { ThrowCinematicFrame } from '@black-whale/clash/throwCinematic'
import type { FightState } from '@black-whale/clash/types'

export function createThrowFourthScene(options: EffectSceneOptions) {
  const props = createThrowFourthProps(options),
    remote = createThrowRemoteGrip(options)
  return {
    hide() {
      props.hide()
      remote.hide()
    },
    sync(state: FightState, frame: ThrowCinematicFrame) {
      props.sync(state, frame)
      remote.sync(state, frame)
      poseThrowBlinky(options, state, frame)
      if (frame.performance === 'hanzo-moonfall') alignThrowScissors(options, frame)
    },
    dispose() {
      props.dispose()
      remote.dispose()
    },
  }
}
