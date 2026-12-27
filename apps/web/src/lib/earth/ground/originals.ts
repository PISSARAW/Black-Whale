import type { Point } from './metres'

import type { PerspectiveCamera } from 'three'
import type { Eye } from './render'
export type Original = {
  frame?: (camera: PerspectiveCamera, v: Eye) => void
  floor?: (p: Point) => number
  look?: number
  names?: [string, string]
  source: string
  at: [number, number, number]
  extent: number
  accepts: (p: Point) => boolean
  dispose: () => void
}
