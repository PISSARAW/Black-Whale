export type NenTargetKind = 'door' | 'object' | 'device' | 'person'

export interface TourNenTarget {
  id: string
  spaceId: string
  kind: NenTargetKind
  label: string
  resistance: number
  mass?: number
  fragile?: boolean
  movable?: boolean
  locked?: boolean
  damaged?: boolean
  powered?: boolean
  markedBy?: string
  rescued?: boolean
  ordinarySolution?: string
}

export interface PersistentNenTrace {
  site?: import('../nenEchoes').TrailSite
  id: string
  spaceId: string
  sourceActionId: string
  ownerId: string
  hiddenWithIn: boolean
  createdAt: number
  expiresAt: number | null
  detectedBy: string[]
}

export interface TourNenEnvironment {
  targets: Record<string, TourNenTarget>
  traces: Record<string, PersistentNenTrace>
}

export function createTourNenEnvironment(): TourNenEnvironment {
  return { targets: {}, traces: {} }
}
