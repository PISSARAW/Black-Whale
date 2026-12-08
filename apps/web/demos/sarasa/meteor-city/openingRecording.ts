import type { PerspectiveCamera, WebGLRenderer } from 'three'
import {
  playRecordingDeparture,
  prepareRecordingDeparture,
  recordingCut,
  recordingDepartureCamera,
} from './openingRecordingDeparture'
import {
  playRecordingRoom,
  prepareRecordingRoom,
  recordingRoomCamera,
  recordingRoomFeed,
} from './openingRecordingRoom'

export function prepareRecording() {
  const road = prepareRecordingDeparture()
  const room = prepareRecordingRoom()
  return {
    camera(camera: PerspectiveCamera, t: number) {
      const time = t - 240
      return time < recordingCut
        ? recordingDepartureCamera(camera, road, time)
        : recordingRoomCamera(camera, time)
    },
    play(t: number, voice: readonly (number | undefined)[]) {
      const time = t - 240
      if (time < recordingCut) playRecordingDeparture(road, time)
      else playRecordingRoom(room, time, voice)
    },
    scene(t: number) {
      return t - 240 < recordingCut ? road.exterior.scene : room.av.scene
    },
    feed(renderer: WebGLRenderer, t: number) {
      if (t - 240 >= recordingCut) recordingRoomFeed(room, renderer, t - 240)
    },
  }
}
