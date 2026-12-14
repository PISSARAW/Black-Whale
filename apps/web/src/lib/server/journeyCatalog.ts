import type { Locale } from '$lib/i18n/config'
import { TOUR_MODE_PATHS } from '$lib/tour/modePaths'

type Copy = Record<Locale, string>
export interface Journey {
  slug: string
  chapter: number
  title: Copy
  focus: Copy
  event: string
  question: string
  person: [string, string]
  ability?: [string, string]
  place: [number, string, string, string]
  view?: string
  film?: string
  game?: keyof typeof games
  source?: string
}

export const games = {
  investigate: { path: '/investigation/eleven-seconds', en: 'Eleven seconds', fr: 'Onze secondes' },
  morena: { path: TOUR_MODE_PATHS.morena, en: 'Negotiate with Morena', fr: 'Négocier avec Morena' },
  clash: { path: TOUR_MODE_PATHS.clash, en: 'Clash · Free duel', fr: 'Clash · Duel libre' },
  infiltration: {
    path: TOUR_MODE_PATHS.infiltration,
    en: 'Infiltration · Free play',
    fr: 'Infiltration · Partie libre',
  },
  strategy: {
    path: TOUR_MODE_PATHS.strategy,
    en: 'Strategy · Free play',
    fr: 'Stratégie · Partie libre',
  },
}

// Each chapter is the earliest safe entry point for the whole itinerary.
// Optional editorial briefs and films have their own publication gates.
export const journeys: Journey[] = [
  {
    slug: 'suite-1014',
    chapter: 359,
    title: { en: 'The missing guards of room 1014', fr: 'Les gardes de la chambre 1014' },
    focus: {
      en: 'Trace Kurapika’s first discoveries from the bathroom to the corridor. Which guards were found together?',
      fr: 'Suivez les premières découvertes de Kurapika de la salle de bains au couloir. Quels gardes ont été retrouvés ensemble ?',
    },
    event: 'ch-359-woody-is-found-dead',
    question: 'suite-1014#q1',
    person: ['kurapika', 'Kurapika'],
    place: [1, 'room-1014', 'Room 1014', 'Chambre 1014'],
  },
  {
    slug: 'nen-lessons',
    chapter: 369,
    title: { en: 'Kurapika’s first Nen class', fr: 'Le premier cours de Nen de Kurapika' },
    focus: {
      en: 'Count the delegates, then check who raises a hand. How much does Kurapika actually learn about the room?',
      fr: 'Comptez les délégués, puis relevez les mains levées. Que sait vraiment Kurapika des personnes présentes ?',
    },
    event: 'ch-369-the-princes-send-their-guards-to-the-first-nen-class',
    question: 'nen-lessons#q3',
    person: ['kurapika', 'Kurapika'],
    place: [1, 'room-1014', 'Room 1014', 'Chambre 1014'],
  },
  {
    slug: 'silent-majority',
    chapter: 370,
    title: {
      en: 'Silent Majority through Loberry’s eyes',
      fr: 'Silent Majority à travers les yeux de Loberry',
    },
    focus: {
      en: 'Place the witness and the victim in the classroom. Compare what Loberry could see with what the film shows the audience.',
      fr: 'Situez le témoin et la victime dans la salle de cours. Comparez ce que voit Loberry à ce que le film montre au spectateur.',
    },
    event: 'ch-370-silent-majority-kills-barrigen',
    question: 'silent-majority#q4',
    person: ['loberry', 'Loberry'],
    place: [1, 'room-1014', 'Room 1014', 'Chambre 1014'],
    film: 'silent-majority',
    game: 'investigate',
  },
  {
    slug: 'camilla',
    chapter: 373,
    title: { en: 'Camilla’s encounter with Musse', fr: 'Camilla face à Musse' },
    focus: {
      en: 'Reconstruct the order of the shots and Camilla’s return. Try changing the starting conditions in the lab.',
      fr: 'Reconstituez la chronologie des tirs et du retour de Camilla. Dans le laboratoire, essayez de modifier les conditions de départ.',
    },
    event: 'ch-373-camilla-resurrects-after-musse-kills-her',
    question: 'camilla#q3',
    person: ['prince-camilla', 'Camilla'],
    place: [1, 'room-1001', 'Benjamin’s quarters', 'Appartements de Benjamin'],
    game: 'clash',
    source: 'prince-benjamin',
  },
  {
    slug: 'luini',
    chapter: 378,
    title: { en: 'Luini and the Tier 5 warehouse', fr: 'Luini et l’entrepôt du niveau 5' },
    focus: {
      en: 'Find the guard post on the plan. Examine the reconstructed sightlines before considering how Luini could cross the space.',
      fr: 'Repérez le poste de garde sur le plan. Examinez les angles de vue reconstitués avant d’étudier comment Luini peut traverser les lieux.',
    },
    event: 'ch-378-luini-empties-the-tier-5-warehouse-guardpost',
    question: 'mafia#q1',
    person: ['luini', 'Luini'],
    ability: ['luini-spatial-teleportation', 'Luini'],
    place: [5, 't5-warehouses', 'Warehouses', 'Entrepôts'],
    view: 'cha-r-warehouse-guardpost-incident',
    game: 'infiltration',
  },
  {
    slug: 'melody',
    chapter: 383,
    title: {
      en: 'Melody’s concert and the twins’ escape',
      fr: 'Le concert de Melody et la fuite des jumelles',
    },
    focus: {
      en: 'Time the solo against Kacho and Fugetsu’s route. Return to the banquet hall to see what the audience could observe.',
      fr: 'Comparez la durée du solo au trajet de Kacho et Fugetsu. Revenez dans la salle du banquet pour examiner ce que le public pouvait voir.',
    },
    event: 'ch-383-without-you-rejoins-fugetsu-aboard-the-black-whale',
    question: 'twins#q5',
    person: ['melody', 'Melody'],
    ability: ['melody-enchanting-music', 'Melody'],
    place: [1, 'banquet-hall', 'Concert hall', 'Salle du banquet'],
    view: 'banquet-melody-concert',
    film: 'melodys-concert',
    source: 'prince-fugetsu',
  },
  {
    slug: 'theta',
    chapter: 385,
    title: { en: 'Theta’s Zetsu lesson', fr: 'La leçon de Zetsu de Theta' },
    focus: {
      en: 'Look at the positions of Theta and Tserriednich during training. What can another guard verify on entering the room?',
      fr: 'Observez les positions de Theta et de Tserriednich pendant l’entraînement. Que peut vérifier un garde en entrant dans la pièce ?',
    },
    event: 'ch-385-theta-shoots-tserriednich-during-zetsu',
    question: 'theta#q4',
    person: ['theta', 'Theta'],
    place: [1, 'room-1004', 'Room 1004', 'Chambre 1004'],
    view: 'tserriednich-zetsu-training',
    source: 'prince-tserriednich',
  },
  {
    slug: 'room-3101',
    chapter: 394,
    title: { en: 'The trap in room 3101', fr: 'Le piège de la chambre 3101' },
    focus: {
      en: 'Follow Tassi up to the threshold. Which part of the room can someone in the corridor actually see?',
      fr: 'Suivez Tassi jusqu’au seuil. Quelle partie de la chambre peut-on vraiment voir depuis le couloir ?',
    },
    event: 'ch-394-the-room-3101-trap-claims-tassi',
    question: 'heil-ly#q2',
    person: ['tassi', 'Tassi'],
    place: [3, 'room-3101', 'Room 3101', 'Chambre 3101'],
    view: 'room-3101-entrance-trap',
    game: 'infiltration',
  },
  {
    slug: 'heil-ly',
    chapter: 398,
    title: { en: 'Hinrigh tracks the Heil-Ly hideout', fr: 'Hinrigh sur la piste des Heil-Ly' },
    focus: {
      en: 'Follow the transmitter signal between tiers. How precisely does it locate the hideout?',
      fr: 'Suivez le signal de l’émetteur entre les niveaux. Avec quelle précision peut-on situer la cachette ?',
    },
    event: 'ch-398-the-heil-ly-hideout-is-traced-to-tier-2',
    question: 'heil-ly#q6',
    person: ['hinrigh-biganduffno', 'Hinrigh'],
    ability: ['biohazard-hinrigh', 'Biohazard'],
    place: [2, 't2-vip', 'Heil-Ly hideout', 'Cachette des Heil-Ly'],
    view: 'heilly-processing-room',
    source: 'mafia-heilly',
  },
  {
    slug: 'longhi',
    chapter: 401,
    title: { en: 'Longhi’s offer to Kurapika', fr: 'La proposition de Longhi à Kurapika' },
    focus: {
      en: 'Check the terms of Moonlight Act and the family connection Longhi describes. What would an alliance change for Tubeppa?',
      fr: 'Examinez les clauses de Moonlight Act et le lien familial évoqué par Longhi. Que changerait une alliance pour Tubeppa ?',
    },
    event: 'ch-401-longhi-offers-kurapika-a-binding-alliance',
    question: 'royal-family#q1',
    person: ['longhi', 'Longhi'],
    ability: ['moonlight-act', 'Moonlight Act'],
    place: [1, 'room-1014', 'Room 1014', 'Chambre 1014'],
    film: 'beyond-neroes-children',
    source: 'prince-tubeppa',
    game: 'strategy',
  },
  {
    slug: 'hisoka',
    chapter: 405,
    title: { en: 'Finding Hisoka in the VIP casino', fr: 'Retrouver Hisoka au casino VIP' },
    focus: {
      en: 'Separate the sighting in the casino from the earlier reports. Which identification can you trust by this chapter?',
      fr: 'Distinguez la scène du casino des signalements précédents. À quelle identification peut-on se fier à ce stade ?',
    },
    event: 'ch-405-the-real-hisoka-appears-at-the-tier-1-casino',
    question: 'hisoka#q6',
    person: ['hisoka', 'Hisoka'],
    place: [1, 'casino', 'VIP casino', 'Casino VIP'],
    source: 'phantom-troupe',
  },
  {
    slug: 'morena',
    chapter: 410,
    title: {
      en: 'Morena and Borksen at the card table',
      fr: 'Morena et Borksen autour du jeu de cartes',
    },
    focus: {
      en: 'Trace the choice of cards through to Borksen’s answer. Compare the film with the chapter, then try a different hand.',
      fr: 'Suivez le choix des cartes jusqu’à la réponse de Borksen. Comparez le film au chapitre, puis essayez une autre main.',
    },
    event: 'ch-410-borksen-accepts-morena-s-offer',
    question: 'morena#q9',
    person: ['borksen', 'Borksen'],
    ability: ['contagion', 'Contagion'],
    place: [2, 't2-vip', 'Heil-Ly hideout', 'Cachette des Heil-Ly'],
    view: 'morena-office-negotiation-game',
    film: 'morenas-game',
    game: 'morena',
    source: 'mafia-heilly',
  },
  {
    slug: 'casino',
    chapter: 420,
    title: { en: 'Tserriednich meets Hisoka', fr: 'Tserriednich rencontre Hisoka' },
    focus: {
      en: 'Study the approach through the VIP casino. Which details come from the chapter and which depend on the reconstructed camera angle?',
      fr: 'Étudiez le trajet dans le casino VIP. Quels détails viennent du chapitre et lesquels dépendent de l’angle de vue reconstitué ?',
    },
    event: 'ch-420-tserriednich-encounters-hisoka-in-the-vip-casino',
    question: 'hisoka#q10',
    person: ['prince-tserriednich', 'Tserriednich'],
    ability: ['parallel-future', 'Laplace Devil'],
    place: [1, 'casino', 'VIP casino', 'Casino VIP'],
    view: 'casino-420-laplace-approach',
    source: 'prince-tserriednich',
  },
]

export const journeyPath = (item: Journey) => '/journeys/' + item.slug
