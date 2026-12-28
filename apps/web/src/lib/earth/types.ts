import type { Survey } from './survey/project.server'
import type { Entry } from './urban/powers.server'
export type XY = readonly [number, number]
export type Band = 'ocean' | 'land' | 'nation' | 'member' | 'isle'
export type Patch = { id: string; ring: XY[]; band: Band }
export type Pin = {
  id: string
  label: string
  at: XY
  group: 'world' | 'country' | 'site' | 'continent'
  zoom: number
  estimated?: boolean
  survey?: Survey
  island?: boolean
  chapter: number
}
export type Atlas = {
  centre?: number
  limit?: number | null
  roam?: boolean
  directory?: Entry[]
  fr: boolean
  outer: boolean
  inset?: { start: XY; end: XY }
  patches: Patch[]
  pins: Pin[]
  home: number
}
export type Pose = { outer?: boolean; x: number; y: number; zoom: number; flat: boolean }
export type Size = { width: number; height: number }
