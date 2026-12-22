import { voyageQueries } from './voyageQueries'
import type { Query } from './evaluate'
// The applicability conditions must hold before testing an individual scenario.
// Numeric times within a test use a single origin. Missing observations are never zero.
export const queries: Readonly<Record<string, Query>> = {
  'bw-082-1-claim-timing': {
    when: [['eyesOwner', 'is', 'Tserriednich']],
    test: [['eyesAccessSec', 'same', 'wobleAlarmSec']],
  },
  'bw-083-1-claim-plant': {
    when: [['expeditionRecruit', 'is', 'Leorio']],
    test: [
      ['plantRecipient', 'is', 'Kurapika'],
      ['namedRemedyType', 'is', 'plant'],
      ['missionDestination', 'is', 'darkContinent'],
    ],
  },
  'bw-079-1-claim-gum': {
    when: [
      ['casinoOpponent', 'is', 'Hisoka'],
      ['netDeployed', 'is', true],
      ['exitsSurveyed', 'is', true],
    ],
    test: [['uncoveredExits', 'is', 0]],
  },
  'bw-080-1-claim-escape': {
    when: [['rematchTarget', 'is', 'Hisoka']],
    test: [
      ['retreatOrderedBy', 'is', 'Chrollo'],
      ['duelStartSec', 'before', 'retreatSec'],
      ['retreatSec', 'before', 'duelEndSec'],
    ],
  },
  'bw-080-1-claim-death': {
    when: [['rematchTarget', 'is', 'Hisoka']],
    test: [
      ['duelEndSec', 'before', 'leaderDeathSec'],
      ['leaderDeathIdentity', 'is', 'Chrollo'],
    ],
  },
  'bw-080-1-claim-survival': {
    when: [['rematchTarget', 'is', 'Hisoka']],
    test: [
      ['duelEndSec', 'before', 'survivorActionSec'],
      ['survivorIdentity', 'is', 'Hisoka'],
    ],
  },
  'bw-084-1-claim-collapse': {
    when: [['deckArrival', 'is', 'Tserriednich']],
    test: [
      ['ritualCollapseSec', 'atMost', 'princeDeathSec'],
      ['princeFatalCause', 'is', 'ritualCollapse'],
    ],
  },
  'bw-081-1-claim-pool': {
    when: [
      ['burialOccupant', 'is', 'Momoze'],
      ['burialAuraSources', 'atLeast', 2],
    ],
    test: [
      ['auraSiteBefore', 'same', 'auraSiteAfter'],
      ['auraBefore', 'before', 'auraAfter'],
    ],
  },
  'bw-131-1-claim-remote': {
    when: [['teamOpponent', 'is', 'Ging']],
    test: [
      ['controller', 'is', 'Milluki'],
      ['controlledBody', 'is', 'Marione'],
      ['commandSec', 'same', 'movementSec'],
    ],
  },
  'bw-131-1-claim-mission': {
    when: [['surveillanceSubject', 'is', 'Beyond']],
    test: [
      ['expeditionReportRecipient', 'is', 'Milluki'],
      ['expeditionReportSubject', 'is', 'Beyond'],
    ],
  },
  'bw-126-1-claim-death': {
    when: [['briefingWitness', 'is', 'Bill']],
    test: [
      ['giftRecipient', 'is', 'Kurapika'],
      ['lifeGiftSec', 'atMost', 'billDeathSec'],
      ['billFatalCause', 'is', 'lifeGift'],
    ],
  },
  'bw-096-1-claim-return': {
    when: [
      ['destroyKakinIntent', 'is', 'Morena'],
      ['gyroSceneFlashback', 'is', false],
    ],
    test: [['gyroSceneActor', 'is', 'Gyro']],
  },
  'bw-096-1-claim-cause': {
    when: [
      ['destroyKakinIntent', 'is', 'Morena'],
      ['gyroSceneActor', 'is', 'Gyro'],
      ['gyroSceneFlashback', 'is', false],
    ],
    test: [
      ['gyroMotive', 'is', 'HeiLy'],
      ['heiLyActionSec', 'before', 'gyroReturnSec'],
    ],
  },
  'bw-026-1-claim-paper': {
    when: [
      ['kallutoPostTier', 'is', 3],
      ['tierSurveyComplete', 'is', true],
    ],
    test: [
      ['paperTier1', 'is', true],
      ['paperTier2', 'is', true],
      ['paperTier3', 'is', true],
      ['paperTier4', 'is', true],
      ['paperTier5', 'is', true],
    ],
  },
  'bw-064-1-claim-land': {
    when: [
      ['childIn1014', 'is', 'OitoNephew'],
      ['authenticatedChild', 'is', 'Woble'],
    ],
    test: [
      ['departureHour', 'before', 'childSightingHour'],
      ['childLocation', 'is', 'ashore'],
    ],
  },
  'bw-065-1-claim-search': {
    when: [['wobleSearchProposedBy', 'is', 'Kurapika']],
    test: [
      ['searchAssignee', 'is', 'Sakata'],
      ['assignmentSubject', 'is', 'Woble'],
      ['assignmentSeparateFromGuard', 'is', true],
    ],
  },
  ...voyageQueries,
  'bw-074-1-claim-creator': {
    when: [
      ['catFirstTarget', 'is', 'Musse'],
      ['curseDeathVictim', 'is', 'Camilla'],
    ],
    test: [
      ['retaliationTarget', 'same', 'curseDesigner'],
      ['retaliationTarget', 'different', 'curseCarrier'],
    ],
  },
  'bw-132-1-claim-window': {
    when: [['visionUser', 'is', 'Tserriednich']],
    test: [['visionSeconds', 'is', 10]],
  },
  'bw-132-1-claim-chain': {
    when: [
      ['visionUser', 'is', 'Tserriednich'],
      ['zetsuContinuous', 'is', true],
    ],
    test: [['firstWindowEndSec', 'same', 'secondWindowStartSec']],
  },
  'bw-132-1-claim-radius': {
    when: [['radiusOrigin', 'is', 'activation']],
    test: [['estimatedRadiusMetres', 'is', 36]],
  },
  'bw-132-1-claim-exit': {
    when: [
      ['radiusOrigin', 'is', 'activation'],
      ['zetsuAtExit', 'is', true],
    ],
    test: [
      ['insidePerception', 'is', 'prediction'],
      ['outsidePerception', 'is', 'actual'],
    ],
  },
  'bw-032-1-claim-window': {
    when: [['courtShooter', 'is', 'Halkenburg']],
    test: [
      ['arrowReleaseSec', 'before', 'firstSupporterDeathSec'],
      ['lastSupporterDeathSec', 'before', 'impactSec'],
      ['firstSupporterDeathSec', 'atMost', 'lastSupporterDeathSec'],
    ],
  },
  'bw-032-1-claim-alone': {
    when: [
      ['foundBody', 'is', 'Balsamilco'],
      ['room1009CensusComplete', 'is', true],
    ],
    test: [
      ['consciousnessIn1009', 'is', 'Halkenburg'],
      ['othersIn1009', 'is', 0],
    ],
  },
  'bw-034-1-claim-range': {
    when: [['curseSource', 'is', 'Beyond']],
    test: [
      ['childDeathSec', 'atMost', 'curseActivationSec'],
      ['childZone', 'different', 'targetZone'],
      ['markedPrince', 'is', 'Fugetsu'],
    ],
  },
  'bw-034-1-claim-death': {
    when: [['curseSource', 'is', 'Beyond']],
    test: [
      ['deadChildMark', 'same', 'fugetsuMark'],
      ['childDeathSec', 'before', 'fugetsuSymptomsSec'],
    ],
  },
  'bw-015-1-claim-switch': {
    when: [['childBefore', 'is', 'Woble']],
    test: [
      ['childIn1014', 'same', 'identifiedCursedChild'],
      ['childBefore', 'different', 'childIn1014'],
    ],
  },
  'bw-072-1-claim-praise': {
    when: [
      ['beastCatalogued', 'is', 'Camilla'],
      ['noOtherStimulus', 'is', true],
    ],
    test: [
      ['praiseSec', 'before', 'controlSec'],
      ['praiseListener', 'same', 'controlledPerson'],
    ],
  },
  'bw-035-1-claim-trigger': {
    when: [['trapOwner', 'is', 'Luzurus']],
    test: [
      ['wishOwner', 'is', 'Fugetsu'],
      ['wishObject', 'same', 'obtainedObject'],
      ['wishFulfilledSec', 'atMost', 'trapActivationSec'],
    ],
  },
  'bw-037-1-claim-orders': {
    when: [['curseGroupRoom', 'is', 1002]],
    test: [
      ['executionSender', 'is', 'Camilla'],
      ['executionRecipient', 'is', 'Meshush'],
      ['executionReceiptSec', 'before', 'fugetsuSymptomsSec'],
    ],
  },
  'bw-038-1-claim-room': {
    when: [
      ['fugetsuExitTier', 'is', 3],
      ['exposureControlled', 'is', true],
    ],
    test: [
      ['secondVisitor', 'different', 'firstVisitor'],
      ['affectedRoom', 'same', 'secondVisitorRoom'],
      ['secondVisitorSymptoms', 'same', 'fugetsuSymptoms'],
    ],
  },
  'bw-008-1-claim-timing': {
    when: [
      ['snakeCount', 'is', 4],
      ['shotDuringDrain', 'is', true],
    ],
    test: [['drainWithShotSeconds', 'before', 'fourSnakeBaselineSeconds']],
  },
  'bw-014-1-claim-swap': {
    when: [['childBefore', 'is', 'Woble']],
    test: [['childBefore', 'different', 'childIn1014']],
  },
  'bw-014-1-claim-benjamin': {
    when: [['childIn1014', 'is', 'OitoNephew']],
    test: [
      ['transferChild', 'same', 'childIn1014'],
      ['birthFaction', 'is', 'Benjamin'],
    ],
  },
  'bw-025-1-claim-ally': {
    when: [['callNumber', 'is', 2]],
    test: [
      ['callTarget', 'same', 'agreementParty'],
      ['agreementPartner', 'is', 'Beyond'],
      ['agreementSec', 'before', 'callSec'],
    ],
  },
  'bw-006-1-claim-order': {
    when: [['classVictim', 'is', 'Barrigen']],
    test: [
      ['attackOrderSender', 'is', 'Seiko'],
      ['attackOrderTarget', 'same', 'classVictim'],
      ['attackOrderRecipient', 'is', 'SeikoGuard'],
    ],
  },
  'bw-006-1-claim-alone': {
    when: [
      ['dollWitness', 'is', 'Loberry'],
      ['operatorViewing', 'is', true],
      ['observerCensusComplete', 'is', true],
    ],
    test: [['operatorCompanions', 'is', 0]],
  },
  'bw-020-1-claim-report': {
    when: [['callNumber', 'is', 2]],
    test: [
      ['reportSender', 'is', 'Sheila'],
      ['reportRecipient', 'is', 'Chrollo'],
      ['reportSubject', 'is', 'Morena'],
    ],
  },
  'bw-050-1-claim-leak': {
    when: [['casinoPlayer', 'is', 'Hisoka']],
    test: [
      ['insideRecipient', 'same', 'casinoPlayer'],
      ['detailSource', 'is', 'informant'],
      ['tremorDetectable', 'is', false],
    ],
  },
  'bw-030-1-claim-kakin': {
    when: [
      ['destroyKakinIntent', 'is', 'Morena'],
      ['gameChoice', 'is', 'Yes'],
    ],
    test: [
      ['policyTriggerActor', 'is', 'Borksen'],
      ['policyDomain', 'is', 'Kakin'],
      ['politicalEffect', 'is', 'destabilisation'],
    ],
  },
  'bw-030-1-claim-wreck': {
    when: [['gameChoice', 'is', 'Yes']],
    test: [
      ['breachActor', 'is', 'Borksen'],
      ['breachSite', 'same', 'floodOrigin'],
      ['breachSec', 'atMost', 'floodSec'],
    ],
  },
  'bw-005-1-claim-only': {
    when: [
      ['classVictim', 'is', 'Barrigen'],
      ['suspectSurveyComplete', 'is', true],
    ],
    test: [['otherSuspectsInRangeBothWaves', 'is', 0]],
  },
  'bw-078-1-claim-hall': {
    when: [
      ['classVictim', 'is', 'Barrigen'],
      ['relayAtBite', 'is', 'corridor'],
    ],
    test: [['relayDistanceMetres', 'atMost', 'dollRangeMetres']],
  },
  'bw-016-1-claim-crib': {
    when: [
      ['cotRoom', 'is', 1],
      ['cotAdult', 'is', 'Unma'],
    ],
    test: [['identifiedCotChild', 'is', 'Woble']],
  },
  'bw-016-1-claim-agreement': {
    when: [['childIn1014', 'is', 'OitoNephew']],
    test: [
      ['swapSender', 'is', 'Halkenburg'],
      ['swapRecipient', 'is', 'Unma'],
      ['swapReceiptSec', 'before', 'handoverSec'],
    ],
  },
  'bw-106-1-claim-water': {
    when: [['wasteOperator', 'is', 'HeiLy']],
    test: [
      ['injectionActor', 'is', 'Morena'],
      ['injectedSubstance', 'same', 'tapSubstance'],
      ['tapTier', 'atLeast', 4],
      ['injectionSec', 'before', 'tapSec'],
    ],
  },
  'bw-106-1-claim-effect': {
    when: [['wasteOperator', 'is', 'HeiLy']],
    test: [
      ['outbreakAgent', 'same', 'injectedSubstance'],
      ['firstDisorderSec', 'before', 'firstPoisonDeathSec'],
    ],
  },
  'bw-107-1-claim-barrier': {
    when: [
      ['regaliaCount', 'is', 3],
      ['isolatedObject', 'is', true],
    ],
    test: [
      ['barrierBeforeMove', 'is', 'active'],
      ['barrierAfterMove', 'is', 'inactive'],
      ['movedObject', 'is', 'regalia'],
    ],
  },
  'bw-062-1-claim-count': {
    when: [['escapedPrince', 'is', 'ZhangLei']],
    test: [
      ['initialCount', 'is', 4],
      ['initialCount', 'same', 'initialMissing'],
      ['remainingCount', 'same', 'remainingMissing'],
      ['remainingCount', 'is', 3],
    ],
  },
  'bw-062-1-claim-sync': {
    when: [
      ['raidCommander', 'is', 'Benjamin'],
      ['escapedPrince', 'is', 'ZhangLei'],
    ],
    test: [
      ['camillaRaidStep', 'same', 'tserriednichRaidStep'],
      ['finalLocationStep', 'atMost', 'camillaRaidStep'],
    ],
  },
  'bw-071-1-claim-winner': {
    when: [['isolatedRoom', 'is', 1013]],
    test: [['officialWinner', 'is', 'Marayam']],
  },
  'bw-054-1-claim-exit': {
    when: [['gameChoice', 'is', 'X']],
    test: [
      ['gameExitSec', 'before', 'intelligenceSec'],
      ['intelligenceRecipient', 'is', 'Borksen'],
    ],
  },
  'bw-053-1-claim-conflict': {
    when: [['destroyKakinIntent', 'is', 'Morena']],
    test: [
      ['disclosureSec', 'before', 'hostilitySec'],
      ['hostileMotive', 'is', 'disclosure'],
    ],
  },
  'bw-098-1-claim-death': {
    when: [['deckArrival', 'is', 'Tserriednich']],
    test: [
      ['princeFatalCause', 'is', 'MorenaPlan'],
      ['morenaOrderSec', 'before', 'princeDeathSec'],
    ],
  },
  'bw-099-1-claim-fall': {
    when: [['troupeLeader', 'is', 'Chrollo']],
    test: [
      ['breakupCause', 'is', 'leaderMistake'],
      ['errorSec', 'before', 'disbandSec'],
    ],
  },
  'bw-060-1-claim-offer': {
    when: [['letterCourier', 'is', 'Fugetsu']],
    test: [
      ['serviceOffered', 'is', 'espionage'],
      ['serviceProvider', 'is', 'Kacho'],
      ['requestInstructions', 'is', true],
    ],
  },
  'bw-057-1-claim-makaha': {
    when: [['testimonyAuthor', 'is', 'Longhi']],
    test: [
      ['priorAccount', 'different', 'laterAccount'],
      ['priorAccountSec', 'before', 'makahaTalkSec'],
      ['makahaTalkSec', 'before', 'laterAccountSec'],
      ['changeSource', 'is', 'Makaha'],
    ],
  },
  'bw-137-1-claim-death': {
    when: [['awakenedHunter', 'is', 'Kurapika']],
    test: [
      ['remainingLifespanSec', 'is', 0],
      ['kurapikaFatalCause', 'is', 'EmperorTime'],
    ],
  },
  'bw-002-1-claim-remote': {
    when: [['classVictim', 'is', 'Barrigen']],
    test: [
      ['ryojiRoomBarrigen', 'not', 1014],
      ['ryojiRoomMyuhan', 'not', 1014],
    ],
  },
  'bw-102-1-claim-channel': {
    when: [['warehouseContact', 'is', 'Wang']],
    test: [
      ['mafiaRecipient', 'is', 'Luzurus'],
      ['mafiaSubject', 'is', 'TroupeObjectives'],
    ],
  },
  'bw-120-1-claim-escape': {
    when: [['cellVisitor', 'is', 'Cleapatro']],
    test: [
      ['redeployStartSec', 'atMost', 'beyondExitSec'],
      ['beyondExitSec', 'atMost', 'redeployEndSec'],
      ['escapeRoute', 'is', 'unguarded'],
    ],
  },
  'silent-majority-kurapika-1-operator-range': {
    when: [
      ['dollWitness', 'is', 'Loberry'],
      ['classVictim', 'is', 'Barrigen'],
    ],
    test: [
      ['dollOriginA', 'same', 'dollOriginB'],
      ['distanceA', 'atMost', 'dollRangeMetres'],
      ['distanceB', 'atMost', 'dollRangeMetres'],
      ['measuredCentre', 'same', 'dollOriginA'],
    ],
  },
}
