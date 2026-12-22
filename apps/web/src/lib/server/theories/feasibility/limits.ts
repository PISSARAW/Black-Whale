import type { Rule } from './model'

export const scopeAndEarlyCases = {
  family: {
    kind: 'canon',
    events: [],
    args: [],
    label: {
      fr: 'Les positions à bord ne distinguent pas les filiations.',
      en: 'Positions aboard cannot distinguish family relationships.',
    },
  },
  past: {
    kind: 'canon',
    events: [],
    args: [],
    label: {
      fr: 'La séquence à vérifier précède le départ du navire.',
      en: 'The sequence to check predates departure.',
    },
  },
  mind: {
    kind: 'canon',
    events: [],
    args: [],
    label: {
      fr: 'La chronologie ne révèle ni intention ni connaissance privée.',
      en: 'The timeline cannot establish intent or private knowledge.',
    },
  },
  politics: {
    kind: 'canon',
    events: [],
    args: [],
    label: {
      fr: 'Le statut ou l’accord dépend des règles de succession et des engagements pris.',
      en: 'Status or agreement depends on succession rules and commitments.',
    },
  },
  power: {
    kind: 'canon',
    events: [],
    args: [],
    label: {
      fr: 'La règle de Nen proposée ne découle pas des positions physiques.',
      en: 'The proposed Nen rule cannot be inferred from physical positions.',
    },
  },
  art: {
    kind: 'canon',
    events: [],
    args: [],
    label: {
      fr: 'Un choix de narration ou de dessin exige une comparaison ou une source explicite.',
      en: 'Narrative and visual claims need a comparison or an explicit source.',
    },
  },
  soul: {
    kind: 'canon',
    events: [],
    args: [],
    label: {
      fr: 'Le suivi des corps ne permet pas d’identifier la conscience qui les habite.',
      en: 'Body tracking cannot identify the occupying mind.',
    },
  },
  future: {
    kind: 'measurement',
    events: [],
    args: [],
    label: {
      fr: 'Aucune scène datée ne fixe cette issue de la traversée.',
      en: 'No dated scene fixes this outcome of the crossing.',
    },
  },
  range: {
    kind: 'measurement',
    events: [],
    args: [],
    label: {
      fr: 'Il manque une portée mesurée et une origine localisée au même instant.',
      en: 'A measured range and a simultaneous origin are missing.',
    },
  },
  message: {
    kind: 'measurement',
    events: [],
    args: [],
    label: {
      fr: 'Il manque un envoi et une réception horodatés. Un contact à distance reste possible.',
      en: 'No timed sender and recipient pair is recorded. Remote contact remains possible.',
    },
  },
  blind: {
    kind: 'measurement',
    events: [],
    args: [],
    label: {
      fr: 'Aucun relevé continu des témoins ne permet d’établir l’isolement.',
      en: 'Witness coverage is too sparse to establish isolation.',
    },
  },
  swap: {
    kind: 'measurement',
    events: [],
    args: [],
    label: {
      fr: 'Le lieu et l’heure de la substitution manquent pour contrôler les accès.',
      en: 'Checking access requires a place and time for the substitution.',
    },
  },
  crib: {
    kind: 'measurement',
    events: [],
    args: [],
    label: {
      fr: 'La position du bébé présenté à bord ne localise pas indépendamment Woble.',
      en: 'The infant seen aboard cannot independently locate Woble.',
    },
  },
  network: {
    kind: 'measurement',
    events: [],
    args: [],
    label: {
      fr: 'Le plan ne suit pas la propagation de cet objet ou produit entre ponts.',
      en: 'The map does not track the spread of this item or substance across tiers.',
    },
  },
  hull: {
    kind: 'measurement',
    events: [],
    args: [],
    label: {
      fr: 'La carte des passages ne simule ni flottabilité ni rupture de coque.',
      en: 'The passage map does not simulate buoyancy or hull failure.',
    },
  },
  casualty: {
    kind: 'measurement',
    events: [],
    args: [],
    label: {
      fr: 'Aucune victime identifiée avec heure de décès ne fixe le point de départ.',
      en: 'No identified victim with a time of death anchors the sequence.',
    },
  },
  search: {
    kind: 'measurement',
    events: [],
    args: [],
    label: {
      fr: 'Sans position indépendante des personnes cachées, la zone de recherche reste ouverte.',
      en: 'Without independent positions for the missing people, the search area remains open.',
    },
  },
  sync: {
    kind: 'measurement',
    events: [],
    args: [],
    label: {
      fr: 'Les deux actions ne disposent pas d’horloges assez précises pour tester la simultanéité.',
      en: 'The two actions lack clocks precise enough to establish simultaneity.',
    },
  },
  exits: {
    kind: 'measurement',
    events: [],
    args: [],
    label: {
      fr: 'Le plan ne décrit ni le périmètre du pouvoir ni toutes les sorties praticables.',
      en: 'The map lacks the ability perimeter and a complete set of usable exits.',
    },
  },
  retreat: {
    kind: 'measurement',
    events: [],
    args: [],
    label: {
      fr: 'Aucun itinéraire de repli daté à comparer au duel.',
      en: 'There is no timed retreat route to compare with the duel.',
    },
  },
  jail: {
    kind: 'measurement',
    events: [],
    args: [],
    label: {
      fr: 'La détention est localisable, mais la sortie et son itinéraire restent à dater.',
      en: 'Detention can be located but there is no timed escape route.',
    },
  },
  barrier: {
    kind: 'measurement',
    events: [],
    args: [],
    label: {
      fr: 'Le plan ne relie pas les limites de la barrière à une source localisée.',
      en: 'The map does not link the barrier boundary to a known source.',
    },
  },
  shedule: {
    kind: 'pair',
    events: ['ch-369-the-princes-send-their-guards-to-the-first-nen-class'],
    args: ['shedule', 'furykov'],
    label: {
      fr: 'Shedule et Furykov au premier cours. L’angle de vue reste inconnu.',
      en: 'Shedule and Furykov at the first class. Sight lines remain unknown.',
    },
  },
  first: {
    kind: 'before',
    events: [
      'ch-359-four-more-guards-are-found-exsanguinated',
      'ch-369-the-princes-send-their-guards-to-the-first-nen-class',
    ],
    args: [],
    label: {
      fr: 'Découverte des gardes avant l’arrivée des élèves.',
      en: 'Discovery of the guards before students arrive.',
    },
  },
  class: {
    kind: 'before',
    events: [
      'ch-369-the-princes-send-their-guards-to-the-first-nen-class',
      'ch-370-silent-majority-kills-barrigen',
    ],
    args: [],
    label: {
      fr: 'Arrivée des élèves avant les morsures de Barrigen.',
      en: 'Students arrive before Barrigen is bitten.',
    },
  },
  shimano: {
    kind: 'pair',
    events: ['ch-360-kurapika-interrogates-the-detail'],
    args: ['shimanu', 'kurapika'],
    label: {
      fr: 'Shimano auprès de Kurapika pendant l’interrogatoire initial.',
      en: 'Shimano with Kurapika during the initial questioning.',
    },
  },
  belerainte: {
    kind: 'both',
    events: [
      'ch-359-four-more-guards-are-found-exsanguinated',
      'ch-370-silent-majority-kills-barrigen',
    ],
    args: ['belerainte', '1014'],
    label: { fr: 'Belerainte en 1014 aux deux vagues.', en: 'Belerainte in 1014 at both waves.' },
  },
  slakka: {
    kind: 'pair',
    events: ['ch-371-kurapika-sorts-the-class-and-reads-the-beasts'],
    args: ['slakka', 'myuhan'],
    label: {
      fr: 'Slakka auprès de Myuhan lors du tri des élèves.',
      en: 'Slakka with Myuhan during the classroom assessment.',
    },
  },
  duazul: {
    kind: 'scan',
    events: [],
    args: ['slakka', 'duazul-hui-guo-rou'],
    label: {
      fr: 'Contact direct entre Slakka et Duazul.',
      en: 'Direct contact between Slakka and Duazul.',
    },
  },
  sakata: {
    kind: 'pair',
    events: ['ch-370-silent-majority-kills-barrigen'],
    args: ['sakata', 'barrigen'],
    label: {
      fr: 'Sakata auprès de Barrigen pendant les morsures. La trajectoire reste ouverte.',
      en: 'Sakata with Barrigen during the bites. The line of fire remains unresolved.',
    },
  },
  bites: {
    kind: 'measurement',
    events: [],
    args: [],
    label: {
      fr: 'Le tir et les morsures appartiennent à une séquence sans intervalles individuels mesurés.',
      en: 'Shot and bites lack separate measured intervals.',
    },
  },
  hashito: {
    kind: 'pair',
    events: ['ch-370-silent-majority-kills-barrigen'],
    args: ['hashito', 'barrigen'],
    label: {
      fr: 'Hashito dans la pièce au moment des morsures.',
      en: 'Hashito in the room at the bites.',
    },
  },
  prison: {
    kind: 'pair',
    events: ['ch-412-beyond-meets-judge-cleapatro'],
    args: ['cleapatro', 'beyond-netero'],
    label: {
      fr: 'Visite de Cleapatro dans la prison de Beyond.',
      en: 'Cleapatro at Beyond’s prison.',
    },
  },
  judge: {
    kind: 'scan',
    events: [],
    args: ['cleapatro', 'kaiser'],
    label: {
      fr: 'Contact direct de Cleapatro avec Kaiser.',
      en: 'Direct contact between Cleapatro and Kaiser.',
    },
  },
  pact: {
    kind: 'scan',
    events: [],
    args: ['kurapika', 'hisoka'],
    label: {
      fr: 'Entretien en personne entre Kurapika et Hisoka.',
      en: 'An in-person meeting of Kurapika and Hisoka.',
    },
  },
  quartet: {
    kind: 'scan',
    events: [],
    args: ['kurapika', 'hisoka', 'chrollo-lucilfer', 'prince-tserriednich'],
    label: { fr: 'Les quatre réunis dans un même lieu.', en: 'All four together in one place.' },
  },
  cinema: {
    kind: 'pair',
    events: ['scene:393.1'],
    args: ['chrollo-lucilfer', 'hinrigh-biganduffno'],
    label: {
      fr: 'Chrollo au cinéma avec Hinrigh lors de la rencontre attribuée à Hisoka.',
      en: 'Chrollo at the cinema with Hinrigh at the supposed Hisoka encounter.',
    },
  },
} satisfies Record<string, Rule>
