import type { FighterId } from '@black-whale/clash/types'

export interface CanonCombatRule {
  fighter: FighterId
  sourceChapters: readonly string[]
  attested: readonly string[]
  gameplayAdaptations: readonly string[]
  prohibitedExtrapolations: readonly string[]
}

/**
 * Canon boundary for the character-specific combat project.
 * Numeric timings and ranges may be tuned, but no implementation may cross a listed prohibition.
 */
export const CANON_COMBAT_RULES = {
  rihan: {
    fighter: 'rihan',
    sourceChapters: ['374–375'],
    attested: [
      'Personal observation of a live manifestation',
      'Specialized Predator',
      '48 hours without Nen after success',
    ],
    gameplayAdaptations: ['Observation time and visible certainty feedback'],
    prohibitedExtrapolations: [
      'Facts supplied by allies',
      'Generic weak Predator',
      'Passive defence or category resistance',
    ],
  },
  camilla: {
    fighter: 'camilla',
    sourceChapters: ['373'],
    attested: [
      'Attributed death',
      'Cat kills the living responsible attacker',
      'Camilla resurrects',
    ],
    gameplayAdaptations: ['Non-lethal duel victories'],
    prohibitedExtrapolations: [
      'Zetsu as an activation condition',
      'Trigger on KO, points or timeout',
    ],
  },
  halkenburg: {
    fighter: 'halkenburg',
    sourceChapters: ['382', '403–404'],
    attested: [
      'Marked consenting group with common will',
      'Unblockable arrow',
      'Persistent consciousness exchange',
    ],
    gameplayAdaptations: ['Compressed preparation time and deterministic replay draw'],
    prohibitedExtrapolations: [
      'Temporary stun substitute',
      'Created followers',
      'Hatsu inherited from the occupied body',
    ],
  },
  saiyu: {
    fighter: 'saiyu',
    sourceChapters: ['348'],
    attested: ['Contact removes sight, hearing or speech according to the monkey'],
    gameplayAdaptations: ['Player-specific audiovisual presentation'],
    prohibitedExtrapolations: ['Automatic Zetsu', 'Stun', 'Global silence field'],
  },
  terebellum: {
    fighter: 'terebellum',
    sourceChapters: ['399'],
    attested: [
      'Left hand routes own wound',
      'Right then left routes another body wound',
      'Real simultaneous contacts',
    ],
    gameplayAdaptations: ['Physical arena objects as receptacles'],
    prohibitedExtrapolations: [
      'Timed abstract damage storage',
      'Free direct status transfer',
      'Remote routing',
    ],
  },
  voconte: {
    fighter: 'voconte',
    sourceChapters: ['398–399'],
    attested: ['Connected physical doorframes', 'Traversal through the triggering threshold'],
    gameplayAdaptations: ['Represented rooms within the arena system'],
    prohibitedExtrapolations: ['Portal on arbitrary surfaces', 'Luini conditions copied onto Door'],
  },
  longhi: {
    fighter: 'longhi',
    sourceChapters: ['401'],
    attested: [
      'Disclosed fixed terms',
      'Two voluntary signatures',
      'Reward and penalty bind actual signatories',
    ],
    gameplayAdaptations: ['Short predefined duel contracts'],
    prohibitedExtrapolations: ['Consent on hit', 'Hidden clause', 'Effect on a non-signatory'],
  },
  yokotani: {
    fighter: 'yokotani',
    sourceChapters: ['399'],
    attested: [
      'Heil-Ly hideout',
      'Morena present',
      'Introduction and real offence',
      'Invulnerable guards expel without injury',
    ],
    gameplayAdaptations: ['Compressed escort speed and arena boundary'],
    prohibitedExtrapolations: [
      'Use in an ordinary arena',
      'Direct damage',
      'Automatic personal invulnerability',
    ],
  },
  leorio: {
    fighter: 'leorio',
    sourceChapters: ['347'],
    attested: ['Strike transmitted through a solid surface'],
    gameplayAdaptations: ['Selectable exit within bounded reach'],
    prohibitedExtrapolations: ['Medical sonar', 'Aura detection', 'Multiple simultaneous fists'],
  },
  bill: {
    fighter: 'bill',
    sourceChapters: ['388'],
    attested: [
      'Erigeron accelerates growth in a suitable living target',
      'Weak effect on untrained people',
    ],
    gameplayAdaptations: ['A real nearby seed as a scenario target'],
    prohibitedExtrapolations: [
      'Personal healing',
      'Aura regeneration buff',
      'Poison or burn catalyst',
      'Offensive roots',
    ],
  },
  mizaistom: {
    fighter: 'mizaistom',
    sourceChapters: ['346'],
    attested: [
      'Perceived warning precedes Cross Game restraint',
      'Restraint follows real disobedience',
    ],
    gameplayAdaptations: ['Closed set of duel-relevant orders'],
    prohibitedExtrapolations: [
      'Direct-damage card',
      'Automatic hitstun',
      'Zetsu',
      'Second red-card combat engine',
    ],
  },
  gel: {
    fighter: 'gel',
    sourceChapters: ['390'],
    attested: ['Arm transformation extends physical striking reach'],
    gameplayAdaptations: ['Directional attacks and arcade reach'],
    prohibitedExtrapolations: ['Venom', 'Aura drain', 'Automatic restraint', 'Protective shedding'],
  },
  padaille: {
    fighter: 'padaille',
    sourceChapters: ['391'],
    attested: ['Right hand transforms into the shown hammer, drill, or axe'],
    gameplayAdaptations: ['Direct tool selection, reach and recovery'],
    prohibitedExtrapolations: [
      'Automatic guard piercing',
      'Guaranteed wound',
      'Extra Body Memory',
      'Unshown tools',
    ],
  },
  beyond: {
    fighter: 'beyond',
    sourceChapters: ['340–341', '401–404'],
    attested: ['Prepared sacrificial curses require marked vessels and designated targets'],
    gameplayAdaptations: ['Martial duel moves while the curse preparation is absent'],
    prohibitedExtrapolations: [
      'Inherited Isaac ability',
      'Gyo saturation',
      'Reduced Ren cost',
      'Superior Ko multiplier',
    ],
  },
  musse: {
    fighter: 'musse',
    sourceChapters: ['366', '373'],
    attested: [
      'Contact owl reports bodily actions and words',
      'Shoulder owl listens through obstacles',
    ],
    gameplayAdaptations: ['Private observation journal'],
    prohibitedExtrapolations: [
      'Aura reading',
      'Future or input prediction',
      'Cancelling In',
      'Paralysis or damage',
    ],
  },
  sayird: {
    fighter: 'sayird',
    sourceChapters: ['360–361', '364', '369'],
    attested: ['Aura ball captures a real small animal', 'Owner receives its sight and hearing'],
    gameplayAdaptations: ['Local animal navigation controls'],
    prohibitedExtrapolations: [
      'Conjured free animal',
      'Animal combat buff',
      'Thought transmission',
    ],
  },
  zakuro: {
    fighter: 'zakuro',
    sourceChapters: ['390'],
    attested: [
      'Real manipulated blood',
      'Physical drops and grasp',
      'Carried transfusion equipment',
    ],
    gameplayAdaptations: ['Finite duel blood reserve'],
    prohibitedExtrapolations: [
      'Free blood generation',
      'Automatic detection of In or Zetsu',
      'Aura vision',
    ],
  },
  bonolenov: {
    fighter: 'bonolenov',
    sourceChapters: ['225–226', '405'],
    attested: [
      'Body-hole music precedes each piece',
      'Distinct Prologue, Jupiter and Metamorphosen',
      'Spoken exchange for learned model',
    ],
    gameplayAdaptations: ['Interruptible performance timing'],
    prohibitedExtrapolations: ['Copied powers', 'Generic acoustic Nen-transfer penalty'],
  },
  biscuit: {
    fighter: 'biscuit',
    sourceChapters: ['177', '201–202'],
    attested: [
      'Voluntary return to natural body',
      'Cookie is a separate masseuse',
      'Piano Massage requires sleep',
    ],
    gameplayAdaptations: ['Form-specific physical tuning and compressed rest time'],
    prohibitedExtrapolations: [
      'Aura cost for transformation',
      'Instant wound healing',
      'Clone of natural body',
    ],
  },
  kalluto: {
    fighter: 'kalluto',
    sourceChapters: ['226'],
    attested: [
      'Attached fragments and listening dolls',
      'Physical cutting paper can be dispersed and gathered',
    ],
    gameplayAdaptations: ['Finite persistent paper lots'],
    prohibitedExtrapolations: [
      'Universal sensor paper',
      'Aura detection',
      'Thought reading',
      'Explosive marks',
    ],
  },
  hinrigh: {
    fighter: 'hinrigh',
    sourceChapters: ['390–391', '398'],
    attested: ['Real touched objects become animals while retaining original function'],
    gameplayAdaptations: ['Finite prepared equipment inventory'],
    prohibitedExtrapolations: [
      'Created source equipment',
      'Free ammunition',
      'Unrelated animal function',
    ],
  },
  shizuku: {
    fighter: 'shizuku',
    sourceChapters: ['229–230'],
    attested: [
      'Named non-living target',
      'Nen rejected',
      'Only last swallowed object can be returned',
      'Blood requires an open wound',
    ],
    gameplayAdaptations: ['Vacuum rate and duel range'],
    prohibitedExtrapolations: [
      'Living target swallowed',
      'Aura drain through blood',
      'History of every swallowed object',
    ],
  },
  machi: {
    fighter: 'machi',
    sourceChapters: ['78', '225', '357'],
    attested: [
      'Real threads for suture, tracking and binding',
      'Strength depends on deployed length',
    ],
    gameplayAdaptations: ['Finite duel thread budget'],
    prohibitedExtrapolations: [
      'Independent paralysis',
      'Forced exit from Zetsu',
      'Regenerated flesh or limbs',
    ],
  },
  phinks: {
    fighter: 'phinks',
    sourceChapters: ['226'],
    attested: ['Complete right-arm rotations empower one punch'],
    gameplayAdaptations: ['Numeric gain and miss-consumption rule'],
    prohibitedExtrapolations: [
      'Global buff',
      'Automatic recoil threshold',
      'Stored half-charge after cancellation',
    ],
  },
  franklin: {
    fighter: 'franklin',
    sourceChapters: ['73–75'],
    attested: ['Severed fingertips improve emitted bullets', 'Sustained fire from both hands'],
    gameplayAdaptations: ['Projectile cadence, spread, recovery and finite aura cost'],
    prohibitedExtrapolations: [
      'Extra Ken aura drain',
      'Automatic suppression status',
      'Unrelated firearm mechanics',
    ],
  },
  feitan: {
    fighter: 'feitan',
    sourceChapters: ['228–229'],
    attested: [
      'Real injuries feed Pain Packer',
      'Rising Sun follows Pain Packer',
      'Thermal protection is separate',
    ],
    gameplayAdaptations: ['Heat, radius and duration'],
    prohibitedExtrapolations: [
      'Body-part charge multipliers',
      'Ken as universal immunity',
      'Unshown Pain Packer variants',
    ],
  },
  furykov: {
    fighter: 'furykov',
    sourceChapters: ['369'],
    attested: [
      'Immediate alert when concealed Nen is directed at him',
      'Unknown source remains unknown',
    ],
    gameplayAdaptations: ['Alert presentation and Gyo follow-up'],
    prohibitedExtrapolations: [
      'Aura reserve brackets',
      'Category resistance',
      'Automatic counter',
      'General intention reading',
    ],
  },
  lynch: {
    fighter: 'lynch',
    sourceChapters: ['390', '405'],
    attested: [
      'Audible question followed by a real punch on a conscious target',
      'Private answer from the soul',
    ],
    gameplayAdaptations: ['Questions limited to represented facts'],
    prohibitedExtrapolations: [
      'General memory reading',
      'Deck reveal',
      'Ko, Ryu or Hatsu prediction',
      'Damage bonus',
    ],
  },
  theta: {
    fighter: 'theta',
    sourceChapters: ['385–387'],
    attested: [
      'Material handgun',
      'Basic Nen and trained soldier behaviour',
      'Personal Hatsu unknown',
    ],
    gameplayAdaptations: ['Martial AI, ammunition and reload timing'],
    prohibitedExtrapolations: [
      'Nen bullet',
      'Stress-hiding power',
      'Automatic punishment of aura mistakes',
    ],
  },
  kurapika: {
    fighter: 'kurapika',
    sourceChapters: ['83', '108', '361–369'],
    attested: [
      'Chain Jail only on active Troupe members under fatal vow',
      'Identity differs from appearance',
      'Five chains retain separate conditions',
    ],
    gameplayAdaptations: ['Arcade reach and explicit identity evidence'],
    prohibitedExtrapolations: [
      'Chain Jail against everyone',
      'Automatic identity knowledge',
      'Merged chain restrictions',
    ],
  },
} as const satisfies Record<string, CanonCombatRule>

export type CanonCombatRuleId = keyof typeof CANON_COMBAT_RULES

export function canonCombatRule(id: CanonCombatRuleId): CanonCombatRule {
  return CANON_COMBAT_RULES[id]
}
