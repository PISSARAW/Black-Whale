import type { PerspectiveCamera, WebGLRenderer } from 'three'
import {
  invitationRoomCamera,
  invitationRoomFeed,
  dumpCut,
  playInvitationRoom,
  prepareInvitationRoom,
  streetArrival,
} from './openingInvitationRoom'
import { establishDump, establishingCamera, stageEstablishing } from './openingEstablishing'
import { makeDumpSet } from './openingSet'
import { holdDinoBook, prepareDinoBook } from './openingFirstScriptBook'
import {
  invitationStreetCamera,
  playInvitationStreet,
  prepareInvitationStreet,
} from './openingInvitationStreet'

export function prepareInvitation() {
  const room = prepareInvitationRoom()
  const street = prepareInvitationStreet()
  const book = prepareDinoBook(street.sheera.cast)
  const dumpScene = makeDumpSet().scene
  const dump = establishDump(dumpScene)
  const panoramaTime = (time: number) => 7.8 + 1.67 * (time - dumpCut)
  const streetTime = (time: number) =>
    7.75 + ((20 - 7.75) * (time - streetArrival)) / (20 - streetArrival)
  return {
    camera(camera: PerspectiveCamera, t: number) {
      const time = t - 180
      if (time < dumpCut) return invitationRoomCamera(camera, room, time)
      if (time < streetArrival) return establishingCamera(camera, panoramaTime(time))
      return invitationStreetCamera(camera, street, streetTime(time))
    },
    play(t: number, voice: readonly (number | undefined)[]) {
      const time = t - 180
      if (time < dumpCut) playInvitationRoom(room, time, voice)
      else if (time < streetArrival) stageEstablishing(dump, panoramaTime(time))
      else {
        playInvitationStreet(street, streetTime(time), voice)
        holdDinoBook(street.sheera.cast, book, 0)
      }
    },
    scene(t: number) {
      const time = t - 180
      return time < dumpCut ? room.av.scene : time < streetArrival ? dumpScene : street.scene
    },
    feed(renderer: WebGLRenderer, t: number) {
      renderer.localClippingEnabled = true
      if (t - 180 < dumpCut) invitationRoomFeed(room, renderer, t - 180)
    },
  }
}
