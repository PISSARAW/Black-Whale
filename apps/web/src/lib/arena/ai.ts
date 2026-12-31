import { beaconDirection } from './objectives'
import { fightingHatsuRoute } from '../combat/fightingHatsu'
import { advancePursuit, needsPursuit, pursue } from './pursuit'
import { investigate, seesAcrossSector } from '../combat/sector'
import { personality, type Personality } from './personality'
import { learn, tacticalDecision } from './tactics'
import { canSeeNen } from '../combat/observation'
import { observeDecision, type Sighting } from './intel'
import { readAura } from '../combat/perception'
import { lineOfSightClear, STRIKE_RANGE } from '../combat/resolve'
import { combatReducer } from '../combat/reducer'
import { BODY_ZONES, type BodyZone, type CombatState } from '../combat/types'
import type { FighterId } from '@black-whale/clash/types'
import { aiKoZone, aiOpeningSlot, continueAiCombo } from './aiCombo'

const THINK_EVERY = 0.45
export type ArenaDifficulty = 'initiate' | 'fighter' | 'master'
export const DIFFICULTY_CADENCE: Record<ArenaDifficulty, number> = {
  initiate: 0.68,
  fighter: THINK_EVERY,
  master: 0.3,
}

export type OpponentDoctrine = 'counter' | 'binder' | 'artillery' | 'deceiver'

export const OPPONENT_DOCTRINES: Record<
  OpponentDoctrine,
  { name: string; hatsu: 'enhance' | 'bind' | 'barrage' }
> = {
  counter: { name: 'Le Contreur', hatsu: 'enhance' },
  binder: { name: "L'Entraveuse", hatsu: 'bind' },
  artillery: { name: "L'Artilleur", hatsu: 'barrage' },
  deceiver: { name: 'Le Trompeur', hatsu: 'enhance' },
}

/** Who the opponent is and how sharply it plays. Both have defaults. */
export interface ArenaOpponentOptions {
  onSighting?: (sighting: Sighting) => void
  doctrine?: OpponentDoctrine
  difficulty?: ArenaDifficulty
  fighterId?: FighterId
}

export function advanceArena(
  state: CombatState,
  dt: number,
  {
    doctrine = 'counter',
    difficulty = 'fighter',
    fighterId,
    onSighting,
  }: ArenaOpponentOptions = {},
): CombatState {
  const mind = { style: personality(fighterId, doctrine), difficulty }
  let ticked = rememberObservedStrike(
    combatReducer(advancePursuit(state), { type: 'TICK', dt }),
    mind,
  )
  if (ticked.outcome !== 'playing') return ticked
  const cadence = DIFFICULTY_CADENCE[difficulty]
  const decision = Math.floor(ticked.clock / cadence) !== Math.floor(state.clock / cadence)
  const vector = decision ? beaconDirection(ticked) : null
  if (vector) return combatReducer(ticked, { type: 'MOVE', side: 'opponent', vector })
  if (decision && needsPursuit(ticked)) return pursue(ticked)
  ticked = finishPursuit(ticked, decision)
  if (!canTrack(ticked, decision)) return searchSector(ticked, decision)

  return chooseAction(ticked, decision, { doctrine, cadence, fighterId, ...mind, onSighting })
}

function chooseAction(
  ticked: CombatState,
  decision: boolean,
  options: ArenaDecisionOptions & Pick<ArenaOpponentOptions, 'onSighting'>,
): CombatState {
  const { fighterId, difficulty, onSighting } = options
  const combo = fighterId ? continueAiCombo(ticked, fighterId, difficulty) : null
  if (!combo && !decision) return ticked
  const next = combo ?? decide(ticked, options)
  if (onSighting) {
    const sighting = observeDecision(ticked, next)
    if (sighting) onSighting(sighting)
  }
  return next
}

// Without sight the AI continues its last movement, with no new target or combo.
function canTrack(state: CombatState, decision: boolean) {
  if (state.legacySight || (!decision && !state.opponent.chain)) return true
  return (
    seesAcrossSector(state, 'opponent') &&
    lineOfSightClear(state.terrain.walls, state.opponent.position, state.player.position)
  )
}

interface ArenaDecisionOptions {
  style: Personality
  difficulty: ArenaDifficulty
  doctrine: OpponentDoctrine
  cadence: number
  fighterId?: FighterId
}

function decide(state: CombatState, options: ArenaDecisionOptions): CombatState {
  const ai = state.opponent
  if (ai.condition !== 'ready') return state
  if (ai.intent) return state
  if (shouldCoverBlinkyWounds(state)) {
    return combatReducer(state, { type: 'PLUG_WOUNDS', side: 'opponent', on: true })
  }
  if (state.player.condition !== 'ready') {
    return combatReducer(state, { type: 'MOVE', side: 'opponent', vector: [0, 0] })
  }

  const delta = [
    state.player.position[0] - ai.position[0],
    state.player.position[1] - ai.position[1],
  ] as const
  const gap = Math.hypot(delta[0], delta[1])
  const tactic = chooseTactic(state, options, gap)
  if (tactic) return tactic
  if (gap > STRIKE_RANGE - 0.2) {
    const weave = Math.floor(state.clock / 2) % 2 === 0 ? 0.42 : -0.42
    return combatReducer(state, {
      type: 'MOVE',
      side: 'opponent',
      vector: [delta[0] - delta[1] * weave, delta[1] + delta[0] * weave],
    })
  }

  return closeCombat(state, options)
}

function chooseTactic(state: CombatState, options: ArenaDecisionOptions, gap: number) {
  const { doctrine, fighterId } = options
  const tactic = tacticalDecision(state, options, gap)
  if (tactic) return tactic.tactics?.plan === null ? attack(tactic, options, true) : tactic
  if (shouldCastHatsu(state, doctrine, gap)) {
    const cast = doctrineCast(state, doctrine, fighterId)
    if (state.legacyHatsu || cast !== state) return cast
  }
}

function closeCombat(state: CombatState, options: ArenaDecisionOptions) {
  const { cadence } = options
  let current = combatReducer(state, { type: 'MOVE', side: 'opponent', vector: [0, 0] })
  const playerReading = readAura(state.opponent, state.player)
  if (playerReading.feintZone) {
    current = combatReducer(current, {
      type: 'RYU',
      side: 'opponent',
      guard: playerReading.feintZone,
    })
    return combatReducer(current, { type: 'GUARD', side: 'opponent' })
  }
  if (state.legacySight ? state.player.ko : playerReading.koZone) {
    return combatReducer(current, { type: 'KEN', side: 'opponent', on: true })
  }

  current = combatReducer(current, {
    type: 'GYO',
    side: 'opponent',
    on: current.opponent.aura > 24,
  })
  current = combatReducer(current, { type: 'MODE', side: 'opponent', mode: 'ren' })
  current = combatReducer(current, { type: 'KEN', side: 'opponent', on: false })
  const reading = readAura(current.opponent, current.player)
  const learned = state.legacyTactics ? learnedGuard(current) : null
  if (learned && Math.floor(current.clock / cadence) % 2 === 0) {
    current = combatReducer(current, { type: 'RYU', side: 'opponent', guard: learned })
  }
  const zone = openZone(reading.guard, Math.floor(current.clock / cadence))

  return chooseStrike(current, options, zone)
}

function chooseStrike(current: CombatState, options: ArenaDecisionOptions, zone: BodyZone) {
  const { doctrine, cadence, fighterId } = options
  if (current.player.recoveryWindow <= 0 && Math.floor(current.clock / THINK_EVERY) % 4 === 0) {
    if (doctrine === 'deceiver') {
      current = combatReducer(current, { type: 'IN', side: 'opponent', on: true })
    }
    return combatReducer(current, { type: 'FEINT', side: 'opponent', zone })
  }

  if (current.opponent.aura >= 35 && current.clock % 3 < THINK_EVERY) {
    const koZone =
      current.nenRules === 'clash' && fighterId
        ? aiKoZone(fighterId, Math.floor(current.clock / cadence) + 1)
        : zone
    return combatReducer(current, { type: 'KO', side: 'opponent', zone: koZone })
  }
  return attack(current, options, false)
}

function attack(state: CombatState, options: ArenaDecisionOptions, committed: boolean) {
  const { doctrine, cadence, fighterId } = options
  let current = state
  const zone = openZone(
    readAura(state.opponent, state.player).guard,
    Math.floor(state.clock / cadence),
  )
  if (committed) current = combatReducer(state, { type: 'MOVE', side: 'opponent', vector: [0, 0] })
  const hidden = committed
    ? state.opponent.in
    : doctrine === 'deceiver' ||
      (Math.floor(current.clock / THINK_EVERY) % 6 === 3 && current.opponent.aura > 30)
  current = combatReducer(current, { type: 'IN', side: 'opponent', on: hidden })
  return fighterId
    ? combatReducer(current, {
        type: 'FIGHTING_MOVE',
        side: 'opponent',
        fighterId,
        slot: aiOpeningSlot(fighterId, Math.floor(current.clock / cadence)),
        targetAt: current.player.position,
      })
    : combatReducer(current, { type: 'PREPARE_STRIKE', side: 'opponent', zone })
}

function shouldCoverBlinkyWounds(state: CombatState): boolean {
  const event = state.lastEvent
  return Boolean(
    !state.opponent.pluggingWounds &&
    state.opponent.openWounds > 0 &&
    state.opponent.openWounds <= 2 &&
    event?.attacker === 'player' &&
    event.moveId?.startsWith('shizuku:'),
  )
}

function rememberObservedStrike(
  state: CombatState,
  options: Pick<ArenaDecisionOptions, 'style' | 'difficulty'>,
): CombatState {
  const event = state.lastEvent
  if (!event || event.attacker !== 'player' || event.at === state.opponentMemory.observedEventAt)
    return state
  const concealed = strikeConcealed(state)
  if (!concealed && !state.legacyTactics) state = learn(state, event, options)
  const zones = concealed
    ? state.opponentMemory.zones
    : {
        ...state.opponentMemory.zones,
        [event.zone]: state.opponentMemory.zones[event.zone] + 1,
      }
  const ranked = BODY_ZONES.map((zone) => [zone, zones[zone]] as const).sort(
    (left, right) => right[1] - left[1],
  )
  const observations = Object.values(zones).reduce((sum, count) => sum + count, 0)
  return {
    ...state,
    opponentMemory: {
      observedEventAt: event.at,
      zones,
      hypothesis: {
        preferredZone: observations > 0 ? ranked[0][0] : null,
        confidence: observations > 0 ? ranked[0][1] / observations : 0,
        concealedAttacks: state.opponentMemory.hypothesis.concealedAttacks + Number(concealed),
        knownHatsuIds: knownAbilities(state),
      },
    },
  }
}

function knownAbilities(state: CombatState) {
  const known = state.opponentMemory.hypothesis.knownHatsuIds
  const id = state.lastHatsuBySide.player
  if (!state.legacySight || !id || state.player.in) return known
  return [...new Set([...known, id])]
}

function learnedGuard(state: CombatState): BodyZone | null {
  return state.opponentMemory.hypothesis.confidence >= 0.5
    ? state.opponentMemory.hypothesis.preferredZone
    : null
}

function shouldCastHatsu(state: CombatState, doctrine: OpponentDoctrine, gap: number): boolean {
  if (state.opponent.aura < 34 || Math.floor(state.clock / THINK_EVERY) % 7 !== 0) return false
  if (doctrine === 'binder') return gap <= 7 && state.player.bound <= 0
  if (doctrine === 'artillery') return gap > STRIKE_RANGE && gap <= 9
  return state.opponent.empowered <= 0
}

function openZone(guard: BodyZone | null, turn: number): BodyZone {
  const open = guard ? BODY_ZONES.filter((zone) => zone !== guard) : BODY_ZONES
  return open[turn % open.length]
}

function searchSector(state: CombatState, decision: boolean) {
  if (!state.environment.sector || !decision) return state
  return combatReducer(state, {
    type: 'MOVE',
    side: 'opponent',
    vector: investigate(state) ?? [0, 0],
  })
}

function finishPursuit(s: CombatState, decision: boolean) {
  if (!decision || !s.pursuit?.trail.length) return s
  return { ...s, pursuit: { ...s.pursuit, trail: [] } }
}

function doctrineCast(state: CombatState, doctrine: OpponentDoctrine, fighterId?: FighterId) {
  if (!state.legacyHatsu && fighterId && fightingHatsuRoute(fighterId, 'neutralSpecial')) {
    return combatReducer(state, {
      type: 'FIGHTING_MOVE',
      side: 'opponent',
      fighterId,
      slot: 'neutralSpecial',
      targetAt: state.player.position,
    })
  }
  const reading = readAura(state.opponent, state.player)
  return combatReducer(state, {
    type: 'HATSU',
    side: 'opponent',
    effect: OPPONENT_DOCTRINES[doctrine].hatsu,
    zone: openZone(reading.guard, Math.floor(state.clock / THINK_EVERY)),
  })
}

function strikeConcealed(state: CombatState) {
  return state.legacySight ? state.player.in && !state.opponent.gyo : !canSeeNen(state, 'opponent')
}
