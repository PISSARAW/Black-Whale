import type { PerspectiveCamera, WebGLRenderer } from 'three'
import {
  firstScriptRoomCamera,
  playFirstScriptRoom,
  prepareFirstScriptRoom,
  rehearsalCut,
} from './openingFirstScriptRoom'
import {
  firstScriptStreetCamera,
  playFirstScriptStreet,
  prepareFirstScriptStreet,
} from './openingFirstScriptStreet'

export function prepareFirstScript() {
  const street = prepareFirstScriptStreet()
  const room = prepareFirstScriptRoom()
  return {
    camera(camera: PerspectiveCamera, t: number) {
      const time = t - 200
      return time < rehearsalCut
        ? firstScriptStreetCamera(camera, street, time)
        : firstScriptRoomCamera(camera, room, time)
    },
    play(t: number, voice: readonly (number | undefined)[]) {
      const time = t - 200
      if (time < rehearsalCut) playFirstScriptStreet(street, time, voice)
      else playFirstScriptRoom(room, time, voice)
    },
    scene(t: number) {
      return t - 200 < rehearsalCut ? street.scene : room.scene
    },
    feed(renderer: WebGLRenderer) {
      renderer.localClippingEnabled = true
    },
  }
}
