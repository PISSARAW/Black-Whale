import { walkStep } from '../tour/navigation'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'

export const CAMERA_KEY = 'black-whale:arena-camera:v1'
export const CAMERA_DEFAULTS = { free: false, fov: 72, sensitivity: 1, steady: false }
export type CameraSettings = typeof CAMERA_DEFAULTS

function bounded(value: unknown, range: [number, number], fallback: number) {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.max(range[0], Math.min(range[1], value))
    : fallback
}

export function cameraSettings(raw: string | null): CameraSettings {
  try {
    const data = JSON.parse(raw ?? '{}')
    return {
      free: data.free === true,
      steady: data.steady === true,
      fov: bounded(data.fov, [55, 100], CAMERA_DEFAULTS.fov),
      sensitivity: bounded(data.sensitivity, [0.25, 2.5], CAMERA_DEFAULTS.sensitivity),
    }
  } catch {
    return { ...CAMERA_DEFAULTS }
  }
}

// Compress the walk's acceleration and braking ramps without increasing top speed.
// Integrating the complete ramp keeps travel independent of the display refresh rate.
export function duelStride(start: Vec2, wanted: Vec2, seconds: number) {
  const scale = Math.hypot(...wanted) > 0 ? 2.5 : 4
  const { velocity, movement } = walkStep(start, wanted, seconds * scale)
  return { velocity, movement: [movement[0] / scale, movement[1] / scale] as Vec2 }
}

export function activeStick(stick: Vec2 | null): Vec2 | null {
  if (!stick) return null
  const magnitude = Math.hypot(...stick)
  if (magnitude <= 0.12 || !Number.isFinite(magnitude)) return null
  const gain = Math.min(1, (magnitude - 0.12) / 0.88) / magnitude
  return [stick[0] * gain, stick[1] * gain]
}
