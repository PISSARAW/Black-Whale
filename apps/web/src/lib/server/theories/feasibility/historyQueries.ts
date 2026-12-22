import type { Query } from './evaluate'
import { given, requireAll } from './conditions'
// Only explicit values belong in this ledger. A missing parent, unreported
// action or unobserved trial cannot satisfy a negative comparison.

export const historyQueries: Readonly<Record<string, Query>> = {
  'beyond-no-royal-child-1-fourth-prince': requireAll(['tserriednichFather', 'not', 'Beyond']),
  'beyond-no-royal-child-1-all-princes': requireAll(
    ['benjaminFather', 'not', 'Beyond'],
    ['camillaFather', 'not', 'Beyond'],
    ['zhangLeiFather', 'not', 'Beyond'],
    ['tserriednichFather', 'not', 'Beyond'],
    ['tubeppaFather', 'not', 'Beyond'],
    ['tysonFather', 'not', 'Beyond'],
    ['luzurusFather', 'not', 'Beyond'],
    ['saleSaleFather', 'not', 'Beyond'],
    ['halkenburgFather', 'not', 'Beyond'],
    ['kachoFather', 'not', 'Beyond'],
    ['fugetsuFather', 'not', 'Beyond'],
    ['momozeFather', 'not', 'Beyond'],
    ['marayamFather', 'not', 'Beyond'],
    ['wobleFather', 'not', 'Beyond'],
  ),
  'bw-071-1-claim-priority': requireAll(['rivalPriorityForMarayam', 'is', 'low']),
  'bw-052-1-claim-loan': requireAll(
    ['borksenUsesRecruitPower', 'is', true],
    ['recruitPowerReturned', 'is', true],
  ),
  'bw-052-1-claim-inherit': requireAll(
    ['newCarrierInheritsChange', 'is', true],
    ['newCarrierBorrowed', 'is', false],
  ),
  'bw-097-1-claim-festival': requireAll(
    ['kurtaFestivalSponsor', 'is', 'Kakin'],
    ['kurtaFestivalType', 'is', 'Carnival'],
  ),
  'bw-097-1-claim-warning': requireAll(
    ['villageWarningSender', 'is', 'Sheila'],
    ['raidStartTime', 'before', 'warningTime'],
  ),
  'bw-053-1-claim-mind': requireAll(
    ['borksenSecretRevealed', 'is', true],
    ['disclosureVoluntary', 'is', false],
    ['disclosureChannel', 'is', 'thought'],
  ),
  'bw-046-1-claim-treasure': requireAll(['regaliaEmbodiment', 'is', 'Nasubi']),
  'bw-046-1-claim-theft': requireAll(['skillHunterEntry', 'is', 'NasubiNen']),
  'bw-046-1-claim-entry': given(
    [['theftComplete', 'is', true]],
    ['urnRecognizesChrollo', 'is', true],
  ),
  'bw-046-1-claim-shield': given(
    [['attackRepeated', 'is', true]],
    ['chrolloProtectedBeforeCoronation', 'is', true],
    ['chrolloProtectedAfterCoronation', 'is', false],
  ),
  'bw-047-1-claim-upgrade': given(
    [['regaliaCount', 'is', 3]],
    ['catTheftRequiresUpgrade', 'is', true],
  ),
  'bw-099-1-claim-error': requireAll(
    ['chrolloActualOutcome', 'different', 'chrolloIntendedOutcome'],
    ['deviationIntentional', 'is', false],
  ),
  'bw-100-1-claim-trap': requireAll(
    ['trapCreator', 'is', 'Hisoka'],
    ['setupTime', 'before', 'spidersArrivalTime'],
  ),
  'bw-060-1-claim-price': requireAll(['fugetsuProtectionRequired', 'is', true]),
  'bw-031-1-claim-deduction': requireAll(['benjaminSwapClue', 'is', 'palm']),
  'bw-058-1-claim-secret': given(
    [['testimonyAuthor', 'is', 'Longhi']],
    ['longhiKnowsCurseTarget', 'is', false],
  ),
  'bw-058-1-claim-terms': requireAll(['moonlightUndisclosedTermBinding', 'is', false]),
  'bw-057-1-claim-scope': requireAll(['actualOrderScope', 'before', 'longhiAttributedScope']),
  'bw-137-1-claim-rate': requireAll(['emperorElapsedSecondsAtCollapse', 'same', 'lifeHoursLost']),
  'bw-055-1-claim-rule': requireAll(
    ['patronFatherHeiLy', 'is', true],
    ['patronFatherChaR', 'is', true],
    ['patronFatherXiYu', 'is', true],
  ),
  'bw-055-1-claim-father': requireAll(['tserriednichFather', 'is', 'formerHeiLyBoss']),
  'bw-055-1-claim-killer': requireAll(['predecessorKiller', 'is', 'Morena']),
  'bw-002-1-claim-feed': given(
    [['stimulusOnlyDollSees', 'is', true]],
    ['userRespondsToStimulus', 'is', true],
  ),
  'bw-001-1-claim-knowledge': requireAll([
    'sheduleNenKnowledgeTime',
    'before',
    'sheduleExplanationTime',
  ]),
  'bw-101-1-claim-control': requireAll(['melodyIsolationCause', 'is', 'beastCompulsion']),
  'bw-103-1-claim-motive': requireAll(['sarasaAbductorAffiliation', 'is', 'princeMafia']),
  'bw-024-1-claim-mask': requireAll(
    ['chrolloMaskAvailableAtEncounter', 'is', true],
    ['maskTarget', 'is', 'Hisoka'],
  ),
  'bw-114-1-claim-infection': requireAll(['beyondReturnDiagnosis', 'is', 'Zobae']),
  'bw-114-1-claim-mind': given(
    [['beyondNenInterrupted', 'is', true]],
    ['beyondPersonalityRetained', 'is', false],
    ['lossCausedByInterruption', 'is', true],
  ),
  'bw-114-1-claim-age': requireAll(
    ['zobaeAgingRate', 'before', 'baselineAgingRate'],
    ['agingCause', 'is', 'Zobae'],
  ),
  'bw-115-1-claim-import': requireAll(['antImporter', 'is', 'Beyond']),
  'bw-115-1-claim-plot': requireAll(
    ['antCrisisCoordinator', 'is', 'Pariston'],
    ['antCrisisPartner', 'is', 'Beyond'],
    ['coordinationBeforeSpread', 'is', true],
  ),
  'bw-115-1-claim-isaac': requireAll(['antPlanTarget', 'is', 'Isaac']),
  'bw-116-1-claim-plan': requireAll(
    ['revolutionPlanners', 'is', 'BeyondAndNasubi'],
    ['agreementBeforeChange', 'is', true],
  ),
  'bw-116-1-claim-treaties': requireAll(
    ['kakinTreatiesReleased', 'is', true],
    ['releaseGround', 'is', 'nameChange'],
  ),
  'bw-117-1-claim-aid': requireAll(['nasubiSuccessionHelper', 'is', 'Beyond']),
  'bw-117-1-claim-promise': requireAll(
    ['reformPromisor', 'is', 'Nasubi'],
    ['reformInExchangeForAid', 'is', true],
    ['promiseBeforeCoronation', 'is', true],
  ),
  'bw-118-1-claim-challenge': requireAll(['isaacBanPurpose', 'is', 'challenge']),
  'bw-118-1-claim-search': requireAll(
    ['beyondFighterSearchFor', 'is', 'Isaac'],
    ['searchAfterBan', 'is', true],
  ),
  'bw-119-1-claim-nomination': requireAll(['paristonNominationSponsor', 'is', 'Beyond']),
  'bw-119-1-claim-delay': requireAll(
    ['paristonDelayBeneficiary', 'is', 'Beyond'],
    ['coordinatedDiversion', 'is', true],
  ),
  'bw-120-1-claim-venue': requireAll(['shipVenueProposer', 'is', 'Beyond']),
  'bw-121-1-claim-bait': requireAll(['announcementIntendedAudience', 'is', 'Troupe']),
  'bw-121-1-claim-response': requireAll(['spiderBoardingReason', 'is', 'announcement']),
  'bw-018-1-claim-head': requireAll(['displayedHeadIdentity', 'is', 'Pairo']),
  'bw-018-1-claim-order': requireAll(
    ['kurtaOrderCommissioner', 'is', 'Tserriednich'],
    ['kurtaOrderTime', 'before', 'raidStartTime'],
  ),
  'bw-085-1-claim-finale': requireAll(['mangaLastArc', 'is', 'crossing']),
  'bw-133-1-claim-dates': requireAll(
    ['bookDatingExact', 'is', true],
    ['firstExamDatingExact', 'is', true],
    ['yearsBetweenBookAndExam', 'is', 11],
  ),
  'bw-133-1-claim-don': requireAll(['hunterCharterGoal', 'is', 'findDon']),
  'bw-133-1-claim-book': requireAll(['firstExpeditionInspiration', 'is', 'DonBook']),
  'bw-133-1-claim-nen': requireAll(['nenOriginalPurpose', 'is', 'continentSurvival']),
  'bw-133-1-claim-secret': requireAll(['nenSecrecyMotive', 'is', 'deterTravel']),
  'bw-133-1-claim-ban': requireAll(['beyondBanEnd', 'is', 'IsaacDeath']),
  'bw-133-1-claim-queen': requireAll(['queenArrivalOrganizer', 'is', 'Pariston']),
  'bw-133-1-claim-aid': requireAll(
    ['reinforcementBlocker', 'is', 'Pariston'],
    ['reinforcementRequest', 'is', 'MorelAndKnov'],
  ),
  'bw-133-1-claim-death': requireAll(
    ['paristonDesiredOutcome', 'is', 'IsaacDeath'],
    ['instructionBeforeDuel', 'is', true],
  ),
  'bw-133-1-claim-tracker': requireAll(['giftBookDevice', 'is', 'tracker']),
  'bw-133-1-claim-leak': requireAll(
    ['villageCoordinatesSender', 'is', 'Sheila'],
    ['coordinatesTime', 'before', 'raidStartTime'],
  ),
  'bw-133-1-claim-agent': requireAll(
    ['sheilaAssignmentIssuer', 'is', 'Pariston'],
    ['assignmentBeforeTrip', 'is', true],
  ),
  'bw-133-1-claim-identity': requireAll(['sheilaIdentity', 'same', 'paristonIdentity']),
  'bw-133-1-claim-origin': requireAll(['kurtaOrigin', 'is', 'DarkContinent']),
  'bw-133-1-claim-gate': requireAll(['gatekeepersRecognizeKurtaAccess', 'is', true]),
  'bw-133-1-claim-feud': requireAll(
    ['meteorKurtaConflict', 'is', true],
    ['feudBeforeChrollo', 'is', true],
  ),
  'bw-133-1-claim-revenge': requireAll(['kurtaRaidMotive', 'is', 'feudRevenge']),
  'bw-133-1-claim-order': requireAll(
    ['kurtaRaidCommander', 'is', 'Pariston'],
    ['ordersBeforeRaid', 'is', true],
  ),
  'bw-133-1-claim-survivor': requireAll(
    ['kurapikaSpareOrder', 'is', true],
    ['orderBeforeDeparture', 'is', true],
  ),
  'bw-133-1-claim-career': requireAll(
    ['kurapikaCareerInfluencer', 'is', 'Pariston'],
    ['interventionBeforeRevenge', 'is', true],
  ),
  'bw-133-1-claim-meeting': requireAll(['kurapikaParistonMetByElection', 'is', false]),
  'bw-133-1-claim-sarasa': requireAll(
    ['sheilaTroupeSubject', 'is', 'Sarasa'],
    ['contactIndependentOfPariston', 'is', true],
  ),
  'bw-110-1-claim-mother': requireAll(['feitanMother', 'is', 'Kikyo']),
  'bw-110-1-claim-date': requireAll(['feitanBirth', 'before', 'silvaWedding']),
  'bw-110-1-claim-city': requireAll(['meteorCitySeparationParent', 'is', 'Kikyo']),
  'bw-111-1-claim-father': requireAll(['feitanFather', 'is', 'Silva']),
  'bw-111-1-claim-mother': requireAll(['feitanMother', 'not', 'Kikyo']),
  'bw-111-1-claim-first': requireAll(
    ['feitanFather', 'is', 'Silva'],
    ['feitanBirth', 'before', 'earliestOtherSonBirth'],
  ),
  'bw-111-1-claim-city': requireAll(['meteorCitySeparationParent', 'is', 'Silva']),
  'bw-112-1-claim-brother': requireAll(['kallutoMissingBrother', 'is', 'Feitan']),
  'bw-112-1-claim-join': requireAll(['kallutoJoiningMotive', 'is', 'retrieveBrother']),
  'bw-113-1-claim-draft': requireAll(['draft2005Brother', 'is', 'Feitan']),
  'bw-113-1-claim-rewrite': given(
    [['draft2005Brother', 'is', 'Feitan']],
    ['revisedSibling', 'is', 'Alluka'],
    ['revisionYear', 'before', 2011],
  ),
  'bw-086-1-claim-mother': requireAll(
    ['feitanMother', 'is', 'Kikyo'],
    ['feitanFather', 'not', 'Silva'],
  ),
  'bw-086-1-claim-father': requireAll(
    ['feitanFather', 'is', 'Silva'],
    ['feitanMother', 'not', 'Kikyo'],
  ),
}
