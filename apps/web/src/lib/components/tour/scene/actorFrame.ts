import type { Shown } from '../apparitionBuilder'
export interface ActorFrame {
  held: Shown
  id: string
  phase: number
  seconds: number
  delta: number
}
export type MotionTable = Partial<Record<Shown['kind'], (frame: ActorFrame) => void>>
