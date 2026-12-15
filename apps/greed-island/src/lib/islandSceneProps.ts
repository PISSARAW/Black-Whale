import type { FieldProp } from './cards/effects/state'
import { type CardCue } from './cards/effects/stage'
import { type Snippet } from 'svelte'
import type { Footstep } from './footsteps'
import { type IslandEffect } from './interactionEffect'
import { type Expedition } from './island'
import type { DuoView } from './cards/duo'
import { type Point } from './terrain'
import type { TourCharacter } from './tourCharacters'
export type IslandSceneProps = {
  character: TourCharacter
  expedition: Expedition
  action: string
  effect: IslandEffect | undefined
  heading?: number
  onFootstep: (contact: Footstep) => void
  onNenSong: () => void
  onMove: (point: Point) => void
  onInteract: () => void
  onBlocked: (message: string) => void
  onSector: (id: string) => void
  destination?: Point
  onDestinationRead: () => void
  bookOpen?: boolean
  fieldControls?: Snippet
  cardCue?: CardCue
  nearArtifact?: FieldProp
  duelMessage?: string
  sharedPeer?: DuoView['peer']
  peerCharacter?: TourCharacter
  onArtifactUse?: (artifact: FieldProp) => void
}
