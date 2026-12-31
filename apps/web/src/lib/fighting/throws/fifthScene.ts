import { createThrowBloodGrip } from './bloodGrip'
import { createThrowFluteGrip } from './fluteGrip'
import { createThrowFifthProps } from './fifthProps'
import type { EffectSceneOptions } from '@black-whale/clash/fighterEffectScene'
import type { ThrowCinematicFrame } from '@black-whale/clash/throwCinematic'
import type { FightState } from '@black-whale/clash/types'

export function createThrowFifthScene(options: EffectSceneOptions) {
  const blood = createThrowBloodGrip(options),
    flute = createThrowFluteGrip(options),
    props = createThrowFifthProps(options)
  return {
    hide(state?: FightState) {
      blood.hide()
      flute.hide(state)
      props.hide()
    },
    sync(state: FightState, frame: ThrowCinematicFrame) {
      blood.sync(state, frame)
      flute.sync(state, frame)
      props.sync(state, frame)
    },
    dispose() {
      blood.dispose()
      flute.dispose()
      props.dispose()
    },
  }
}
