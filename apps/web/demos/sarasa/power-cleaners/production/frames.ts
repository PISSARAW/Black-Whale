import * as T from 'three'
import { type P } from './workshop'
import { framesOne } from './frames-one'
import { framesTwo } from './frames-two'
import { framesThree } from './frames-three'

export { dressingAssets, kit } from './frame-dressing'

export type Builder = () => T.Object3D

export type Mood = 'sun' | 'night' | 'amber' | 'room' | 'dusk'

export type Pose = 'stand' | 'run' | 'kneel' | 'leap' | 'reach' | 'call' | 'ride' | 'work'

type RigPart =
  | 'head'
  | 'shoulder-left'
  | 'shoulder-right'
  | 'elbow-left'
  | 'elbow-right'
  | 'hip-left'
  | 'hip-right'
  | 'knee-left'
  | 'knee-right'

export type Direction = Partial<Record<RigPart, P>>

export type DirectionData = {
  id: string
  label: string
  mood: Mood
  at: P
  target: P
  fov: number
  build: (stage: T.Group) => void
}

export const frames: DirectionData[] = [...framesOne, ...framesTwo, ...framesThree]
