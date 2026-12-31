import { SECOND_SIGNATURE_COMBOS } from './signatureCombosSecond'
import type { ArsenalCommand } from '@black-whale/clash/retrospectiveTypes'
import type { CombatFighter } from '@black-whale/clash/combatRoutes'
import type { FighterId, MoveSlot } from '@black-whale/clash/types'
import type { SignatureLotStep } from './signatureLotSteps'
import type { SignatureLot2Step } from './signatureLot2Steps'
import type { SignatureMotionStep } from './signatureMotionSteps'
import { BOOK_AND_ARMY_SIGNATURES } from './signatureCombosBookArmy'
import { BISCUIT_AND_PHINKS_SIGNATURES } from './signatureCombosBiscuitPhinks'
import { SENSES_SIGNATURE_COMBOS } from './signatureCombosSenses'
import { ARMORY_SIGNATURE_COMBOS } from './signatureCombosArmory'
import { TROUPE_ZOLDYCK_SIGNATURES } from './signatureCombosTroupeZoldyck'
import { HUNTERS_SIGNATURES } from './signatureCombosHunters'
import { LOT2A_SIGNATURES } from './signatureCombosLot2A'
import { LOT2B_SIGNATURES } from './signatureCombosLot2B'
import { LOT3A_SIGNATURES } from './signatureCombosLot3A'
import { LOT3B_SIGNATURES } from './signatureCombosLot3B'
import { ALTERNATE_SIGNATURE_COMBOS } from './signatureCombosAlternate'

type SignatureAttackId = `${FighterId}:${string}`

/**
 * Signature combos (SIGNATURE_COMBOS.md): one combo counter from the first hit to the last,
 * through real commands. Movements and Hatsu commands are steps of their own. The rules they
 * rely on are general: accélération (dashCancel.ts), combo capture (throwRules.ts), Emperor
 * Time during a capture (kurapikaActions.ts) and tension élastique (elasticHold.ts).
 */
export type SignatureStep =
  /** `hit: false` marks a technique that moves bodies without striking (recall, rebound). */
  /** `hits`: contacts the move must land, for a volley (each bullet is one hit of the combo). */
  | { move: MoveSlot; hit?: false; hits?: number }
  | { signatureAttack: SignatureAttackId }
  /**
   * `through` crosses the other body (signatureCrossing.ts); `free`: a dash from neutral, not
   * an accélération; `low`: Phinks's low dodge (down held).
   */
  | { dash: 'back' | 'forward' | 'through'; free?: true; low?: true }
  | { emperor: true }
  | { command: ArsenalCommand }
  /** Parallel Future: close the eyes in Zetsu, wait for the vision, open them to diverge. */
  | { future: 'close' | 'vision' | 'open' }
  /** The opponent strikes back with this move; the step ends once the player is hurt. */
  | { riposte: MoveSlot }
  /** The fighter's ranged attack; `hits` is the number of projectiles that must land. */
  | { ranged: true; hits: number }
  /** Biscuit reveals her natural body: a state for the round, not a strike (biscuitForm.ts). */
  | { trueForm: true }
  | SignatureMotionStep
  | SignatureLotStep
  | SignatureLot2Step

/** Preparation also lets the opponent fire its ranged attack (a projectile to capture). */
export type SignaturePreparationStep = SignatureStep | { incoming: true }

export interface SignatureCombo {
  id: string
  fighter: CombatFighter
  /** Reference opponent of the demonstration and the tests. */
  opponent: FighterId
  /** Academy distance for routes designed to demonstrate their own reach. */
  initialGap?: number
  title: readonly [string, string]
  requirement: readonly [string, string]
  /** Played and settled before the combo: marks, pages and cards are never spontaneous. */
  preparation?: readonly SignaturePreparationStep[]
  steps: readonly SignatureStep[]
}

const VERDICT_OPENING: readonly SignatureStep[] = [
  { move: 'lowLight' },
  { move: 'forwardLight' },
  { move: 'standingHeavy' },
  { dash: 'back' },
  { move: 'backHeavy' },
  { move: 'forwardSpecial' },
  { dash: 'forward' },
]

const FIRST_SIGNATURE_COMBOS: readonly SignatureCombo[] = [
  {
    id: 'kurapika:scarlet-verdict',
    fighter: 'kurapika',
    opponent: 'hisoka',
    title: ['Verdict écarlate', 'Scarlet Verdict'],
    requirement: [
      'Direct bas, Pendule rasant, Crochet au corps, accélération arrière, Rappel du geôlier, Fouet divinatoire, accélération avant, Verdict écarlate, Emperor Time pendant la capture, Judgment Chain. 59 aura au total.',
      'Low Straight, Low Pendulum, Body Hook, back accélération, Jailer Recall, Dowsing Whip, forward accélération, Scarlet Verdict, Emperor Time during the capture, Judgment Chain. 59 aura in all.',
    ],
    steps: [...VERDICT_OPENING, { move: 'throw' }, { emperor: true }, { move: 'finisher' }],
  },
  {
    id: 'kurapika:scarlet-verdict-troupe',
    fighter: 'kurapika',
    opponent: 'chrollo',
    title: ['Verdict écarlate · Brigade', 'Scarlet Verdict · Troupe'],
    requirement: [
      'Contre un membre de la Brigade seulement : Chain Jail remplace la capture. Sur tout autre adversaire, Chain Jail reste soumise à son serment et tue Kurapika.',
      'Against a Troupe member only: Chain Jail replaces the capture. On any other opponent, Chain Jail stays bound by its vow and kills Kurapika.',
    ],
    steps: [
      ...VERDICT_OPENING,
      { move: 'neutralSpecial' },
      { emperor: true },
      { move: 'finisher' },
    ],
  },
  {
    id: 'hisoka:elastic-murder',
    fighter: 'hisoka',
    opponent: 'chrollo',
    title: ['Élastique meurtrier', 'Elastic Murder'],
    requirement: [
      'Entaille de carte, Attache Bungee Gum, accélération arrière pour tendre le lien, Carte basse, Rappel élastique, Tête de marteau, ancrage au plafond, Rebond de gomme vertical, Trapèze meurtrier, Exécution élastique. Une barre d’aura pleine : le Rappel et le Rebond coûtent 5, l’Exécution 40, tant que la cible reste prise.',
      'Card Slash, Bungee Gum Attach, back accélération to stretch the link, Low Card Cut, Elastic Recall, Hammerhead, ceiling anchor, vertical Gum Rebound, Deadly Trapeze, Elastic Execution. A full aura bar: Recall and Rebound cost 5 and the Execution 40 while the target stays caught.',
    ],
    steps: [
      { move: 'standingLight' },
      { move: 'neutralSpecial' },
      { dash: 'back' },
      { move: 'lowLight' },
      { move: 'forwardSpecial', hit: false },
      { move: 'forwardHeavy' },
      { command: { action: 'gum-anchor', target: 'ceiling' } },
      { move: 'backSpecial', hit: false },
      { move: 'airHeavy' },
      { move: 'finisher' },
    ],
  },
  ...BOOK_AND_ARMY_SIGNATURES,
  ...BISCUIT_AND_PHINKS_SIGNATURES,
  ...SENSES_SIGNATURE_COMBOS,
  ...ARMORY_SIGNATURE_COMBOS,
]

export const SIGNATURE_COMBOS: readonly SignatureCombo[] = [
  ...FIRST_SIGNATURE_COMBOS,
  ...SECOND_SIGNATURE_COMBOS,
  ...TROUPE_ZOLDYCK_SIGNATURES,
  ...HUNTERS_SIGNATURES,
  ...LOT2A_SIGNATURES,
  ...LOT2B_SIGNATURES,
  ...LOT3A_SIGNATURES,
  ...LOT3B_SIGNATURES,
  ...ALTERNATE_SIGNATURE_COMBOS,
]

export const signatureCombosFor = (fighter: FighterId) =>
  SIGNATURE_COMBOS.filter((combo) => combo.fighter === fighter)

export function signatureCombo(id: string): SignatureCombo {
  const combo = SIGNATURE_COMBOS.find((entry) => entry.id === id)
  if (!combo) throw Error('Unknown signature combo')
  return combo
}

/** Full move IDs in contact order, including one entry per expected projectile. */
export const signatureHits = (combo: SignatureCombo): string[] =>
  combo.steps.flatMap((step) => {
    if ('signatureAttack' in step) return [step.signatureAttack]
    if ('ranged' in step) return Array<string>(step.hits).fill(`${combo.fighter}:ranged`)
    if (!('move' in step) || step.hit === false) return []
    return Array<string>(step.hits ?? 1).fill(`${combo.fighter}:${step.move}`)
  })

/**
 * Expected combo counter of each striking step. A riposte, or closing the eyes for a
 * vision, is a deliberate break: the next strike opens a new combo.
 */
/** Contacts a move step must land: none for a technique that only moves bodies. */
function moveHits(step: SignatureStep): number {
  if ('signatureAttack' in step) return 1
  if (!('move' in step) || step.hit === false) return 0
  return step.hits ?? 1
}

function breaksCombo(step: SignatureStep): boolean {
  if ('riposte' in step || 'disobey' in step || 'fatalRiposte' in step) return true
  if ('melody' in step) return step.melody === 'play'
  if ('future' in step) return step.future === 'close'
  if ('astral' in step) return step.astral === 'project'
  return 'dance' in step && step.dance === 'jupiter'
}

export function signatureComboCounts(combo: SignatureCombo): number[] {
  let count = 0
  return combo.steps.flatMap((step) => {
    if (breaksCombo(step)) count = 0
    const hits = 'ranged' in step ? step.hits : moveHits(step)
    return Array.from({ length: hits }, () => ++count)
  })
}
