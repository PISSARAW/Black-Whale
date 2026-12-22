export type Label = { fr: string; en: string }
export type Status = 'compatible' | 'excluded' | 'unknown' | 'outside'
export interface Rule {
  kind: 'outside' | 'gap' | 'pair' | 'scan' | 'before' | 'both' | 'at' | 'nen' | 'duration' | 'leg'
  events: string[]
  args: string[]
  label: Label
}
export type Result = {
  status: Status
  label: Label
  anchors: { chapter: number; clock: string }[]
  encounter?: { chapter: number; eventId: string }
  seconds?: number
}
