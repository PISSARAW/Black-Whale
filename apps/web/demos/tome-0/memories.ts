import { tourHands } from './hands'
import { speak } from './articulation'
import * as T from 'three'
import {
  prepareFirstScriptStreet,
  playFirstScriptStreet,
  firstScriptStreetCamera,
} from '../sarasa/meteor-city/openingFirstScriptStreet'
import {
  prepareRecordingRoom,
  playRecordingRoom,
  recordingRoomCamera,
} from '../sarasa/meteor-city/openingRecordingRoom'
let street: ReturnType<typeof prepareFirstScriptStreet> | undefined
let room: ReturnType<typeof prepareRecordingRoom> | undefined
let dream: ReturnType<typeof speak>
export function memoryScene(kind: string) {
  const cam = new T.PerspectiveCamera(32, 16 / 9, 0.025, 120)
  if (kind === 'mic') {
    const set = (room ??= prepareRecordingRoom())
    for (const { cast } of [set.sheera, set.salassa]) tourHands(cast.model.root, cast.profile)
    return {
      scene: set.av.scene,
      cam,
      update(u: number) {
        const cinema = (window as Window & { luksoV4?: boolean }).luksoV4
        const t = cinema ? 6.05 + 9.91 * u : 6.12 + 2.4 * u
        playRecordingRoom(set, t, [])
        cam.position.set(0.07 + 0.18 * u, 1.52, 2.78)
        cam.lookAt(0.03, 1.09, -0.46)
        cam.fov = cinema ? recordingRoomCamera(cam, t) : 33
        cam.updateProjectionMatrix()
      },
    }
  }
  const set = (street ??= prepareFirstScriptStreet())
  for (const { cast } of [set.sheera, set.paku, set.salassa])
    tourHands(cast.model.root, cast.profile)
  const { head, mouth } = set.sheera.face
  if (mouth) dream ??= speak(head, mouth, 'P09.02-B', 'S', 1.2, true, false, false)
  const lips = head.getObjectByName('Articulation Tour')
  return {
    scene: set.scene,
    cam,
    update(u: number) {
      const t = kind === 'book' ? 0.55 + 1.74 * u : 3.64 + 3.5 * u
      playFirstScriptStreet(set, t, [])
      if (lips && mouth && dream) {
        lips.visible = t >= 3.6 && t < 4.8
        mouth.visible = !lips.visible
        if (lips.visible) dream((t - 3.6) / 1.2, t - 3.64, 1)
      }
      cam.fov = firstScriptStreetCamera(cam, set, t)
      cam.updateProjectionMatrix()
    },
  }
}

export function dinoHunter() {
  const source = (street ??= prepareFirstScriptStreet()).book
  const cover = source.clone(true)
  cover.position.set(0, 0.034, 0)
  cover.rotation.set(-Math.PI / 2, 0, 0)
  cover.scale.setScalar(1.13)
  return cover
}
