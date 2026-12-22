import { HATSU_PROFILES, type HatsuInteractionKind } from '../nen/hatsuRegistry'
import { worksInArena } from './hatsu'

// These require facts that a two-person, nonlethal duel cannot supply.
// Keep the full contracts for scenarios, the book and training.
const requiredScene = new Map([
  ['cats-name', 'direct-killing'],
  ['benjamin-baton', 'death-of-loyal-soldier'],
  ['contagion', 'negotiation-and-infection'],
  ['grimmel-the-dissonance', 'marked-cohort'],
  ['lsdf', 'hideout-and-morena'],
  ['stealth-dolphin', 'loan-and-emperor-time'],
  ['combo-master', 'cumulative-co-presence'],
  ['magical-esthetician-cookie', 'uninterrupted-treatment'],
  ['silent-majority', 'possessed-host-and-victim'],
  ['luini-spatial-teleportation', 'visited-place-and-sealed-anchor'],
  ['damage-sweet-home', 'physical-damage-sink'],
  ['yomotsu-hegui', 'ritual-and-sacrifice'],
])
export const requiresScene = (id: string) => requiredScene.has(id)

export function canCarryInDuel(kind: HatsuInteractionKind) {
  const profile = HATSU_PROFILES.find((p) => p.kind === kind)
  return !!profile && worksInArena(kind) && !requiresScene(profile.id)
}
