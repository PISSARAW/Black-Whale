import type { Rule } from './model'

export const laterCases = {
  escape: {
    kind: 'leg',
    events: [
      'ch-420-tserriednich-encounters-hisoka-in-the-vip-casino',
      'ch-420-tserriednich-descends-the-emergency-stair-and-reaches-the-exterior-deck',
    ],
    args: ['prince-tserriednich'],
    label: {
      fr: 'La rencontre au casino précède la sortie sur le pont extérieur.',
      en: 'The casino encounter precedes the exit onto the outer deck.',
    },
  },
  thieves: {
    kind: 'scan',
    events: [],
    args: ['kurapika', 'chrollo-lucilfer'],
    label: {
      fr: 'Rencontre physique entre Kurapika et Chrollo.',
      en: 'Physical encounter between Kurapika and Chrollo.',
    },
  },
  prince: {
    kind: 'scan',
    events: [],
    args: ['chrollo-lucilfer', 'prince-tserriednich'],
    label: {
      fr: 'Chrollo et le quatrième prince réunis.',
      en: 'Chrollo and the fourth prince together.',
    },
  },
  fire: {
    kind: 'leg',
    events: ['ch-404-halkenburg-takes-balsamilco-s-body', 'scene:413.1'],
    args: ['balsamilco-might'],
    label: {
      fr: 'Corps de Balsamico du ministère à la 1009 au tir. La conscience reste à identifier.',
      en: 'Balsamilco’s body from the ministry to 1009 at the shot. Conscious control remains open.',
    },
  },
  rice: {
    kind: 'pair',
    events: ['ch-386-shikaku-s-occupied-body-dies-outside-room-1007'],
    args: ['rice', 'prince-luzurus'],
    label: {
      fr: 'Rice auprès de Luzurus lors de la chute de Shikaku.',
      en: 'Rice with Luzurus when Shikaku falls.',
    },
  },
  relay: {
    kind: 'before',
    events: ['ch-414-luzurus-orders-his-guards-not-to-resist', 'scene:413.1'],
    args: [],
    label: {
      fr: 'L’ordre de Luzurus à ses gardes a-t-il précédé le tir ? Un autre signal reste possible.',
      en: 'Did the order to Luzurus’s guards precede the shot? Another signal remains possible.',
    },
  },
  target: {
    kind: 'at',
    events: ['scene:413.1'],
    args: ['prince-luzurus', '1007'],
    label: {
      fr: 'Luzurus en 1007 à l’instant du tir depuis 1009.',
      en: 'Luzurus in 1007 at the shot from 1009.',
    },
  },
  diversion: {
    kind: 'pair',
    events: ['ch-414-luzurus-orders-his-guards-not-to-resist'],
    args: ['rice', 'prince-luzurus'],
    label: {
      fr: 'Rice auprès de Luzurus quand il ordonne de ne pas résister.',
      en: 'Rice with Luzurus at the order not to resist.',
    },
  },
  witnesses: {
    kind: 'pair',
    events: ['ch-417-benjamin-stages-tserriednich-s-execution-and-detains-his-guards'],
    args: ['prince-benjamin', 'salkov'],
    label: {
      fr: 'Benjamin et Salkov ensemble à l’exécution apparente.',
      en: 'Benjamin and Salkov together at the apparent execution.',
    },
  },
  kaiser: {
    kind: 'scan',
    events: [],
    args: ['kaiser', 'beyond-netero'],
    label: { fr: 'Accès physique de Kaiser à Beyond.', en: 'Physical access to Beyond by Kaiser.' },
  },
  mizai: {
    kind: 'scan',
    events: [],
    args: ['mizaistom-nana', 'beyond-netero'],
    label: {
      fr: 'Accès physique de Mizaistom à Beyond.',
      en: 'Physical access to Beyond by Mizaistom.',
    },
  },
  guards: {
    kind: 'scan',
    events: [],
    args: ['borksen', 'salkov'],
    label: {
      fr: 'Rencontre de Borksen avec Salkov, l’un des gardes.',
      en: 'Borksen meeting Salkov, one of the guards.',
    },
  },
  real: {
    kind: 'pair',
    events: ['ch-405-the-real-hisoka-appears-at-the-tier-1-casino'],
    args: ['hisoka', 'bonolenov-ndongo'],
    label: {
      fr: 'Deux corps distincts au casino, Hisoka et Bonolenov.',
      en: 'Two distinct bodies at the casino, Hisoka and Bonolenov.',
    },
  },
  trial: {
    kind: 'scan',
    events: [],
    args: ['kaiser', 'prince-camilla'],
    label: {
      fr: 'Proximité physique de Kaiser et Camilla.',
      en: 'Physical proximity between Kaiser and Camilla.',
    },
  },
  luzurus: {
    kind: 'scan',
    events: [],
    args: ['prince-luzurus', 'chrollo-lucilfer'],
    label: { fr: 'Réunion de Luzurus et Chrollo.', en: 'Luzurus and Chrollo together.' },
  },
  kalluto: {
    kind: 'pair',
    events: ['ch-377-the-phantom-troupe-divides-the-search-for-hisoka'],
    args: ['kalluto-zoldyck', 'illumi'],
    label: {
      fr: 'Kalluto et Illumi au rassemblement de la Brigade.',
      en: 'Kalluto and Illumi at the Troupe gathering.',
    },
  },
  longhi: {
    kind: 'pair',
    events: ['ch-401-longhi-offers-kurapika-a-binding-alliance'],
    args: ['longhi', 'kurapika'],
    label: { fr: 'Longhi avec Kurapika pour négocier.', en: 'Longhi with Kurapika to negotiate.' },
  },
  saiyu: {
    kind: 'pair',
    events: ['ch-412-beyond-meets-judge-cleapatro'],
    args: ['saiyu', 'beyond-netero'],
    label: { fr: 'Saiyu à la prison de Beyond.', en: 'Saiyu at Beyond’s prison.' },
  },
  hinrigh: {
    kind: 'scan',
    events: [],
    args: ['hinrigh-biganduffno', 'prince-zhanglei'],
    label: {
      fr: 'Accès direct de Hinrigh à Zhang Lei.',
      en: 'Hinrigh’s direct access to Zhang Lei.',
    },
  },
  kidnap: {
    kind: 'scan',
    events: [],
    args: ['yushohi', 'kurapika'],
    label: {
      fr: 'Interception physique de Kurapika par Yushohi.',
      en: 'Physical interception of Kurapika by Yushohi.',
    },
  },
  babi: {
    kind: 'pair',
    events: ['scene:415.1'],
    args: ['babimyna', 'kurapika'],
    label: { fr: 'Babimyna en 1014 auprès de Kurapika.', en: 'Babimyna in 1014 with Kurapika.' },
  },
  oito: {
    kind: 'pair',
    events: ['ch-415-oito-is-confined-to-room-1014-s-bedroom'],
    args: ['babimyna', 'queen-oito'],
    label: {
      fr: 'Babimyna auprès d’Oito pendant le confinement.',
      en: 'Babimyna with Oito during confinement.',
    },
  },
  bill: {
    kind: 'pair',
    events: ['ch-368-emperor-time-runs-out-on-kurapika'],
    args: ['bill', 'kurapika'],
    label: {
      fr: 'Bill auprès de Kurapika à son effondrement.',
      en: 'Bill with Kurapika at his collapse.',
    },
  },
  nursery: {
    kind: 'pair',
    events: ['ch-411-kurapika-opens-the-second-nen-class'],
    args: ['queen-oito', 'kurapika'],
    label: {
      fr: 'Oito et Kurapika sur les lieux du second cours. Cela ne localise pas Woble.',
      en: 'Oito and Kurapika at the second class. This does not locate Woble.',
    },
  },
  repeat: {
    kind: 'before',
    events: [
      'ch-411-kurapika-opens-the-second-nen-class',
      'ch-412-kurapika-postpones-the-second-nen-class',
    ],
    args: [],
    label: {
      fr: 'Ouverture du second cours avant son report. L’origine de l’interruption reste ouverte.',
      en: 'Second class opens before postponement. The cause remains open.',
    },
  },
  body: {
    kind: 'both',
    events: [
      'ch-416-benjamin-breaches-room-1004-and-shoots-tserriednich',
      'ch-417-benjamin-stages-tserriednich-s-execution-and-detains-his-guards',
    ],
    args: ['prince-benjamin', '1004'],
    label: {
      fr: 'Benjamin présent aux deux observations en 1004. Sa perception reste inconnue.',
      en: 'Benjamin present at both observations in 1004. His perception is unknown.',
    },
  },
  double: {
    kind: 'pair',
    events: ['ch-418-tserriednich-watches-benjamin-execute-his-predicted-double'],
    args: ['prince-tserriednich', 'prince-benjamin'],
    label: {
      fr: 'Benjamin et Tserriednich dans la même chambre lors de la scène revisitée.',
      en: 'Benjamin and Tserriednich in the same room in the revisited scene.',
    },
  },
  nemesis: {
    kind: 'scan',
    events: [],
    args: ['kurapika', 'beyond-netero'],
    label: { fr: 'Rencontre de Kurapika avec Beyond.', en: 'Kurapika meeting Beyond.' },
  },
  vision: {
    kind: 'before',
    events: [
      'ch-416-tserriednich-prepares-salkov-to-witness-his-false-death',
      'ch-416-benjamin-breaches-room-1004-and-shoots-tserriednich',
    ],
    args: [],
    label: {
      fr: 'Préparation en 1004 avant le tir. L’activation exacte reste inconnue.',
      en: 'Preparation in 1004 before the shot. Exact activation remains unknown.',
    },
  },
  wake: {
    kind: 'before',
    events: [
      'ch-418-tserriednich-watches-benjamin-execute-his-predicted-double',
      'ch-418-tserriednich-stages-his-own-sealed-coffin-wake',
    ],
    args: [],
    label: {
      fr: 'L’exécution revisitée précède la veillée.',
      en: 'The revisited execution precedes the wake.',
    },
  },
  doll: {
    kind: 'pair',
    events: ['ch-369-silent-majority-possesses-loberry'],
    args: ['kurapika', 'loberry'],
    label: {
      fr: 'Kurapika et Loberry dans la pièce à l’apparition de la poupée.',
      en: 'Kurapika and Loberry in the room when the doll appears.',
    },
  },
  guard: {
    kind: 'pair',
    events: ['ch-369-the-princes-send-their-guards-to-the-first-nen-class'],
    args: ['satobi', 'barrigen'],
    label: {
      fr: 'Satobi et Barrigen à l’arrivée au cours, avant les morsures.',
      en: 'Satobi and Barrigen at class arrival before the bites.',
    },
  },
  cycle: {
    kind: 'measurement',
    events: [],
    args: [],
    label: {
      fr: 'La chronologie ne sépare pas les cycles de Zetsu à la seconde près.',
      en: 'The clock cannot isolate individual Zetsu cycles to the second.',
    },
  },
  contaminated: {
    kind: 'measurement',
    events: [],
    args: [],
    label: {
      fr: 'Aucune pièce identifiée ne permet de comparer les symptômes de ses visiteurs.',
      en: 'No identified room allows comparison of symptoms among visitors.',
    },
  },
  tunnel: {
    kind: 'nen',
    events: ['ch-374-fugetsu-s-magical-worm-opens'],
    args: ['prince-fugetsu', 'TRAVERSED'],
    label: {
      fr: 'Passage par la porte lors du premier trajet connu. La destination maudite reste à identifier.',
      en: 'Door crossing on the first known trip. The cursed destination is unidentified.',
    },
  },
} satisfies Record<string, Rule>
