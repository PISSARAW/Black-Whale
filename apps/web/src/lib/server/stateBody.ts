import type { StateEvidence, WorldTimeEvent } from '@black-whale/world-model'
import { readableEvent } from './eventReveals'

const labels = {
  'seed-demo': [
    'Approche les mains de la graine pour montrer Erigeron',
    'Brings his hands near the seed to demonstrate Erigeron',
  ],
  'seed-loan': [
    'Utilise Erigeron autour du verre par le prêt de Kurapika',
    'Uses Erigeron around the glass on loan from Kurapika',
  ],
  'damage-transfer': [
    'Touche Yokotani pour détourner le coup de sabre',
    'Touches Yokotani to redirect the sword strike',
  ],
  'haiku-gift': ['Remet un haïku de protection à Fugetsu', 'Hands Fugetsu a protective haiku'],
  'agency-restored': [
    'Reprend le contrôle après le retrait du parasite',
    'Regains control after the parasite detaches',
  ],
  'doll-visible': ['Voit la poupée de Silent Majority', 'Sees the Silent Majority doll'],
  'doll-gone': [
    'Ne voit plus la poupée après la mort de Barrigen',
    'No longer sees the doll after Barrigen dies',
  ],
  'smoke-cleared': [
    'Retrouve son jugement après la disparition du double de fumée',
    'Regains his judgment when the smoke clone disappears',
  ],
  'skill-four': ['Utilise Hanzo Skill 4', 'Uses Hanzo Skill 4'],
  predator: ['Predator neutralise la bête de Salé-Salé', 'Predator neutralizes Salé-Salé’s beast'],
  'stand-by-me': ['Utilise Stand By Me', 'Uses Stand By Me'],
  'muteking-charge': [
    'Charge Muteking au contact de Yushohi',
    'Charges Muteking by touching Yushohi',
  ],
  'muteking-contact': [
    'Contact avec Chiyamasi pendant la charge de Muteking',
    'In contact with Chiyamasi while Muteking charges',
  ],
  aerosol: [
    'Exposition à TSK-17, infection non établie',
    'Exposed to TSK-17, infection unconfirmed',
  ],
  curse: ['Active la malédiction Yomotsu Hegui', 'Activates the Yomotsu Hegui curse'],
  disguise: ['Quitte la chambre 1004 sous un déguisement', 'Leaves room 1004 in disguise'],
  parallel: ['Teste les limites de Parallel Future', 'Tests the limits of Parallel Future'],
  'laplace-devil': [
    'Active Laplace’s Devil face à Hisoka',
    'Activates Laplace’s Devil against Hisoka',
  ],

  'level-zero': ['Contagion · niveau 0', 'Contagion · level 0'],
  'love-dial': ['Utilise Love Dial', 'Uses Love Dial'],
  'double-1012': ['Double au chevet de Momoze', 'Double at Momoze’s bedside'],
  'double-cell': ['Double dans la cellule de Tuffdy', 'Double in Tuffdy’s cell'],
  lsdf: ['Gardes matérialisés au repaire', 'Conjured guards at the hideout'],
  'predicted-body': [
    'Exécution apparente dans la prévision',
    'Apparent execution in the prediction',
  ],
  dead: ['Décès constaté', 'Confirmed death'],
  'body-death': ['Mort du corps constatée', 'Physical death observed'],
  alive: ['Retour à la vie', 'Restored to life'],
  injured: ['Blessure constatée', 'Injury observed'],
  infected: ['Infection confirmée', 'Infection confirmed'],
  unconscious: ['Perte de connaissance', 'Loss of consciousness'],
  awake: ['Reprise de conscience', 'Regained consciousness'],
  asleep: ['Sommeil observé', 'Observed asleep'],
  'response-card': ['Carte de réponse récupérée', 'Response card recovered'],
  phone: ['Téléphone à disposition', 'Phone at hand'],
  'without-you': ['Without You prend les traits de Kacho', 'Without You takes Kacho’s form'],
  'post-mortem': ['Activation du Nen post mortem', 'Post-mortem Nen activated'],
  'steal-chain': ['Utilisation de Steal Chain', 'Steal Chain used'],
  'stealth-dolphin': ['Utilisation de Stealth Dolphin', 'Stealth Dolphin used'],
  'magical-worm': ['Ouverture de Magical Worm', 'Magical Worm opened'],
  'collective-nen': ['Éveil de la capacité collective', 'Collective ability awakened'],
  'mask-hisoka': ['Apparence de Hisoka', 'Appears as Hisoka'],
  'mask-owl': ['Apparence de la Chouette au casino', 'Owl disguise at the casino'],
  'mask-lynch': ['Apparence de Lynch', 'Appears as Lynch'],
  maid: ['Déguisement de domestique', 'Disguised as a maid'],
  'shikaku-body': ['Conscience dans le corps de Shikaku', 'Consciousness in Shikaku’s body'],
  'restricted-answer': ['Choix limité à oui ou non', 'Choice restricted to Yes or No'],
  'controlled-action': ['Actes sous manipulation', 'Actions under manipulation'],
  'balsamilco-body': [
    'Conscience dans le corps de Balsamilco',
    'Consciousness in Balsamilco’s body',
  ],
} satisfies Record<string, [string, string]>

export const bodyLabels: Record<string, [string, string]> = labels

type Observation = readonly [
  subjectId: string,
  kind: StateEvidence['kind'],
  key: string,
  value: keyof typeof labels | null,
  eventId: string,
  reveal?: number,
]

const resurrection = 'ch-373-camilla-resurrects-after-musse-kills-her'
const kacho = 'ch-383-kacho-dies-and-without-you-awakens'
const lynch = 'ch-393-bonolenov-kills-lynch'
const sandra = 'ch-364-vincent-attacks-room-1014'

// Only observations supported by the event text. A possession or an activation
// does not assert an indefinite inventory slot or an ongoing effect.
const observations: readonly Observation[] = [
  ['bill', 'nen', 'erigeron', 'seed-demo', 'ch-388-kurapika-rapidly-awakens-the-nen-students'],
  ['yuri', 'nen', 'erigeron', 'seed-loan', 'ch-388-kurapika-rapidly-awakens-the-nen-students'],
  [
    'terebellum',
    'nen',
    'damage-transfer',
    'damage-transfer',
    'ch-399-hinrigh-and-nobunaga-enter-the-heil-ly-hideout',
  ],
  ['basho', 'nen', 'haiku', 'haiku-gift', 'ch-402-kacho-s-posthumous-letters-are-distributed'],
  [
    'sayird',
    'consciousness',
    'agency',
    'agency-restored',
    'ch-361-kurapika-steals-sayird-s-ability',
  ],
  ['loberry', 'nen', 'silent-majority', 'doll-visible', 'ch-369-silent-majority-possesses-loberry'],
  ['loberry', 'nen', 'silent-majority', 'doll-gone', 'ch-370-silent-majority-kills-barrigen'],
  [
    'koroabde',
    'nen',
    'smoke-clone',
    'smoke-cleared',
    'ch-381-predator-devours-sale-sale-s-guardian-spirit-beast',
  ],
  ['hanzo', 'nen', 'skill-four', 'skill-four', 'ch-372-hanzo-avenges-momoze'],
  [
    'rihan',
    'nen',
    'predator',
    'predator',
    'ch-381-predator-devours-sale-sale-s-guardian-spirit-beast',
  ],
  ['yushohi', 'nen', 'stand-by-me', 'stand-by-me', 'ch-382-sale-sale-is-assassinated'],
  ['tassi', 'life', 'life', 'dead', 'ch-394-the-room-3101-trap-claims-tassi'],
  [
    'chiyamasi',
    'nen',
    'muteking',
    'muteking-charge',
    'ch-414-yushohi-and-chiyamasi-prepare-to-breach-room-1009',
  ],
  [
    'yushohi',
    'nen',
    'muteking',
    'muteking-contact',
    'ch-414-yushohi-and-chiyamasi-prepare-to-breach-room-1009',
  ],
  ['moswana', 'nen', 'curse', 'curse', 'ch-416-moswana-sacrifices-herself-and-curses-benjamin'],
  [
    'prince-tyson',
    'health',
    'exposure',
    'aerosol',
    'ch-417-benjamin-infects-tubeppa-and-tyson-with-tsk-17',
  ],
  [
    'prince-tubeppa',
    'health',
    'exposure',
    'aerosol',
    'ch-417-benjamin-infects-tubeppa-and-tyson-with-tsk-17',
  ],
  [
    'prince-tserriednich',
    'nen',
    'parallel',
    'parallel',
    'ch-418-tserriednich-tests-the-limits-of-parallel-future',
  ],
  [
    'prince-tserriednich',
    'identity',
    'appearance',
    'disguise',
    'ch-418-tserriednich-leaves-room-1004-through-route-a',
  ],
  [
    'prince-tserriednich',
    'nen',
    'laplace',
    'laplace-devil',
    'ch-420-tserriednich-encounters-hisoka-in-the-vip-casino',
  ],

  ['tuffdy', 'nen', 'double', 'double-1012', 'ch-368-momoze-is-assassinated', 372],
  ['hanzo', 'nen', 'double', 'double-cell', 'ch-372-hanzo-avenges-momoze'],
  ['yokotani', 'nen', 'lsdf', 'lsdf', 'ch-399-hinrigh-and-nobunaga-enter-the-heil-ly-hideout'],
  [
    'prince-tserriednich',
    'nen',
    'prediction',
    'predicted-body',
    'ch-418-tserriednich-watches-benjamin-execute-his-predicted-double',
  ],
  ['borksen', 'nen', 'contagion', 'level-zero', 'ch-410-borksen-accepts-morena-s-offer'],
  [
    'chrollo-lucilfer',
    'nen',
    'love-dial',
    'love-dial',
    'ch-406-chrollo-searches-the-funeral-procession',
  ],
  // These snapshots describe actions, never a second physical position for the controller.
  ['sayird', 'consciousness', 'agency', 'controlled-action', 'ch-360-sayird-is-manipulated'],
  [
    'sumidori',
    'consciousness',
    'host',
    'shikaku-body',
    'ch-386-shikaku-s-occupied-body-dies-outside-room-1007',
  ],
  [
    'prince-halkenburg',
    'consciousness',
    'host',
    'balsamilco-body',
    'ch-411-halkenburg-calls-benjamin-from-balsamilco-s-body',
  ],
  // The identity check does not reveal who now hosts Halkenburg.
  [
    'prince-halkenburg',
    'consciousness',
    'host',
    null,
    'ch-417-balsamilco-and-coventoba-are-held-under-surveillance',
  ],
  [
    'borksen',
    'consciousness',
    'choice',
    'restricted-answer',
    'ch-410-borksen-accepts-morena-s-offer',
  ],
  ['kurton', 'life', 'life', 'dead', 'ch-360-sayird-is-manipulated'],
  ['tuffdy', 'life', 'life', 'dead', 'ch-372-hanzo-avenges-momoze'],
  ['prince-salesale', 'life', 'life', 'dead', 'ch-382-sale-sale-is-assassinated'],
  // These observations concern the original bodies, independently of
  // the identities of the occupants or the survival of a displaced mind.
  [
    'shikaku',
    'health',
    'body',
    'body-death',
    'ch-386-shikaku-s-occupied-body-dies-outside-room-1007',
  ],
  ['prince-halkenburg', 'health', 'body', 'body-death', 'ch-404-halkenburg-s-body-dies'],
  ['woody', 'life', 'life', 'dead', 'ch-359-woody-is-found-dead'],
  ['kurapika', 'nen', 'steal-chain', 'steal-chain', 'ch-361-kurapika-steals-sayird-s-ability'],
  ['sandra', 'health', 'injury', 'injured', 'ch-363-vincent-stabs-a-servant-in-room-1014'],
  ['sandra', 'health', 'injury', null, sandra],
  ['sandra', 'life', 'life', 'dead', sandra],
  ['vincent', 'life', 'life', 'dead', 'ch-364-benjamin-hears-his-man-out-and-replaces-him'],
  [
    'prince-momoze',
    'consciousness',
    'awareness',
    'asleep',
    'ch-366-the-fourteen-suites-one-by-one',
  ],
  ['prince-momoze', 'life', 'life', 'dead', 'ch-368-momoze-is-assassinated', 372],
  [
    'kurapika',
    'consciousness',
    'awareness',
    'unconscious',
    'ch-368-emperor-time-runs-out-on-kurapika',
  ],
  [
    'kurapika',
    'consciousness',
    'awareness',
    'awake',
    'ch-369-kurapika-wakes-from-a-nine-hour-black-out',
  ],
  ['barrigen', 'life', 'life', 'dead', 'ch-370-silent-majority-kills-barrigen'],
  // Camilla's death and restoration occur within a single event. Only its final state is represented.
  ['prince-camilla', 'life', 'life', 'alive', resurrection],
  ['prince-camilla', 'nen', 'cat', 'post-mortem', resurrection],
  ['musse', 'life', 'life', 'dead', resurrection],
  ['prince-fugetsu', 'nen', 'magical-worm', 'magical-worm', 'ch-374-fugetsu-s-magical-worm-opens'],
  ['prince-kacho', 'possession', 'phone', 'phone', 'ch-374-fugetsu-s-magical-worm-opens'],
  ['myuhan', 'life', 'life', 'dead', 'ch-376-silent-majority-kills-myuhan'],
  [
    'prince-halkenburg',
    'nen',
    'collective',
    'collective-nen',
    'ch-382-halkenburg-commits-to-the-succession-contest',
  ],
  ['keeney', 'life', 'life', 'dead', 'ch-383-kacho-and-fugetsu-attempt-to-escape'],
  ['prince-kacho', 'life', 'life', 'dead', kacho],
  ['prince-kacho', 'nen', 'guardian', 'without-you', kacho],
  [
    'prince-fugetsu',
    'nen',
    'magical-worm',
    'magical-worm',
    'ch-383-without-you-rejoins-fugetsu-aboard-the-black-whale',
  ],
  [
    'kurapika',
    'nen',
    'stealth-dolphin',
    'stealth-dolphin',
    'ch-388-kurapika-rapidly-awakens-the-nen-students',
  ],
  [
    'bonolenov-ndongo',
    'identity',
    'appearance',
    'mask-hisoka',
    'ch-392-lynch-exposes-the-false-hisoka',
    405,
  ],
  ['bonolenov-ndongo', 'identity', 'appearance', 'mask-lynch', lynch, 405],
  ['lynch-fullbokko', 'life', 'life', 'dead', lynch, 405],
  [
    'bonolenov-ndongo',
    'identity',
    'appearance',
    'mask-owl',
    'ch-405-the-real-hisoka-appears-at-the-tier-1-casino',
  ],
  // The original body's death does not establish the death of the displaced consciousness.
  [
    'prince-halkenburg',
    'consciousness',
    'host',
    'balsamilco-body',
    'ch-404-halkenburg-takes-balsamilco-s-body',
  ],
  [
    'prince-halkenburg',
    'consciousness',
    'host',
    'balsamilco-body',
    'ch-404-halkenburg-s-body-dies',
  ],
  [
    'borksen',
    'possession',
    'answer',
    'response-card',
    'ch-409-borksen-fulfills-a-condition-of-contagion',
  ],
  [
    'sarahell',
    'identity',
    'appearance',
    'maid',
    'ch-411-sarahell-leaves-camilla-s-detention-room-in-disguise',
  ],
  [
    'prince-benjamin',
    'health',
    'infection',
    'infected',
    'ch-413-benjamin-discovers-the-body-swap-and-his-infection',
  ],
  // The cut on Terebellum's arm follows the attack on Yokotani (ch. 399).
  // It does not establish a head injury or an inability to walk.
  [
    'terebellum',
    'health',
    'injury',
    'injured',
    'ch-399-hinrigh-and-nobunaga-enter-the-heil-ly-hideout',
  ],
  [
    'fukataki',
    'life',
    'life',
    'dead',
    'ch-416-benjamin-confronts-camilla-under-special-martial-law',
  ],
  ['moswana', 'life', 'life', 'dead', 'ch-416-moswana-sacrifices-herself-and-curses-benjamin'],
  // The report covers both discovery and awakening. At detention the latter is known.
  [
    'balsamilco-might',
    'consciousness',
    'awareness',
    'awake',
    'ch-417-balsamilco-and-coventoba-are-held-under-surveillance',
  ],
  ['kanjidol', 'health', 'injury', 'injured', 'ch-415-ridge-subdues-kanjidol-during-martial-law'],
]

type SourcedEvent = WorldTimeEvent & { sources?: readonly { chapterId: string }[] }

export function bodyEvidence(events: readonly WorldTimeEvent[]): StateEvidence[] {
  const sources = new Map<string, SourcedEvent>(events.map((event) => [event.id, event]))
  return observations.flatMap(([subjectId, kind, key, value, eventId, reveal]) => {
    const event = sources.get(eventId)
    if (!event || event.isFlashback || !eventId.startsWith('ch-' + event.chapter + '-')) return []
    if (!event.sources?.some((s) => s.chapterId === 'ch-' + event.chapter)) return []
    const revealedAtChapter = Math.max(event.chapter, reveal ?? 0)
    if (!readableEvent(eventId, revealedAtChapter)) return []
    return [{ subjectId, kind, key, value, eventId, sourceId: eventId, revealedAtChapter }]
  })
}
