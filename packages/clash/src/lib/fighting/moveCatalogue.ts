import { declareMoveCombatRules } from './moveCombatRules'
import { tunePhysicalCombat } from './physicalCombatProfiles'
import { attachMoveFollowUps } from './moveFollowUps'
import { attachAlternateSignature } from './alternateSignatureAttacks'
import { tuneBeyondMoveset } from './beyondMoveset'
import { tuneKallutoMoveset } from './kallutoMoveset'
import { tuneVoconteMoveset } from './voconteMoveset'
import { tuneBonolenovMoveset } from './bonolenovMovesetTuning'
import { tuneIllumiMoveset } from './illumiMoveset'
import { tuneMachiMoveset } from './machiMoveset'
import { tuneZakuroMoveset } from './bloodyMaryMoveset'
import { tuneBiohazardMoveset } from './biohazardMoveset'
import { tunePreparationMoveset } from './preparationMoveset'
import { tuneLynchMoveset } from './lynchMoveset'
import { tuneBlinkyMoveset } from './blinkyMoveset'
import { tunePhinksMoveset } from './phinksMoveset'
import { tuneGelMoveset } from './gelMoveset'
import { tuneCamillaMoveset } from './camillaMoveset'
import { tuneThetaMoveset } from './thetaMoveset'
import { tuneMelodyMoveset } from './melodyMoveset'
import { tuneParallelFutureMoveset } from './parallelFutureMoveset'
import { tuneBashoMoveset } from './bashoMoveset'
import { tuneLonghiMoveset } from './longhiMoveset'
import { tuneChrolloMoveset } from './chrolloMoveset'
import { tuneKurapikaMoveset } from './kurapikaMoveset'
import { tuneHisokaMoveset } from './hisokaMoveset'
import { tuneFurykovMoveset } from './furykovMoveset'
import { tuneBenjaminMoveset } from './benjaminMoveset'
import { tuneFranklinMoveset } from './franklinMoveset'
import { moveId } from './movesetFactory'
import type { FighterMove, FighterMoveset } from './movesetTypes'
import { capGroundedLinkLoops } from './duelComboDerivedGrammar'
import { GON_MOVESET } from './gonMoveset'
import { WAVE_FOUR_MOVESETS_A } from './movesetWaveFourA'
import { WAVE_FOUR_MOVESETS_B } from './movesetWaveFourB'
import { ROSTER_FINAL_MOVESETS } from './movesetRosterFinal'
import { WAVE_ONE_MOVESETS_A } from './movesetWaveOneA'
import { WAVE_ONE_MOVESETS_B } from './movesetWaveOneB'
import { WAVE_THREE_MOVESETS_A } from './movesetWaveThreeA'
import { WAVE_THREE_MOVESETS_B } from './movesetWaveThreeB'
import { WAVE_TWO_MOVESETS_A } from './movesetWaveTwoA'
import { WAVE_TWO_MOVESETS_B } from './movesetWaveTwoB'
import type { FighterId, MoveSlot } from './types'

const WAVE_ONE_MOVESETS = [...WAVE_ONE_MOVESETS_A, ...WAVE_ONE_MOVESETS_B]

const WAVE_TWO_MOVESETS = [...WAVE_TWO_MOVESETS_A, ...WAVE_TWO_MOVESETS_B]

const WAVE_THREE_MOVESETS = [...WAVE_THREE_MOVESETS_A, ...WAVE_THREE_MOVESETS_B]

const WAVE_FOUR_MOVESETS = [...WAVE_FOUR_MOVESETS_A, ...WAVE_FOUR_MOVESETS_B]

const ALL_MOVESETS = [
  GON_MOVESET,
  ...WAVE_ONE_MOVESETS,
  ...WAVE_TWO_MOVESETS,
  ...WAVE_THREE_MOVESETS,
  ...WAVE_FOUR_MOVESETS,
  ...ROSTER_FINAL_MOVESETS,
]

const MOVESETS = new Map<FighterId, FighterMoveset>(
  ALL_MOVESETS.map(tuneBeyondMoveset)
    .map(tunePreparationMoveset)
    .map(tuneIllumiMoveset)
    .map(tuneBiohazardMoveset)
    .map(tuneMachiMoveset)
    .map(tuneCamillaMoveset)
    .map(tuneParallelFutureMoveset)
    .map(tuneVoconteMoveset)
    .map(tunePhinksMoveset)
    .map(tuneBenjaminMoveset)
    .map(tuneChrolloMoveset)
    .map(tuneKurapikaMoveset)
    .map(tuneMelodyMoveset)
    .map(tuneLynchMoveset)
    .map(tuneThetaMoveset)
    .map(tuneBlinkyMoveset)
    .map(tuneKallutoMoveset)
    .map(tuneGelMoveset)
    .map(tuneFranklinMoveset)
    .map(tuneLonghiMoveset)
    .map(tuneBashoMoveset)
    .map(tuneZakuroMoveset)
    .map(tuneChrolloMoveset)
    .map(tuneHisokaMoveset)
    .map(tuneFurykovMoveset)
    .map(tuneBonolenovMoveset)
    .map(declareMoveCombatRules)
    .map(tunePhysicalCombat)
    // Reference routes are authored globally and may still contain the old
    // finisher links. Re-apply Cyclotron's canon boundary after that pass.
    .map(tunePhinksMoveset)
    .map(capGroundedLinkLoops)
    .map(attachMoveFollowUps)
    .map(attachAlternateSignature)
    .map((moveset) => [moveset.fighterId, moveset]),
)

const MOVES = new Map(
  [...MOVESETS.values()].flatMap((moveset) => [
    ...moveset.moves.map((move) => [move.id, move] as const),
    ...(moveset.signatureOpening
      ? [[moveset.signatureOpening.id, moveset.signatureOpening] as const]
      : []),
    ...(moveset.followUps?.map((entry) => [entry.id, entry.move] as const) ?? []),
  ]),
)

export const WAVE_ONE_FIGHTERS = WAVE_ONE_MOVESETS.map((moveset) => moveset.fighterId)

export const WAVE_TWO_FIGHTERS = WAVE_TWO_MOVESETS.map((moveset) => moveset.fighterId)

export const WAVE_THREE_FIGHTERS = WAVE_THREE_MOVESETS.map((moveset) => moveset.fighterId)

export const WAVE_FOUR_FIGHTERS = WAVE_FOUR_MOVESETS.map((moveset) => moveset.fighterId)

export const ROSTER_FINAL_FIGHTERS = ROSTER_FINAL_MOVESETS.map((moveset) => moveset.fighterId)

export function movesetFor(fighterId: FighterId): FighterMoveset | null {
  return MOVESETS.get(fighterId) ?? null
}

export function moveById(id?: string): FighterMove | null {
  return id ? (MOVES.get(id) ?? null) : null
}

export function moveForSlot(fighterId: FighterId, slot: MoveSlot): FighterMove | null {
  return moveById(moveId(fighterId, slot))
}
