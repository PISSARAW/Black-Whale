import type { Sample } from './evaluate'
type Values = Sample['values']
type Frame = [RegExp, Values]
// Each frame must identify the participants and relation, in that order.
// These are episode-specific facts, not conclusions about the speaker's motives.
const frames: Frame[] = [
  [
    /^benjamin (?:believes|is convinced|thinks) (?:that )?he has (?:executed|killed) tserriednich(?: and detains his guards)?$/,
    { benjaminBelievesDeath: true },
  ],
  [
    /^benjamin (?:pense|croit|est convaincu d') ?(?:avoir )?(?:tué|exécuté) tserriednich$/,
    { benjaminBelievesDeath: true },
  ],
  [
    /^tserriednich(?:'s apparent execution is revealed as an illusion witnessed by benjamin's force| (?:escapes|leaves) room 1004 in disguise while the military believes him dead)$/,
    { executionIllusory: true },
  ],
  [
    /^(?:leaving|exiting) the (?:field|area)(?: or (?:ending|breaking) zetsu)? (?:resets|cancels|ends) the illusion$/,
    { fieldExitResetsIllusion: true },
  ],
  [
    /^(?:the illusion|laplace's devil) (?:ends|resets|stops) (?:once|as soon as|when) tserriednich (?:exits|leaves) the (?:area|field)$/,
    { fieldExitResetsIllusion: true },
  ],
  [
    /^tserriednich (?:maintains|keeps|sustains) zetsu (?:through|throughout|during) the (?:announcement|proclamation)$/,
    { zetsuDuringAnnouncement: true },
  ],
  [
    /^(?:the )?(?:people|soldiers|observers) entering (?:its|the) field after activation (?:are not deceived|can see his real movements)$/,
    { lateEntrantsSeeReality: true },
  ],
  [
    /^(?:chrollo's decoy (?:is|was) (?:revealed as )?bonolenov|bonolenov, wearing hisoka, meets the real one)$/,
    { decoyIdentity: 'Bonolenov' },
  ],
  [
    /^(?:the )?(?:14|fourteen) princes (?:enter|join|take part in) the succession contest$/,
    { announcedPrinces: 14 },
  ],
  [
    /^borksen (?:answers|chooses|selects|picks) (yes|no|x) under manipulation$/,
    { gameChoiceCoerced: true },
  ],
  [/^borksen (?:joins|enters) at level (?:0|zero)$/, { recruitInitialLevel: 0 }],
  [
    /^borksen(?:'s kiss (?:fulfills|satisfies) (?:a|one) condition of contagion| trades a kiss for a recovered response card, unknowingly satisfying a condition of contagion)$/,
    { kissConditionMet: true },
  ],
  [
    /^chrollo (?:leaves the dining hall with|is accompanied by) shizuku and bonolenov$/,
    { departureCompanions: 'ShizukuAndBonolenov' },
  ],
  [
    /^chrollo (?:accepts|takes) (?:the |an )?offer of (?:help|assistance)$/,
    { chrolloHelpOffered: true, chrolloHelpResponse: 'accepted' },
  ],
  [
    /^chrollo (?:refuses|declines|turns down) (?:the |an )?offer of (?:help|assistance)$/,
    { chrolloHelpOffered: true, chrolloHelpResponse: 'refused' },
  ],
  [
    /^cleapatro (?:visits|meets) beyond (?:under (?:zodiac )?(?:guard|surveillance)|in his (?:vvip )?cell)$/,
    { cellVisitor: 'Cleapatro' },
  ],
  [
    /^the curse bearers (?:meet|gather|assemble) in room 1002 (?:while|with) camilla (?:remains |still )?detained(?:; portraits of their assigned princes are explanatory and do not put those targets in the room)?$/,
    { curseGroupRoom: 1002 },
  ],
  [
    /^fugetsu (?:emerges|appears|arrives) (?:alone )?(?:on|at) tier (?:3|three) (?:using|through|via) magical worm$/,
    { fugetsuExitTier: 3 },
  ],
  [
    /^(?:tserriednich (?:finds|meets|encounters|spots) hisoka|hisoka (?:finds|meets|encounters|spots) tserriednich) (?:at a gaming machine )?(?:in|at) the (?:vip|tier 1) casino$/,
    { casinoOpponent: 'Hisoka' },
  ],
  [
    /^unma (?:takes|answers) a (?:phone )?call in room 0?1 (?:with|beside) a woman (?:beside|near) the cot$/,
    { cotRoom: 1, cotAdult: 'Unma' },
  ],
  [
    /^benjamin (?:breaches|storms|forces entry into) room 1004 and (?:shoots|fires at) tserriednich$/,
    { raidCommander: 'Benjamin' },
  ],
  [
    /^(?:the )?(?:heil-ly|hei-ly) (?:control|manage|handle|hold) (?:the )?waste processing (?:running )?between tiers 4 and 5$/,
    { wasteOperator: 'HeiLy' },
  ],
  [
    /^(?:hisoka|the real hisoka) (?:plays|is playing) (?:the )?slots (?:in|at) the (?:vip|tier 1) casino$/,
    { casinoPlayer: 'Hisoka' },
  ],
  [
    /^tyson's (?:beast|guardian spirit beast|spirit beast) (?:attaches|sets) eye-wogs (?:on|to) (?:the )?readers of (?:the book of tyson|tyson's book)$/,
    { tysonReaderAttachment: true },
  ],
  [
    /^halkenburg (?:takes over|occupies|moves into|enters) balsamilco's body$/,
    { balsamilcoHost: 'Halkenburg' },
  ],
  [
    /^halkenburg (?:works|acts|operates) (?:his ability )?from room 1009 (?:inside|in the body of) balsamilco$/,
    { balsamilcoHost: 'Halkenburg', hostRoom: 1009 },
  ],
  [
    /^(?:yushohi and chiyamasi|the guards) (?:find|discover) balsamilco unconscious in room 1009$/,
    { foundBody: 'Balsamilco' },
  ],
  [
    /^halkenburg(?:'s (?:original )?body| himself) (?:dies|perishes) (?:at|in) (?:the )?hospital (?:on tier 3)?$/,
    { originalBodyDead: true },
  ],
  [
    /^oito (?:reveals|explains|confirms|admits) (?:that )?the (?:baby|child|boy) (?:in room 1014 )?is her nephew$/,
    { childIn1014: 'OitoNephew' },
  ],
  [
    /^oito (?:révèle|confirme|explique) que (?:le bébé|le garçon|l'enfant) (?:de la chambre 1014 )?est son neveu$/,
    { childIn1014: 'OitoNephew' },
  ],
]
export function observation(s: string) {
  const frame = frames.find(([pattern]) => pattern.test(s))
  if (!frame) return
  if (frame[1].gameChoiceCoerced)
    return {
      ...frame[1],
      gameChoice: s.match(/\b(yes|no|x)\b/)![0].replace(/^./, (c) => c.toUpperCase()),
    }
  return frame[1]
}
