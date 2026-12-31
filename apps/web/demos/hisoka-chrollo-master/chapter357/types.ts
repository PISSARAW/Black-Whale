import type { Point, Shot } from '../../../src/lib/scenery/arena/types'
import type { LipShape357 } from './filmLips'

export type Role357 = 'hisoka' | 'chrollo' | 'machi' | 'shalnark' | 'kortopi' | 'reporter' | 'guide'
export type Pose357 =
  | 'stand'
  | 'still'
  | 'talk'
  | 'body'
  | 'sew'
  | 'pulse'
  | 'wake'
  | 'recover'
  | 'recoil'
  | 'rise'
  | 'repairHand'
  | 'repairLeg'
  | 'cast'
  | 'bound'
  | 'held'
  | 'walk'
  | 'leave'
  | 'phone'
  | 'approach'
  | 'turn'
  | 'flinch'
  | 'slumped'
  | 'report'
  | 'examine'
  | 'notice'
  | 'ringDown'
  | 'ringBrace'
  | 'riseToStand'
  | 'laugh'
  | 'injuredStand'
  | 'healFace'
  | 'showHand'
  | 'showFoot'
  | 'machiLeave'
  | 'grapple'
  | 'caught'
  | 'struggle'
  | 'phoneWalk'
  | 'checkPhone'
  | 'carry'
  | 'runDrop'
  | 'catch'
  | 'recognize'
  | 'gumCrouch'
  | 'launch'
  | 'strike'
  | 'impact'
  | 'hanging'
  | 'presentShip'
export type Repair357 = 'preBlast' | 'bare' | 'seal' | 'face' | 'hand' | 'foot'

export interface Actor357 {
  role: Role357
  at: Point
  end?: Point
  moveBetween?: [number, number]
  turn: number
  pose: Pose357
  restored?: boolean
  repair?: Repair357
  via?: Point[]
}

export type Insert357 = 'organs' | 'heart' | 'lungs'
export type CoverageKind =
  | 'windshield'
  | 'newsMonitor'
  | 'stairwell'
  | 'needle'
  | 'recoil'
  | 'puppetGap'
  | 'eyeToChest'
  | 'weightTransfer'
  | 'textureOrbit'
  | 'bungeeRise'
  | 'shipLayers'
  | 'phoneMatch'
  | 'pavilionBeam'
  | 'headFlight'
  | 'ravenWipe'
  | 'callReturn'
export type Preparation357 = 'civilOffice' | 'hunterAssignments' | 'royalTravel' | 'oitoLuggage'
export interface Shot357 {
  trimmedFrom?: number
  id: string
  frames: number
  revision?: 7
  arenaFrame?: number
  backdropChapter?: 351
  visualReference?: '351-ren' | '357-spider'
  place:
    | 'city'
    | 'smoke'
    | 'morgue'
    | 'memory'
    | 'office'
    | 'park'
    | 'news'
    | 'triage'
    | 'arena'
    | 'street'
    | 'emblem'
    | 'preparation'
  note: string
  camera?: Shot['camera']
  cameraDelay?: number
  cameraDone?: number
  beat?: string
  layer?: Insert357
  cuts?: { at: number; camera: Shot['camera']; layer?: Insert357 }[]
  actors?: Actor357[]
  speech?: {
    speaker: string
    start: number
    end: number
    text: string
    fr: string
    delivery: string
  }[]
  voiceMotion?: { speaker: string; firstFrame: number; levels: number[]; shapes?: LipShape357[] }[]
  fx?: string[]
  preparation?: Preparation357
  address?: string
  coverage?: { kind: CoverageKind; via?: Point[]; phase?: [number, number]; sourceFrames: number }
}
