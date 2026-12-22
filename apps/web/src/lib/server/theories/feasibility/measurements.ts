import type { Sample } from './evaluate'
// Episode-specific observations indexed by immutable catalogue event IDs.
// Steps encode the stated order of Benjamin's raid, never elapsed seconds.
// The field radius is the prince's estimate. The two visions are separate sources.
export const measurements: Readonly<Record<string, Sample>> = {
  'ch-344-kurapika-identifies-tserriednich-as-his-target': {
    chapter: 344,
    values: { eyesOwner: 'Tserriednich' },
  },
  'ch-414-kurapika-seeks-his-friends-help-to-protect-woble': {
    chapter: 414,
    values: { wobleSearchProposedBy: 'Kurapika' },
  },
  'ch-343-leorio-and-kurapika-are-recruited-as-zodiacs': {
    chapter: 343,
    values: { expeditionRecruit: 'Leorio' },
  },
  'ch-420-tserriednich-encounters-hisoka-in-the-vip-casino': {
    chapter: 420,
    values: { casinoOpponent: 'Hisoka' },
  },
  'ch-406-chrollo-targets-the-kakin-regalia': {
    chapter: 406,
    values: { rematchTarget: 'Hisoka', regaliaCount: 3 },
  },
  'ch-420-tserriednich-descends-the-emergency-stair-and-reaches-the-exterior-deck': {
    chapter: 420,
    values: { deckArrival: 'Tserriednich' },
  },
  'ch-371-momoze-is-laid-out-in-the-princes-burial-chamber': {
    chapter: 371,
    values: { burialOccupant: 'Momoze' },
  },
  'ch-347-ging-reproduces-leorio-s-nen-technique': {
    chapter: 347,
    values: { teamOpponent: 'Ging' },
  },
  'ch-346-kurapika-exposes-the-risk-of-a-zodiac-mole': {
    chapter: 346,
    values: { surveillanceSubject: 'Beyond' },
  },
  'ch-412-oito-reveals-that-the-baby-is-not-woble': {
    chapter: 412,
    values: { briefingWitness: 'Bill', childBefore: 'Woble', childIn1014: 'OitoNephew' },
  },
  'ch-408-morena-reveals-her-goal-and-origins': {
    chapter: 408,
    values: { destroyKakinIntent: 'Morena' },
  },
  'ch-380-a-cutaway-of-the-ship-places-everyone-at-ten-in-the-morning': {
    chapter: 380,
    values: { kallutoPostTier: 3 },
  },
  'ch-359-ship-departs': { chapter: 359, values: { departureHour: 0 } },
  'ch-373-camilla-resurrects-after-musse-kills-her': {
    chapter: 373,
    values: { catFirstTarget: 'Musse' },
  },
  'ch-387-tserriednich-understands-parallel-future': {
    chapter: 387,
    values: { visionUser: 'Tserriednich', visionSeconds: 10 },
  },
  'ch-418-tserriednich-tests-the-limits-of-parallel-future': {
    chapter: 418,
    values: { visionUser: 'Tserriednich', visionSeconds: 10 },
  },
  'ch-419-tserriednich-measures-the-range-of-laplace-s-devil': {
    chapter: 419,
    values: { radiusOrigin: 'activation', estimatedRadiusMetres: 36 },
  },
  'ch-404-halkenburg-takes-balsamilco-s-body': {
    chapter: 404,
    values: { courtShooter: 'Halkenburg' },
  },
  'ch-417-balsamilco-and-coventoba-are-held-under-surveillance': {
    chapter: 417,
    values: { foundBody: 'Balsamilco' },
  },
  'ch-401-longhi-offers-kurapika-a-binding-alliance': {
    chapter: 401,
    values: { curseSource: 'Beyond', testimonyAuthor: 'Longhi', longhiKnowsCurseTarget: false },
  },
  'ch-375-the-class-catalogues-the-princes-guardian-spirit-beasts': {
    chapter: 375,
    values: { tysonReaderAttachment: true, beastCatalogued: 'Camilla', trapOwner: 'Luzurus' },
  },
  'ch-389-camilla-s-have-nots-compare-their-curse-assignments': {
    chapter: 389,
    values: { curseGroupRoom: 1002 },
  },
  'ch-380-fugetsu-emerges-alone-on-tier-3': { chapter: 380, values: { fugetsuExitTier: 3 } },
  'ch-370-silent-majority-kills-barrigen': {
    chapter: 370,
    values: { snakeCount: 4, fourSnakeBaselineSeconds: 11, classVictim: 'Barrigen' },
  },
  'ch-406-chrollo-searches-the-funeral-procession': { chapter: 406, values: { callNumber: 2 } },
  'ch-369-silent-majority-possesses-loberry': { chapter: 369, values: { dollWitness: 'Loberry' } },
  'ch-405-the-real-hisoka-appears-at-the-tier-1-casino': {
    chapter: 405,
    values: { casinoPlayer: 'Hisoka' },
  },
  'ch-410-borksen-accepts-morena-s-offer': { chapter: 410, values: { gameChoice: 'Yes' } },
  'ch-341-beyond-surrenders-to-the-zodiacs': { chapter: 341, values: { prisoner: 'Beyond' } },
  'ch-369-kurapika-wakes-from-a-nine-hour-black-out': {
    chapter: 369,
    values: { awakenedHunter: 'Kurapika' },
  },
  'ch-403-unma-phone-call-room-01': { chapter: 403, values: { cotRoom: 1, cotAdult: 'Unma' } },
  'ch-406-the-spiders-find-the-waste-route-between-the-tiers': {
    chapter: 406,
    values: { wasteOperator: 'HeiLy' },
  },
  'ch-417-onior-s-private-bridge-explains-zhang-lei-s-escape': {
    chapter: 417,
    values: { escapedPrince: 'ZhangLei' },
  },
  'ch-416-benjamin-confronts-camilla-under-special-martial-law': {
    chapter: 416,
    values: { raidCommander: 'Benjamin', camillaRaidStep: 1 },
  },
  'ch-416-benjamin-breaches-room-1004-and-shoots-tserriednich': {
    chapter: 416,
    values: { raidCommander: 'Benjamin', tserriednichRaidStep: 2 },
  },
  'ch-375-marayam-s-room-is-isolated': { chapter: 375, values: { isolatedRoom: 1013 } },
  'ch-377-the-phantom-troupe-divides-the-search-for-hisoka': {
    chapter: 377,
    values: { troupeLeader: 'Chrollo' },
  },
  'ch-402-kacho-s-posthumous-letters-are-distributed': {
    chapter: 402,
    values: { letterCourier: 'Fugetsu' },
  },
  'ch-380-the-cha-r-show-the-troupe-their-surveillance': {
    chapter: 380,
    values: { warehouseContact: 'Wang' },
  },
  'ch-412-beyond-meets-judge-cleapatro': { chapter: 412, values: { cellVisitor: 'Cleapatro' } },
  'ch-349-the-rules-of-the-succession-contest-are-read-out': {
    chapter: 349,
    values: { departureSignal: 'horn' },
  },
}
