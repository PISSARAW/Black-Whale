import * as THREE from 'three'
import { avCut, avEncounterCamera, playAvEncounter, prepareAvEncounter } from './openingAvEncounter'
import {
  backToNave,
  councilCut,
  councilMemoryCamera,
  playCouncilMemory,
  prepareCouncilMemory,
} from './openingCouncilMemory'
import { playRizoleScene, prepareRizoleScene, rizoleCamera, rizoleSceneAt } from './openingRizole'

export function prepareMeteorOath() {
  const prior = prepareRizoleScene()
  const council = prepareCouncilMemory(prior.scene)
  const av = prepareAvEncounter()
  return { prior, council, av }
}
type Oath = ReturnType<typeof prepareMeteorOath>
type Voice = readonly (number | undefined)[]

export function playMeteorOath(stage: Oath, t: number, voice: Voice) {
  if (t >= avCut) {
    playAvEncounter(stage.av, t, voice)
    return
  }
  const inNave = t >= backToNave
  const sceneTime = inNave ? 106.49 + 0.53 * (t - backToNave) : 120
  playRizoleScene(stage.prior, sceneTime, voice)
  playCouncilMemory(stage.council, t)
  if (t >= councilCut && t < backToNave) {
    stage.prior.church.sky.intensity = 0.14
    stage.prior.church.light.intensity = 0.075
    stage.prior.bounce.intensity = 0
    stage.prior.rim.intensity = 0
  }
}

export function meteorOathCamera(camera: THREE.PerspectiveCamera, stage: Oath, t: number) {
  if (t >= avCut) return avEncounterCamera(camera, stage.av, t)
  if (t < councilCut) return rizoleCamera(camera, stage.prior, t)
  if (t < backToNave) return councilMemoryCamera(camera, stage.council, t)
  return rizoleCamera(camera, stage.prior, 110.8 + (t - backToNave) * 0.24)
}

export function oathSceneAt(stage: Oath, t: number) {
  if (t < councilCut) return rizoleSceneAt(stage.prior, t)
  return t < avCut ? stage.prior.scene : stage.av.scene
}
