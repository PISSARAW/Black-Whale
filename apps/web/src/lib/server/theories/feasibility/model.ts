export type Label = { fr: string; en: string }
export type Status = 'compatible' | 'excluded' | 'unknown' | 'outside'
export interface Rule {
  kind:
    | 'outside'
    | 'measurement'
    | 'pair'
    | 'scan'
    | 'before'
    | 'both'
    | 'at'
    | 'nen'
    | 'duration'
    | 'leg'
  events: string[]
  args: string[]
  label: Label
}
export type Result = {
  status: Status
  label: Label
  anchors: { chapter: number; clock: string; eventId?: string }[]
  measurement?: {
    values: Record<string, string | number | boolean>
    missing: string[]
    conflicts: string[]
    applicable: boolean
  }
  encounter?: { chapter: number; eventId: string }
  seconds?: number
}
