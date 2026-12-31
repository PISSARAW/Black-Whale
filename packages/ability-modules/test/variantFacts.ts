import { tableMove, gameSteps } from './tableScene.js'
import type { Scene, Variant, Move } from './preparedScene.js'
import { cases } from './canonCases.js'
import type { EffectInstance } from '@black-whale/canon-engine'

const additions: Record<string, string[]> = {
  'combo-master/read-out': ['decipher'],
  'combo-master/fabricate': ['decipher'],
  'combo-master/remove-curse': ['decipher', 'fabricate'],
  'combo-master/interrupt': ['decipher'],
  'little-eye/film': ['scout'],
  'momoze-guardian-solicitation/drain': ['accept'],
  'salesale-guardian-smoke/spread-by-a-convert': ['convert'],
  'silent-majority/finish-drain': ['send-all-four'],
  'rihan-predator/devour': Array(10).fill('observe'),
  'rihan-predator/finish-seal': [...Array(10).fill('observe'), 'devour'],
  'yomotsu-hegui/consummate': ['ripen'],
  'sun-and-moon/detonate': ['mark-moon'],
  'tserriednich-guardian-lie-marks/transform': ['count-lie', 'count-lie'],
  'ripper-cyclotron/release-early': ['rotate'],
  'ripper-cyclotron/strike': ['rotate'],
  'biscuit-body-transformation/hold-true-form': ['reveal-true-form'],
  'culdcept/play-a-captured-card': ['capture'],
}
const independent = [
  'compose-without-a-season-word',
  'heal-self',
  'heal-instantly',
  'copy',
  'medical-use',
  'capture',
  'play-a-captured-card',
  'deploy-shoulder',
  'animate-crowd',
]
export function steps({ abilityId, actionId }: Variant, entry: string) {
  if (abilityId === 'contagion') return gameSteps(actionId)
  const start = actionId === entry || independent.includes(actionId) ? [] : [entry]
  return [...start, ...(additions[abilityId + '/' + actionId] ?? [])]
}
export function setup({ world, variant: { abilityId, context } }: Scene) {
  world.presences.person = {
    entity: { id: 'person', kind: 'CHARACTER' },
    locationId: 'room',
    precision: 'EXACT_ROOM',
    certainty: 'CONFIRMED',
  }
  if (abilityId === 'grimmel-the-dissonance') {
    for (const id of ['body', 'own']) {
      const mind = 'mind-' + id
      world.entities[mind] = { id: mind, kind: 'CONSCIOUSNESS', label: mind }
      world.consciousnessByBody[id] = mind
    }
  }
  world.entities.vincent = { id: 'vincent', kind: 'CHARACTER', label: 'Vincent' }
  world.entities.copy = { ...world.entities.solid!, id: 'copy' }
  const seed: EffectInstance = {
    id: 'mark',
    source: { id: 'person', kind: 'CHARACTER' },
    targets: [],
    attributes: {},
    startedAt: world.cursor,
    kind: 'CURSE',
    state: 'DORMANT',
    abilityId: 'beyond-sacrificial-curse',
  }
  if (abilityId === 'combo-master') world.effects.mark = seed
  if (abilityId === 'rihan-predator')
    world.effects.prey = {
      ...seed,
      id: 'prey',
      kind: 'CONTROL_LINK',
      state: 'ACTIVE',
      abilityId: 'secret-window',
    }
  if (abilityId === 'holy-chain')
    world.effects.scarlet = {
      ...seed,
      id: 'scarlet',
      source: { id: context.actorId, kind: 'CHARACTER' },
      kind: 'AURA_MODIFIER',
      state: 'ACTIVE',
      abilityId: 'emperor-time',
    }
  if (abilityId === 'double-face') world.abilitiesByOwner[context.actorId]!.push('order-stamp')
}
const params: Record<string, Record<string, unknown>> = {
  listen: { audibleSubjectIds: ['person'] },
  shoot: {
    fromBodyId: 'body',
    toBodyId: 'own',
    consciousnessId: 'mind-body',
    otherConsciousnessId: 'mind-own',
  },
  'strengthen-by-proximity': { proximityMeters: 2, eyeContact: true },
  'compose-without-a-season-word': {
    haiku: 'Sur le pont désert / la lumière traverse / les ombres du soir',
  },
  detach: { distanceMeters: 8 },
  'dowse-object': { objectId: 'solid' },
  'heal-instantly': { emperorTimeEffectId: 'scarlet' },
  maintain: { secondsElapsed: 2 },
  decipher: { subjectEffectId: 'mark', coPresent: true, days: 365 },
  fabricate: { subjectEffectId: 'mark', slot: 'TOOL', days: 700 },
  'remove-curse': { subjectEffectId: 'mark', slot: 'TOOL' },
  'return-through': { fromLocationId: 'other', kachoOpensReturn: true, fullyExited: false },
  open: { visitedLocationIds: ['other'], locationId: 'other' },
  'run-two-abilities': { targetAbilityId: 'order-stamp' },
  'keep-the-hands-free': { bookClosed: true },
  film: { observedEntityIds: ['person'] },
  hold: { distanceMeters: 3, secondsElapsed: 2 },
  'act-on-the-prediction': { distanceMeters: 2 },
  'move-free-object': {
    objectId: 'solid',
    objectHeld: false,
    harmsOthers: false,
    distanceMeters: 1,
  },
  report: { overheardFactIds: ['heard-message'] },
  'deploy-shoulder': { touched: true },
  replay: { owlId: 'secret-window-owl' },
  'reset-quota': { nextDay: true },
  accept: { consented: true },
  'finish-drain': { bodyId: 'body', inRange: true, secondsElapsed: 11 },
  'send-all-four': { inRange: true },
  devour: { preyEffectId: 'prey' },
  'finish-seal': { elapsedHours: 48 },
  ripen: { days: 3 },
  consummate: { bodyId: 'own', ritualCompleted: true },
  restraint: { warned: true },
  'restrain-a-crowd': { warned: true },
  'spawn-guard': { intruderId: 'person', crimeSeverity: 'murder' },
  expel: { intruderId: 'person' },
  accrue: { days: 10 },
  transfer: { holderId: 'guest1', amount: 3, leftContact: true, rightContact: true },
  'animate-crowd': { cohortId: 'puppets', memberIds: ['solid', 'copy'] },
  command: { order: 'stop' },
  'command-by-phone': { order: 'stop' },
  'aim-at-a-single-target': { audible: true },
  'drop-on-a-zone': { audible: true },
  rotate: { rotations: 2 },
  spring: { desireSatisfied: true },
  capture: { targetAbilityId: 'secret-window' },
  'play-a-captured-card': { targetAbilityId: 'secret-window' },
  deliver: { parcelId: 'solid' },
  'choose-the-exit-point': { exitPoint: 'wall' },
  'treat-self': { elapsedMinutes: 30, uninterrupted: true },
  treat: { elapsedMinutes: 30, uninterrupted: true },
  'ship-a-person': { cargoId: 'person' },
  ship: { cargoId: 'solid' },
  pack: { damage: 3 },
  boost: { targetAbilityId: 'secret-window' },
}
const targets: Record<string, string[]> = {
  'carry-a-passenger': ['prince-kacho'],
  'heal-self': ['own'],
  copy: ['solid'],
  'medical-use': ['person'],
  enlist: ['vincent'],
  'run-two-abilities': [],
  'keep-the-hands-free': [],
  'treat-self': [],
  'send-all-four': ['person'],
  'finish-drain': ['person'],
  'deploy-shoulder': ['person'],
  convert: ['person'],
  'spread-by-a-convert': ['guest1'],
  'mark-moon': ['guest1'],
}
function situational(scene: Scene, action: string, active: EffectInstance[]) {
  const { abilityId } = scene.variant
  if (action === 'decipher' && scene.variant.actionId === 'interrupt') return { days: 1 }
  if (action === 'drain') return { effectId: active.find((e) => e.kind === 'CONTROL_LINK')?.id }
  if (abilityId === 'saiyu-priest-staff') return { lengthMeters: 3 }
  if (abilityId === 'silent-majority' && action === 'bite') return { snakes: 2, inRange: true }
  if (abilityId === 'salesale-guardian-smoke')
    return {
      effectId: active.find((e) => e.attributes.memberIds)?.id,
      exposureSeconds: 7200,
      exposureComplete: true,
      holdingBreath: false,
      carrierId: 'person',
    }
  return triggerFacts(action, active)
}

function triggerFacts(action: string, active: EffectInstance[]) {
  if (action === 'detonate') return { marksTouching: true, otherEffectId: active[1]?.id }
  if (action === 'narrow-down')
    return { guidingNumber: active[0]?.attributes.guidingNumber, retryReady: true }
  if (action === 'trigger') return { violatedRule: 'silence', bodyId: 'own', killerId: 'body' }
  return {}
}
function background({ world, variant }: Scene, action: string) {
  if (
    action === 'creator-died' ||
    (action === 'trigger' && variant.abilityId === 'beyond-sacrificial-curse')
  )
    world.bodyStates.body = 'DEAD'
  if (action === 'trigger' && variant.abilityId === 'cats-name') world.bodyStates.own = 'DEAD'
  if (action === 'replay')
    world.knowledgeByObserver['secret-window-owl'] = {
      conversation: {
        factId: 'conversation',
        state: 'KNOWN',
        acquiredAt: world.cursor,
        confidence: 1,
      },
    }
}
export function facts(scene: Scene, action: string): Move {
  const {
    world,
    variant: { abilityId, context },
  } = scene
  if (abilityId === 'contagion') return tableMove(scene, action)
  const entry = cases.find((row) => row[0] === abilityId)![1]
  if (entry === action) return { action }
  background(scene, action)
  const active = Object.values(world.effects).filter(
    (e) => e.abilityId === abilityId && e.state !== 'ENDED',
  )
  const parameters = {
    effectId: active[0]?.id,
    locationId: 'room',
    ...params[action],
    ...situational(scene, action, active),
  }
  const fallback = context.targets.length ? context.targets : ['person']
  return {
    action,
    targets: abilityId === 'silent-majority' ? ['person'] : (targets[action] ?? fallback),
    parameters,
  }
}
