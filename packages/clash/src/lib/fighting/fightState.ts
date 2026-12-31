import { createFighter } from './initialFightState'
import { carryTeamTerrain } from './teams/terrain'
import { hasMarkedTerrain } from './sunMoonMaterial'
import { carryDolphinPeople } from './dolphinPeopleWorld'
import { carryBodyDamage } from './bodyDamage'
import { carryDocumentState } from './paperDocumentRound'
import { carryIllumiFace } from './illumiDisguiseClock'
import { carryNeedleFace } from './illumiNeedleMatter'
import { carryKallutoPaper } from './kallutoSurveillance'
import { carryPaperWorld } from './kallutoMaterialWorld'
import { carryHalkenburgSoul } from './halkenburgSoulCarry'
import { carryMusseHistory } from './benjaminMusseRound'
import { carryDolphinState } from './dolphinRound'
import { carryVoiceAutopilot } from './blackVoiceRecovery'
import { restingBlackVoiceGear } from './blackVoiceTypes'
import { preserveIllumiNeedles } from './illumiEquipment'
import { keepControlScheme } from './controlScheme'
import { terrainWitnesses } from './fightWitnesses'
import { createArenaState } from './arenaTypes'
import { createBattlefield } from './preparationWorld'
import { preservePredatorKnowledge } from './predatorSeal'
import { createBiohazardInventory } from './biohazard'
import { prepareHinrighKits } from './hinrighKitFighters'
import { carryMoonlightRound } from './moonlightContract'
import { FIGHT_FPS } from './fightClock'
import { fightFormat } from './formats'
import { KAMEO_SPAWN, nextRoundKameos } from './kameos/rounds'
import { carryTskPoison } from './tsk17'
import type { ArcadeFighter, FightState } from './types'
import { restedNenPsychology } from './nenPsychologyProfiles'
import { carryBodyMemory } from './bodyMemory'
import { applyBiscuitInterRoundCare } from './illumiBiscuitUpgrades'
import { carryOpponentIntel } from './perception/opponentIntel'

function roundFighter(
  state: FightState,
  side: 'player' | 'opponent',
  health: number,
): FightState['player'] {
  const fighter = state[side]
  const isPlayer = side === 'player'
  const fresh = createFighter({
    id: state.halkSoulOrigins?.[side] ?? fighter.halkenburgOrigin ?? fighter.id,
    x: isPlayer ? 22 : 78,
    facing: isPlayer ? 1 : -1,
    health,
  })
  const withMemory = carryBodyMemory(preserveLifespan(fresh, fighter, state.frame), fighter)
  return carryTskPoison(applyBiscuitInterRoundCare(withMemory), fighter)
}

export function nextFightRound(state: FightState): FightState {
  if (state.phase !== 'finished' || state.matchWinner) return state
  const format = fightFormat(state.formatId)
  if (format.singleBout) return state
  const next = carryMoonlightRound(
    {
      ...state,
      ...terrainWitnesses(state.environment.immersive),
      battlefield: carryPaperWorld(
        carryDolphinPeople(createBattlefield(state.environment), state.battlefield),
        state,
      ),
      arena:
        state.environment.arenaInteractions || hasMarkedTerrain(state)
          ? createArenaState()
          : undefined,
      rosterGuests: undefined,
      halkSoulLinks: undefined,
      halkSoulMinds: undefined,
      halkSoulOrigins: undefined,
      throwTech: undefined,
      voconteDoors: undefined,
      parallelFuture: undefined,
      futurePerception: undefined,
      futureIllusion: undefined,
      forecastSimulation: undefined,
      lsdf: undefined,
      expulsion: undefined,
      deaths: undefined,
      attackClash: undefined,
      catsName: undefined,
      catsNameConsumed: undefined,
      catsNameFatality: undefined,
      tsk17: undefined,
      toxinClouds: undefined,
      burst: undefined,
      burstAvailable: { player: true, opponent: true },
      opponentIntel: carryOpponentIntel(state.opponentIntel),
      player: roundFighter(state, 'player', format.health),
      opponent: roundFighter(state, 'opponent', format.health),
      ...(state.kameos && {
        kameos: nextRoundKameos(state.kameos, (fighter, side) =>
          preserveLifespan(
            createFighter({ id: fighter.id, ...KAMEO_SPAWN[side], health: format.health }),
            fighter,
            state.frame,
          ),
        ),
      }),
      phase: 'ready',
      frame: 0,
      time: format.roundFrames / FIGHT_FPS,
      remainingFrames: format.roundFrames,
      frameAccumulator: 0,
      hitstop: 0,
      directMoveBuffer: undefined,
      winner: null,
      finishReason: null,
      finishingShot: undefined,
      roundNumber: state.roundNumber + 1,
      score: { player: 0, opponent: 0 },
      knockdowns: { player: 0, opponent: 0 },
      bungeeGum: null,
      gumNetwork: undefined,
      projectiles: [],
      nextProjectileId: 1,
      impact: null,
      audioContacts: undefined,
      audioInterceptions: undefined,
    },
    state,
  )
  const world =
    state.environment.immersive && !state.teamMatch ? carryTeamTerrain(state, next) : next
  return prepareHinrighKits(world, createBiohazardInventory)
}

export function preserveLifespan(
  fighter: ArcadeFighter,
  previous: ArcadeFighter,
  elapsedFrames: number,
): ArcadeFighter {
  fighter = {
    ...fighter,
    // A round break recovers one quarter; the remaining residue lasts for the match.
    nenMentalFatigue: Math.round((previous.nenMentalFatigue ?? 0) * 0.75),
    // The break halves emotional residue and recentres composure/resolve toward neutral.
    nenPsychology: restedNenPsychology(fighter.id, previous.nenPsychology),
  }
  fighter = carryHalkenburgSoul(fighter, previous)
  fighter = carryIllumiFace(fighter, previous, elapsedFrames)
  fighter = carryNeedleFace(fighter, previous)
  fighter = carryBodyDamage(fighter, previous)
  fighter = carryDocumentState(fighter, previous)
  fighter = carryDolphinState(fighter, previous)
  fighter = carryKallutoPaper(fighter, previous)
  fighter = carryMusseHistory(fighter, previous)
  fighter = carryVoiceAutopilot(
    {
      ...fighter,
      personalEncounters: previous.personalEncounters,
      gumResuscitationProgram: previous.gumResuscitationProgram,
      gumResuscitationCompleted: previous.gumResuscitationCompleted,
      blackVoiceGear: restingBlackVoiceGear(previous.blackVoiceGear),
    },
    previous,
  )
  fighter = keepControlScheme(
    preserveIllumiNeedles(preservePredatorKnowledge(fighter, previous), previous),
    previous,
  )
  return fighter.kurapika
    ? {
        ...fighter,
        kurapika: {
          ...fighter.kurapika,
          lifespanFrames: previous.kurapika?.lifespanFrames ?? 0,
        },
      }
    : fighter
}

export { createFightState, createFighter } from './initialFightState'
