import * as THREE from 'three'
import type { MangaPanel } from './mangaPanel'
import type { PilotFrame } from './pilotLook'

export type ExtendedShot = {
  id: string
  title: string
  panel: string
  anchor: number
  azimuth: number
  elevation: number
  distance: number
  pan: number
  tilt: number
  drift: number
}

export const extendedSeconds = 6

const { clamp, degToRad, smoothstep } = THREE.MathUtils
const target = new THREE.Vector3()
const position = new THREE.Vector3()
const right = new THREE.Vector3()
const orbit = new THREE.Spherical()

const closeViews: Record<string, Pick<MangaPanel, 'eye' | 'aim' | 'lens'>> = {
  '342-foule': { eye: [-102.25, 2.48, 91.25], aim: [-10, 17, 1], lens: 51 },
  '359-paquebot': { eye: [-19, 51.7, 15.8], aim: [3, 47.1, 0], lens: 44 },
  '369-paquebot': { eye: [-48, 52.3, 76], aim: [3, 43.8, 0], lens: 23 },
}

export function positionExtendedCamera(
  camera: THREE.PerspectiveCamera,
  panel: MangaPanel,
  { shot, time }: { shot: ExtendedShot; time: number },
) {
  const view = closeViews[panel.id] ?? panel
  target.fromArray(view.aim)
  orbit.setFromVector3(position.fromArray(view.eye).sub(target))
  const motion = smoothstep(time, 0, extendedSeconds) - 0.5
  orbit.theta += degToRad(shot.azimuth + shot.drift * motion)
  orbit.phi -= degToRad(shot.elevation)
  orbit.radius *= shot.distance * (1 - 0.025 * motion)
  position.setFromSpherical(orbit.makeSafe()).add(target)
  position.y = Math.max(position.y, panel.set === 'royal' ? 119 : 1.8)
  right.set(position.z - target.z, 0, target.x - position.x).normalize()
  target.addScaledVector(right, shot.pan)
  target.y += shot.tilt
  camera.position.copy(position)
  camera.lookAt(target)
  camera.fov = view.lens
  camera.clearViewOffset()
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
}

export function extendedFrame(
  original: PilotFrame,
  panel: MangaPanel,
  { shot, time }: { shot: ExtendedShot; time: number },
): PilotFrame {
  const local = panel.id === '383-sortie' ? original.local + 0.24 * time : time
  const twilight = original.look === 'departure' && shot.anchor >= 64 && panel.look === 'dawn'
  return {
    ...original,
    look: twilight ? 'dawn' : original.look,
    panel,
    local,
    time: shot.anchor + time,
    seconds: extendedSeconds,
    duration: Infinity,
  }
}
