import type { PerspectiveCamera, Scene, WebGLRenderer } from 'three'
import { prepareInvitation } from './openingInvitation'
import { prepareFirstScript } from './openingFirstScript'
import { prepareCometReturn } from './openingCometReturn'
import { prepareSalassaIntervention } from './openingSalassaIntervenes'
import { prepareLiveDub } from './openingLiveDub'
import { prepareFounding } from './openingFounding'
import { prepareLeadership } from './openingLeadership'
import { prepareTroupeDecision } from './openingTroupeDecision'
import { prepareThreeYears } from './openingThreeYears'
import { prepareSalassaVigil } from './openingSalassaVigil'
import { prepareDiscovery } from './openingDiscovery'
import { prepareForestSearch } from './openingForestSearch'
import { prepareSearchCall } from './openingSearchCall'
import { prepareSalassaAbsence } from './openingSalassaAbsence'
import { prepareTroupeDream } from './openingTroupeDream'
import { prepareTroupeBeginnings } from './openingTroupeBeginnings'
import { prepareAfterScreening } from './openingAfterScreening'
import { prepareMissionFinale } from './openingMissionFinale'
import { prepareMissionLive } from './openingMissionLive'
import { prepareMissionResumption } from './openingMissionResumption'
import { prepareScreeningBreakdown } from './openingScreeningBreakdown'
import { prepareScreeningStart } from './openingScreeningStart'
import { prepareScreeningDay } from './openingScreeningDay'
import { prepareRecording } from './openingRecording'
import {
  meteorOathCamera,
  oathSceneAt,
  playMeteorOath,
  prepareMeteorOath,
} from './openingMeteorOath'
import { playbackCamera, playbackSceneAt, playPlayback, preparePlayback } from './openingPlayback'

import {
  discoveryCamera,
  discoveryFeed,
  discoverySceneAt,
  playRangerDiscovery,
  prepareRangerDiscovery,
} from './openingRangerDiscovery'

type Voice = readonly (number | undefined)[]

interface LateSegment {
  camera(camera: PerspectiveCamera, t: number): number
  play(t: number, voice: Voice): void
  scene(t: number): Scene
  feed?(renderer: WebGLRenderer, t: number): void
}

export function prepareLateSegment(offset: number): LateSegment | null {
  if (offset === 120) {
    const stage = prepareMeteorOath()
    return {
      camera: (camera: PerspectiveCamera, t: number) => meteorOathCamera(camera, stage, t),
      play: (t: number, voice: Voice) => playMeteorOath(stage, t, voice),
      scene: (t: number) => oathSceneAt(stage, t),
    }
  }
  if (offset === 140) {
    const stage = preparePlayback()
    return {
      camera: (camera: PerspectiveCamera, t: number) => playbackCamera(camera, stage, t),
      play: (t: number, voice: Voice) => playPlayback(stage, t, voice),
      scene: (t: number) => playbackSceneAt(stage, t),
    }
  }
  if (offset === 160) {
    const stage = prepareRangerDiscovery()
    return {
      camera: (camera, t) => discoveryCamera(camera, stage, t),
      play: (t, voice) => playRangerDiscovery(stage, t, voice),
      scene: (t) => discoverySceneAt(stage, t),
      feed: (renderer, t) => discoveryFeed(stage, renderer, t),
    }
  }
  if (offset === 180) return prepareInvitation()
  if (offset === 200) return prepareFirstScript()
  if (offset === 220) return prepareCometReturn()
  if (offset === 240) return prepareRecording()
  if (offset === 260) return prepareScreeningDay()
  if (offset === 280) return prepareSalassaIntervention()
  if (offset === 300) return prepareScreeningStart()
  if (offset === 320) return prepareScreeningBreakdown()
  if (offset === 340) return prepareLiveDub()
  if (offset === 360) return prepareMissionResumption()
  if (offset === 380) return prepareMissionLive()
  if (offset === 400) return prepareMissionFinale()
  if (offset === 420) return prepareAfterScreening()
  if (offset === 470) return prepareTroupeBeginnings()
  if (offset === 520) return prepareTroupeDream()
  if (offset === 570) return prepareSalassaAbsence()
  if (offset === 620) return prepareSearchCall()
  if (offset === 670) return prepareForestSearch()
  if (offset === 720) return prepareDiscovery()
  if (offset === 770) return prepareSalassaVigil()
  if (offset === 970) return prepareFounding()
  if (offset === 920) return prepareLeadership()
  if (offset === 870) return prepareTroupeDecision()
  if (offset === 820) return prepareThreeYears()
  return null
}
