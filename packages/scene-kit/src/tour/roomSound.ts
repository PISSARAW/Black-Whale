export type RoomSoundKind = 'none' | 'kitchen' | 'laundry' | 'casino' | 'medical' | 'recycling'

/** Numeric controls for the persistent, synthesised room graph. */
export interface RoomSoundProfile {
  kind: RoomSoundKind
  ventilation: { level: number; cutoff: number; resonance: number; wobble: number }
  crowd: { level: number; cutoff: number }
  accent: { level: number; frequency: number; rate: number; cutoff: number }
  /** Sparse liquid impacts, only where the blueprint names drains or sewage. */
  drip: { level: number; cutoff: number; rate: number }
}
