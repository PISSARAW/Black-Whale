import { prepareHisokaAsphyxia } from './asphyxiaPreparation'
import { prepareFortuneScenario } from './ghostwriterScenario'
import { prepareBodyDamage } from './bodyDamage'
import { personalPaperKit } from './kallutoMaterials'
import { prepareMusseHistory } from './benjaminMusseScenario'
import { createBlackVoiceGear } from './blackVoiceTypes'
import { createWritingKit } from './bashoMaterials'
import { setupIllumiNeedles } from './illumiEquipment'
import { applyControlSchemes, type ControlSchemes } from './controlScheme'
import { terrainWitnesses } from './fightWitnesses'
import { createTrainingState } from './trainingTypes'
import { createArenaState } from './arenaTypes'
import { createBattlefield, personalEquipment } from './preparationWorld'
import { createBiohazardDevices } from './scenarioEquipment'
import { createBiohazardInventory } from './biohazard'
import { prepareHinrighKits } from './hinrighKitFighters'
import { createBenjaminBaton } from './benjaminBaton'
import { createChrolloBook } from './chrolloBook'
import { prepareDeathMatchLoadout } from './heavensDeathMatch/loadout'
import { prepareDeathMatchWorld } from './heavensDeathMatch/prepare'
import { createKurapika } from './chainOwnership'
import { createFightEnvironment, type FightEnvironment } from './fightEnvironment'
import { createPainPacker } from './feitanPain'
import { FIGHT_FPS } from './fightClock'
import { DEFAULT_FIGHT_FORMAT, fightFormat, type FightFormatId } from './formats'
import { createFightingNen } from './nen'
import type { ArcadeFighter, FightMode, FightState, FighterId } from './types'
import { initialNenPsychology } from './nenPsychologyProfiles'
import { createFightIntel } from './perception/opponentIntel'

interface CreateFightOptions {
  formatId?: FightFormatId
  mode?: FightMode
  environment?: Partial<FightEnvironment>
  /** Per-side command scheme (controlScheme.ts); omitted sides stay simplified. */
  controls?: ControlSchemes
}

export function createFightState(
  playerId: FighterId,
  opponentId: FighterId,
  options: FightFormatId | CreateFightOptions = DEFAULT_FIGHT_FORMAT,
): FightState {
  const formatId =
    typeof options === 'string' ? options : (options.formatId ?? DEFAULT_FIGHT_FORMAT)
  const mode = typeof options === 'string' ? 'versus-ai' : (options.mode ?? 'versus-ai')
  const format = fightFormat(formatId)
  const environment = createFightEnvironment(typeof options === 'string' ? {} : options.environment)
  const created = setupIllumiNeedles({
    ...terrainWitnesses(environment.immersive),
    training: mode === 'training' ? createTrainingState(format.health) : undefined,
    arena: environment.arenaInteractions ? createArenaState() : undefined,
    battlefield: createBattlefield(environment),
    environment,
    formatId,
    mode,
    player: createFighter({ id: playerId, x: 22, facing: 1, health: format.health }),
    opponent: createFighter({ id: opponentId, x: 78, facing: -1, health: format.health }),
    phase: 'ready',
    frame: 0,
    time: format.roundFrames / FIGHT_FPS,
    remainingFrames: format.roundFrames,
    frameAccumulator: 0,
    hitstop: 0,
    rng: seedFor(playerId, opponentId),
    winner: null,
    matchWinner: null,
    roundNumber: 1,
    roundsWon: { player: 0, opponent: 0 },
    finishReason: null,
    score: { player: 0, opponent: 0 },
    knockdowns: { player: 0, opponent: 0 },
    bungeeGum: null,
    projectiles: [],
    nextProjectileId: 1,
    impact: null,
    burstAvailable: { player: true, opponent: true },
    opponentIntel: createFightIntel(),
  })
  return applyControlSchemes(
    prepareHinrighKits(
      prepareHisokaAsphyxia(
        prepareFortuneScenario(
          prepareBodyDamage(
            prepareMusseHistory(prepareDeathMatchWorld(prepareDeathMatchLoadout(created))),
          ),
        ),
      ),
      createBiohazardInventory,
    ),
    typeof options === 'string' ? undefined : options.controls,
  )
}

export function createFighter(options: {
  id: FighterId
  x: number
  facing: -1 | 1
  health: number
}): ArcadeFighter {
  return {
    ...options,
    equipment: personalEquipment(options.id),
    writingKit:
      options.id === 'basho'
        ? createWritingKit(`${options.facing === 1 ? 'player' : 'opponent'}:basho:kit`)
        : undefined,
    blackVoiceGear:
      options.id === 'chrollo'
        ? createBlackVoiceGear(options.facing === 1 ? 'player' : 'opponent')
        : undefined,
    maxHealth: options.health,
    paperKit: personalPaperKit(options.id, options.facing),
    biohazard: options.id === 'hinrigh' ? createBiohazardInventory() : undefined,
    biohazardDevices: initialDeviceKit(options.id),
    kurapika: options.id === 'kurapika' ? createKurapika() : undefined,
    y: 0,
    velocityY: 0,
    burstZetsuFrames: 0,
    aura: 55,
    nenMentalFatigue: 0,
    nenPsychology: initialNenPsychology(options.id),
    nen: createFightingNen(),
    pose: 'idle',
    hitStun: 0,
    blockStun: 0,
    blocking: false,
    guardFrames: 0,
    ryuWindow: 0,
    knockdownFrames: 0,
    wakeupInvulnerableFrames: 0,
    reversalWindow: 0,
    comboHits: 0,
    comboDamage: 0,
    juggleCount: 0,
    auraExhausted: false,
    hatsuChargeFrames: 0,
    chrolloBook: options.id === 'chrollo' ? createChrolloBook() : undefined,
    hatsuEffects: {
      ...emptyHatsuEffects(),
      baton: options.id === 'benjamin' ? createBenjaminBaton() : null,
      painPacker: options.id === 'feitan' ? createPainPacker() : null,
    },
    attack: null,
    bufferedAttack: null,
  }
}

function emptyHatsuEffects(): ArcadeFighter['hatsuEffects'] {
  return {
    painPacker: null,
    forcedZetsuFrames: 0,
    contagionFrames: 0,
    contagionStacks: 0,
    baton: null,
    senseSeals: 0,
    blinkyFrames: 0,
    cohortWillFrames: 0,
    arrowNocked: 0,
    possessedFrames: 0,
    sunMark: 0,
    moonMark: 0,
    manipulatedFrames: 0,
    isolationFrames: 0,
    cyclotronTurns: 0,
    stitchedFrames: 0,
    restrainedFrames: 0,
    entrancedFrames: 0,
    teleportDodges: 0,
    wormDodges: 0,
    kachoGuards: 0,
    desireFrames: 0,
    momozeFrames: 0,
    smokeFrames: 0,
    coinCharges: 0,
    gidalCurseFrames: 0,
    synthesisFrames: 0,
    eyeWogFrames: 0,
    witnessedHatsu: null,
    stolenHatsu: null,
    hatsuStolen: 0,
  }
}

function seedFor(playerId: FighterId, opponentId: FighterId): number {
  let seed = 2166136261
  for (const character of `${playerId}:${opponentId}`) {
    seed = Math.imul(seed ^ character.charCodeAt(0), 16777619)
  }
  return seed >>> 0
}

function initialDeviceKit(id: FighterId) {
  return id === 'hinrigh' ? createBiohazardDevices() : undefined
}
