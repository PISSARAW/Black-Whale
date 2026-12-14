/** Competitive timing and dimensions, not additional manga restrictions. */
export const REMOTE_PUNCH_RISE_FRAMES = 4
export const REMOTE_PUNCH_VISIBLE_FRAMES = 16
export const REMOTE_PUNCH_HEIGHT = 7

export function remotePunchRise(emergingFrames: number): number {
  const retract = Math.max(0, (emergingFrames - 8) / (REMOTE_PUNCH_VISIBLE_FRAMES - 8))
  const rise = Math.min(1, Math.max(0, emergingFrames / REMOTE_PUNCH_RISE_FRAMES))
  return rise * Math.max(0, 1 - retract)
}
