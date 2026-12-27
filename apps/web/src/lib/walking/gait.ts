export const VISITOR_RADIUS = 0.4
export const WALK_SPEED = 2.1
export const SPRINT_SPEED = 6
export const STRIDE = 0.78
export const BOB_RISE = 0.022
export const BOB_ROLL = 0.006
export function bobOf(walked: number, amplitude = 1): { rise: number; roll: number } {
  const pace = walked / STRIDE
  return {
    rise: -BOB_RISE * amplitude * Math.cos(2 * Math.PI * pace),
    roll: BOB_ROLL * amplitude * Math.sin(Math.PI * pace),
  }
}
export const BREATH_RISE = 0.008
export const BREATH_HZ = 0.22
export function breathOf(seconds: number, amplitude = 1): number {
  return Math.sin(seconds * BREATH_HZ * 2 * Math.PI) * BREATH_RISE * amplitude
}
