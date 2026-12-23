import { decemberQueries } from './decemberQueries'
import type { Query } from './evaluate'
import { given, requireAll } from './conditions'
// Only explicit values belong in this ledger. A missing parent, unreported
// action or unobserved trial cannot satisfy a negative comparison.

import { historyQueries } from './historyQueries'
export const canonQueries: Readonly<Record<string, Query>> = {
  ...historyQueries,
  ...decemberQueries,
  'bw-082-1-claim-choice': given(
    [['eyesStillAccessible', 'is', true]],
    ['kurapikaDepartureVoluntary', 'is', true],
    ['departureGoal', 'is', 'Woble'],
  ),
  'bw-084-1-claim-ritual': requireAll(
    ['secondaryRitualLeader', 'is', 'Morena'],
    ['secondaryRitualRulesDistinct', 'is', true],
  ),
  'bw-084-1-claim-bound': given(
    [['secondaryRitualLeader', 'is', 'Morena']],
    ['secondaryRitualPrinceBound', 'is', true],
  ),
  'bw-081-1-claim-persist': given(
    [['momozeVitalState', 'is', 'dead']],
    ['momozeResidualAuraPresent', 'is', true],
  ),
  'bw-081-1-claim-flow': given(
    [['momozeVitalState', 'is', 'dead']],
    ['coffinAuraDirection', 'is', 'out'],
  ),
  'bw-011-1-claim-capture': given(
    [['prisoner', 'is', 'Beyond']],
    ['captureInstructionsBeforeSurrender', 'is', true],
  ),
  'bw-011-1-claim-curses': given(
    [['prisoner', 'is', 'Beyond']],
    ['curseActivatedInCustody', 'is', true],
  ),
  'bw-093-1-claim-alone': given(
    [['chrolloHelpOffered', 'is', true]],
    ['chrolloHelpResponse', 'is', 'refused'],
  ),
  'bw-027-1-claim-succession': requireAll(['leaderDeathProtocol', 'is', 'succession']),
  'bw-027-1-claim-grief': given(
    [['leaderDeathProtocol', 'is', 'succession']],
    ['protocolMotive', 'is', 'losses'],
    ['lossesTime', 'before', 'protocolTime'],
  ),
  'bw-131-1-claim-guise': requireAll(['marioneAppearanceSource', 'is', 'disguise']),
  'bw-135-1-claim-sarasa': requireAll(['collectionSupplierNetwork', 'is', 'SarasaAbductors']),
  'bw-135-1-claim-eyes': requireAll(['eyesSupplierNetwork', 'is', 'SarasaAbductors']),
  'bw-135-1-claim-order': requireAll(
    ['crimeCommissioner', 'is', 'Tserriednich'],
    ['commissionTime', 'before', 'crimeTime'],
  ),
  'bw-056-1-claim-framing': given(
    [['allQueensSampled', 'is', true]],
    ['otherQueenMaxRate', 'before', 'oitoBeyondPairingRate'],
  ),
  'bw-056-1-claim-father': requireAll(['oitoFather', 'is', 'Beyond']),
  'bw-076-1-claim-ties': requireAll(
    ['tieWearerRole', 'is', 'maid'],
    ['staffPatternExclusive', 'is', true],
  ),
  'bw-128-1-claim-final': requireAll(
    ['voyageDecisiveOpponent', 'is', 'Hisoka'],
    ['beyondSpiderFight', 'is', true],
  ),
  'bw-090-1-claim-priority': requireAll(['prioritySoul', 'is', 'second']),
  'bw-090-1-claim-identity': requireAll(['luzurusOccupant', 'is', 'Halkenburg']),
  'bw-090-1-claim-guard': requireAll(['luzurusOccupantRole', 'is', 'guard']),
  'bw-064-1-claim-extra': requireAll(['registeredFourteenth', 'not', 'Woble']),
  'bw-043-1-claim-sacrifice': requireAll(
    ['passengerAuraDestination', 'is', 'ritual'],
    ['passengerSacrifice', 'is', true],
  ),
  'bw-066-1-claim-partner': requireAll(
    ['tubeppaRequestedProduct', 'same', 'tubeppaOutput'],
    ['productVariesWithPartner', 'is', true],
  ),
  'bw-067-1-claim-refusal': given(
    [['tubeppaRefused', 'is', true]],
    ['refusalAuraEffect', 'is', 'manipulation'],
  ),
  'bw-069-1-claim-taboo': given(
    [['tysonReader', 'is', true]],
    ['tysonFirstOffence', 'is', 'groupRefusal'],
    ['tysonPenalty', 'is', true],
  ),
  'bw-069-1-claim-reader': given(
    [['tysonReaderAttachment', 'is', true]],
    ['tysonNonreaderExposed', 'is', false],
  ),
  'bw-070-1-claim-levels': given(
    [['operationCooperative', 'is', true]],
    ['levelsBefore', 'before', 'levelsAfter'],
  ),
  'bw-074-1-claim-curse': given([['camillaDeathCause', 'is', 'curse']], ['catAppears', 'is', true]),
  'bw-075-1-claim-knowledge': requireAll(['beyondCatBriefTime', 'before', 'curseDesignTime']),
  'bw-075-1-claim-nonlethal': given(
    [['curseResolved', 'is', true]],
    ['curseVictimAlive', 'is', true],
    ['curseVictimIncapacitated', 'is', true],
  ),
  'bw-132-1-claim-attack': given(
    [
      ['visionUser', 'is', 'Tserriednich'],
      ['attackAuraReleased', 'is', true],
    ],
    ['illusionPersistsAfterAttack', 'is', false],
  ),
  'bw-023-1-claim-intent': requireAll(['omenAuthorPurpose', 'is', 'misdirection']),
  'bw-032-1-claim-pool': requireAll(['soulPoolLockedAt', 'is', 'impact']),
  'bw-109-1-claim-prevent': given(
    [['princeProtectionActive', 'is', true]],
    ['princeDeathPrevented', 'is', true],
  ),
  'bw-109-1-claim-revive': given(
    [['princeRealBodyDeath', 'is', true]],
    ['princeRealBodyRecovered', 'is', true],
  ),
  'bw-091-1-claim-advantage': given(
    [['mistakenDeath', 'is', true]],
    ['stillEligible', 'is', true],
    ['successionGainFromMistake', 'is', true],
  ),
  'bw-077-1-claim-grant': requireAll(
    ['maidPowerAtAppointment', 'is', true],
    ['maidPowerFirst', 'same', 'maidPowerSecond'],
  ),
  'bw-077-1-claim-memory': given(
    [['maidWitnessedUse', 'is', true]],
    ['maidRecallAfterUse', 'is', false],
  ),
  'bw-040-1-claim-conversion': given(
    [['liarDisappeared', 'is', true]],
    ['acquiredPowerSource', 'is', 'liar'],
  ),
  'bw-040-1-claim-second': requireAll(['secondCreatureSource', 'is', 'interviewee']),
  'bw-123-1-claim-warning': requireAll(
    ['villageWarningSender', 'is', 'Sheila'],
    ['warningTime', 'before', 'troupeArrivalTime'],
  ),
  'bw-123-1-claim-festival': requireAll(
    ['kurtaFestivalSponsor', 'is', 'Kakin'],
    ['kurtaFestivalType', 'is', 'Carnival'],
  ),
  'bw-123-1-claim-innocence': requireAll(['troupeKurtaKillCount', 'is', 0]),
  'bw-015-1-claim-birth': requireAll(['beyondCursedChildBirthDay', 'same', 'wobleBirthDay']),
  'bw-015-1-claim-target': requireAll(['curseMarkTarget', 'is', 'Woble']),
  'bw-009-1-claim-lips': requireAll(
    ['snakeLipsMatch', 'is', 'Hashito'],
    ['lipsUniqueToGuard', 'is', true],
  ),
  'bw-012-1-claim-father': requireAll(['tserriednichFather', 'is', 'Beyond']),
  'bw-012-1-claim-placement': requireAll(['fourthRegistrationSponsor', 'is', 'Beyond']),
  'bw-094-1-claim-father': requireAll(['hisokaFather', 'is', 'Beyond']),
  'bw-094-1-claim-mark': requireAll(['hisokaTongueMark', 'is', 'curse']),
  'bw-095-1-claim-trigger': requireAll(
    ['arenaDeathTrigger', 'is', 'curse'],
    ['independentOfMassage', 'is', true],
  ),
  'bw-095-1-claim-persist': requireAll(
    ['arenaConstraint', 'same', 'shipConstraint'],
    ['constraintInvoluntary', 'is', true],
  ),
  'bw-045-1-claim-veto': given(
    [['inactiveSlot', 'is', true]],
    ['coronationBlockedByAbsence', 'is', true],
  ),
  'bw-073-1-claim-dead': given(
    [['killerDeadBeforeCat', 'is', true]],
    ['camillaRevived', 'is', false],
  ),
  'bw-129-1-claim-oito': requireAll(['oitoContactBeforeVoyage', 'is', 'Beyond']),
  'bw-129-1-claim-father': requireAll(['wobleFather', 'is', 'Beyond']),
  'bw-013-1-claim-father': requireAll(['fugetsuFather', 'is', 'Beyond']),
  'bw-013-1-claim-sister': requireAll(['cleapatroSharedParentsWithFugetsu', 'is', 1]),
  'bw-014-1-claim-line': requireAll(
    ['oitoFamilyHandler', 'is', 'Beyond'],
    ['contactBeforeMarriage', 'is', true],
  ),
  'bw-025-1-claim-security': requireAll(['loveDialCriterion', 'is', 'security']),
  'bw-017-1-claim-count': requireAll(['ritualEntrantCount', 'is', 15]),
  'bw-017-1-claim-oito': requireAll(['oitoUrnParticipant', 'is', true]),
  'bw-122-1-claim-hisoka': requireAll(['registeredFourteenth', 'is', 'Hisoka']),
  'bw-122-1-claim-chrollo': requireAll(['registeredFourteenth', 'is', 'Chrollo']),
  'bw-122-1-claim-pariston': requireAll(['registeredFourteenth', 'is', 'Pariston']),
  'bw-010-1-claim-heir': requireAll(['beyondAidRecipient', 'same', 'beyondRoyalChild']),
  'bw-010-1-claim-control': requireAll(
    ['royalOrderSource', 'is', 'Beyond'],
    ['royalComplianceAgainstInterest', 'is', true],
  ),
  'bw-010-1-claim-permit': requireAll(
    ['travelAuthority', 'is', 'throne'],
    ['internationalVetoBinding', 'is', false],
  ),
  'bw-134-1-claim-prince': requireAll(['tserriednichFather', 'is', 'Beyond']),
  'bw-134-1-claim-oito': requireAll(['oitoFather', 'is', 'Beyond']),
  'bw-021-1-claim-selection': requireAll(
    ['collectionSelection', 'is', 'youthPotential'],
    ['repeatedSelection', 'is', true],
  ),
  'bw-021-1-claim-pairo': requireAll(['pairoNamedTime', 'before', 'pairoDeathTime']),
  'bw-019-1-claim-phone': requireAll(
    ['villageTracker', 'is', 'SheilaPhone'],
    ['trackerUser', 'is', 'Troupe'],
    ['trackingBeforeRaid', 'is', true],
  ),
  'bw-019-1-claim-return': requireAll(
    ['sheilaReturnPurpose', 'is', 'head'],
    ['killersGoneBeforeReturn', 'is', true],
  ),
  'bw-019-1-claim-delivery': requireAll(
    ['pairoTransferSender', 'is', 'Sheila'],
    ['pairoTransferRecipient', 'is', 'mafia'],
  ),
  'bw-020-1-claim-recruit': requireAll(['heiLyInfiltrator', 'is', 'Sheila']),
  'bw-041-1-claim-change': given(
    [['thetaMarked', 'is', true]],
    ['thetaStatusAfterPenalty', 'is', 'nonhuman'],
  ),
  'bw-130-1-claim-thread': requireAll(['antennaRemovalThreadOwner', 'is', 'Machi']),
  'bw-130-1-claim-copies': requireAll(
    ['duelCopyMaker', 'not', 'Chrollo'],
    ['duelCopiesConcurrent', 'is', true],
  ),
  'bw-130-1-claim-control': requireAll(
    ['puppetCommander', 'not', 'Chrollo'],
    ['commanderIsSpider', 'is', true],
    ['activeCommand', 'is', true],
  ),
  'bw-087-1-claim-price': requireAll(['regaliaPrice', 'is', 'leaderLife']),
  'bw-087-1-claim-choice': requireAll(
    ['chrolloChoice', 'is', 'self'],
    ['companionsCouldBeSaved', 'is', true],
  ),
  'bw-088-1-claim-cause': requireAll(['kurapikaChrolloCommonTarget', 'is', 'Tserriednich']),
  'bw-029-1-claim-limit': given(
    [['contagionLevel', 'is', 100]],
    ['newCarrierCanFoundGroup', 'is', true],
  ),
  'bw-029-1-claim-universal': requireAll(
    ['unexposedKillerAwakens', 'is', true],
    ['killAloneSufficient', 'is', true],
  ),
  'bw-033-1-claim-effect': requireAll(
    ['secondVictimSymptoms', 'same', 'originalSymptoms'],
    ['sameAbilityUsed', 'is', true],
  ),
  'bw-039-1-claim-doubt': given(
    [['acceptedAnswerFalse', 'is', true]],
    ['beastDetectsAcceptedLie', 'is', false],
  ),
  'bw-039-1-claim-truth': given(
    [['doubtedAnswerTrue', 'is', true]],
    ['beastPunishesDoubt', 'is', false],
  ),
  'bw-048-1-claim-order': given(
    [
      ['chrolloExposed', 'is', true],
      ['otherSpidersAlive', 'is', true],
    ],
    ['hisokaDelaysForLast', 'is', true],
  ),
  'bw-048-1-claim-witness': requireAll(
    ['attackProofRecipient', 'is', 'Chrollo'],
    ['hisokaPurpose', 'is', 'witness'],
  ),
  'bw-049-1-claim-motive': requireAll(['illumiDelayReason', 'is', 'keepHisokaClose']),
  'bw-028-1-claim-edit': requireAll(['borksenEditTarget', 'is', 'activeThirdPartyPower']),
  'bw-028-1-claim-recruit': requireAll(
    ['recruitAdmitted', 'is', true],
    ['oldRestrictionViolated', 'is', true],
    ['restrictionChanged', 'is', true],
  ),
  'bw-016-1-claim-toys': requireAll(['toyAutonomous', 'is', true], ['toyNature', 'is', 'NenBeast']),
  'bw-061-1-claim-control': requireAll(['benjaminController', 'is', 'Benjamin']),
  'bw-004-1-claim-father': requireAll(
    ['dollAuraSource', 'is', 'father'],
    ['fatherDead', 'is', true],
  ),
}
