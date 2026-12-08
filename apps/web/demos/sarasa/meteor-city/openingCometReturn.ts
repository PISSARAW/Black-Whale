import type { PerspectiveCamera } from 'three'
import { prepareFirstScriptRoom } from './openingFirstScriptRoom'
import { orangeRehearsalCamera, playOrangeRehearsal } from './openingOrangeRehearsal'
import {
  cometCut,
  cometExteriorCamera,
  playCometExterior,
  prepareCometExterior,
} from './openingCometExterior'

export function prepareCometReturn() {
  const room = prepareFirstScriptRoom()
  const exterior = prepareCometExterior()
  return {
    camera(camera: PerspectiveCamera, t: number) {
      const time = t - 220
      return time < cometCut
        ? orangeRehearsalCamera(camera, time)
        : cometExteriorCamera(camera, time)
    },
    play(t: number, voice: readonly (number | undefined)[]) {
      const time = t - 220
      if (time < cometCut) playOrangeRehearsal(room, time, voice)
      else playCometExterior(exterior, time)
    },
    scene(t: number) {
      return t - 220 < cometCut ? room.scene : exterior.scene
    },
  }
}
