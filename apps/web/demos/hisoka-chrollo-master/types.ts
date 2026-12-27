export type Point = [number, number, number]
export type Role = 'hisoka' | 'chrollo' | 'referee' | 'puppet' | 'civil' | 'decoy'
export type Action =
  | 'idle'
  | 'guard'
  | 'punch'
  | 'kick'
  | 'step'
  | 'fall'
  | 'reach'
  | 'crouch'
  | 'toss'
  | 'swing'
  | 'pull'
  | 'jump'
  | 'hang'
  | 'lie'
  | 'stagger'
  | 'show'
  | 'stamp'
  | 'read'
  | 'command'
export type Aura = 'ten' | 'ren' | 'ken' | 'ryu' | 'ko' | 'gyo' | 'in' | 'zetsu'
export interface Beat {
  at: number
  action: Action
  power?: number
}
export interface ActorCue {
  role: Role
  costume?: 'borrowed'
  at: Point
  end?: Point
  via?: Point
  face?: Point
  endFace?: Point
  action?: Action
  endAction?: Action
  endRole?: Role
  swapFace?: boolean
  switchAt?: number
  start?: number
  power?: number
  beats?: Beat[]
  aura?: Aura
  endAura?: Aura
  wound?: 'hand' | 'leg' | 'both'
  headlessFrom?: number
}
export type PropKind =
  | 'gum'
  | 'card'
  | 'phone'
  | 'book'
  | 'head'
  | 'plaque'
  | 'antenna'
  | 'stamp'
  | 'sun'
  | 'moon'
  | 'flash'
  | 'dust'
  | 'speaker'
  | 'body'
  | 'exit'
export interface PropCue {
  targetActor?: number
  kind: PropKind
  at: Point
  end?: Point
  tip?: Point
  actor?: number
  hand?: 'left' | 'right' | 'foot'
  from?: number
  until?: number
}
export interface Shot {
  id: string
  camera: { from: Point; to: Point; look: Point; endLook?: Point; fov?: number }
  actors: ActorCue[]
  props?: PropCue[]
  sound?: string
  frames: number
  sourceFrame: number
  chapter: number
  hundredStart?: number
}
