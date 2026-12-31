import { createThrowGelGrip } from './gelGrip'
import { createThrowSixthProps } from './sixthProps'
import type { EffectSceneOptions } from '@black-whale/clash/fighterEffectScene'
import type { ThrowCinematicFrame } from '@black-whale/clash/throwCinematic'
import type { FightState } from '@black-whale/clash/types'

export function createThrowSixthScene(options: EffectSceneOptions) {
  const gel = createThrowGelGrip(options),
    props = createThrowSixthProps(options)
  return {
    hide() {
      gel.hide()
      props.hide()
    },
    sync(state: FightState, frame: ThrowCinematicFrame) {
      gel.sync(state, frame)
      props.sync(state, frame)
    },
    dispose() {
      gel.dispose()
      props.dispose()
    },
  }
}
