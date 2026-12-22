import type { Rule } from './model'

export const voyageCases = {
  illumi: {
    kind: 'leg',
    events: [
      'ch-377-the-phantom-troupe-divides-the-search-for-hisoka',
      'ch-380-a-cutaway-of-the-ship-places-everyone-at-ten-in-the-morning',
    ],
    args: ['illumi'],
    label: {
      fr: 'Illumi du réfectoire au pont d’observation. Les aiguilles ne sont pas suivies.',
      en: 'Illumi from dining hall to observation deck. Needles are untracked.',
    },
  },
  host: {
    kind: 'pair',
    events: ['ch-404-halkenburg-takes-balsamilco-s-body'],
    args: ['prince-halkenburg', 'balsamilco-might'],
    label: {
      fr: 'Halkenburg et Balsamico au ministère lors du transfert présumé.',
      en: 'Halkenburg and Balsamilco at the ministry during the proposed transfer.',
    },
  },
  flight: {
    kind: 'measurement',
    events: [],
    args: [],
    label: {
      fr: 'Les départs des âmes et l’impact ne sont pas chronométrés séparément.',
      en: 'Soul departures and impact have no separate timestamps.',
    },
  },
  alone: {
    kind: 'measurement',
    events: [],
    args: [],
    label: {
      fr: 'Les positions en 1009 ne constituent pas un registre exhaustif des sorties.',
      en: 'Positions in 1009 do not provide a complete exit log.',
    },
  },
  wang: {
    kind: 'scan',
    events: ['scene:400.2'],
    args: ['keni-wang', 'prince-fugetsu'],
    label: { fr: 'Wang et Fugetsu avant les symptômes.', en: 'Wang and Fugetsu before symptoms.' },
  },
  trigger: {
    kind: 'measurement',
    events: [],
    args: [],
    label: {
      fr: 'Le passage en 1007 ne date ni la pose ni le déclenchement du piège.',
      en: 'The visit to 1007 dates neither placement nor activation of the trap.',
    },
  },
  trap: {
    kind: 'before',
    events: ['phase:402.0-0', 'scene:400.2'],
    args: [],
    label: {
      fr: 'La visite documentée en 1007 a-t-elle précédé les symptômes ? Un passage antérieur reste possible.',
      en: 'Did the recorded visit to 1007 precede symptoms? An earlier visit remains possible.',
    },
  },
  yushohi: {
    kind: 'at',
    events: ['ch-381-predator-devours-sale-sale-s-guardian-spirit-beast'],
    args: ['yushohi', '1011'],
    label: {
      fr: 'Yushohi en 1011 avant la crise. La présence de Fugetsu à cet instant reste à établir.',
      en: 'Yushohi in 1011 before the crisis. Fugetsu’s presence then remains open.',
    },
  },
  sale: {
    kind: 'pair',
    events: ['ch-382-sale-sale-is-assassinated'],
    args: ['yushohi', 'prince-salesale'],
    label: {
      fr: 'Accès de Yushohi à Sale-Sale pour le cas de comparaison.',
      en: 'Yushohi’s access to Sale-Sale in the comparison case.',
    },
  },
  meshush: {
    kind: 'before',
    events: ['ch-389-camilla-s-have-nots-compare-their-curse-assignments', 'scene:400.2'],
    args: [],
    label: {
      fr: 'Réunion des servantes de Camilla avant le déclin constaté.',
      en: 'Camilla’s attendants meet before the observed decline.',
    },
  },
  theta: {
    kind: 'pair',
    events: ['ch-385-theta-shoots-tserriednich-during-zetsu'],
    args: ['theta', 'prince-tserriednich'],
    label: {
      fr: 'Theta et le prince ensemble au test du tir.',
      en: 'Theta and the prince together during the shooting test.',
    },
  },
  burial: {
    kind: 'pair',
    events: ['ch-371-momoze-is-laid-out-in-the-princes-burial-chamber'],
    args: ['nasubi-hui-guo-rou', 'prince-momoze'],
    label: {
      fr: 'Nasubi et le corps de Momoze dans la chambre funéraire.',
      en: 'Nasubi and Momoze’s body in the burial chamber.',
    },
  },
  cat: {
    kind: 'scan',
    events: [],
    args: ['chrollo-lucilfer', 'prince-camilla'],
    label: { fr: 'Accès direct de Chrollo à Camilla.', en: 'Direct access to Camilla by Chrollo.' },
  },
  hunt: {
    kind: 'scan',
    events: [],
    args: ['illumi', 'hisoka'],
    label: {
      fr: 'Rencontre physique d’Illumi et Hisoka à bord.',
      en: 'Physical encounter between Illumi and Hisoka aboard.',
    },
  },
  casino: {
    kind: 'pair',
    events: ['ch-420-tserriednich-encounters-hisoka-in-the-vip-casino'],
    args: ['prince-tserriednich', 'hisoka'],
    label: {
      fr: 'Hisoka et Tserriednich au casino. La distance entre eux reste inconnue.',
      en: 'Hisoka and Tserriednich at the casino. Their distance remains unknown.',
    },
  },
  dogman: {
    kind: 'scan',
    events: [],
    args: ['dogman', 'chrollo-lucilfer'],
    label: {
      fr: 'Interception directe de Chrollo par Dogman.',
      en: 'Direct interception of Chrollo by Dogman.',
    },
  },
  morena: {
    kind: 'scan',
    events: [],
    args: ['chrollo-lucilfer', 'morena-prudo'],
    label: { fr: 'Rencontre de Chrollo et Morena.', en: 'Meeting of Chrollo and Morena.' },
  },
  kiss: {
    kind: 'pair',
    events: ['scene:409.0'],
    args: ['borksen', 'morena-prudo'],
    label: {
      fr: 'Borksen et Morena dans la même cache pendant la partie.',
      en: 'Borksen and Morena in one hideout during the game.',
    },
  },
  cards: {
    kind: 'pair',
    events: ['ch-410-borksen-accepts-morena-s-offer'],
    args: ['borksen', 'morena-prudo'],
    label: {
      fr: 'Borksen et Morena au dénouement de la partie.',
      en: 'Borksen and Morena at the end of the game.',
    },
  },
  makaha: {
    kind: 'measurement',
    events: [],
    args: [],
    label: {
      fr: 'Makaha ne dispose pas de trajectoire indépendante à comparer à Longhi.',
      en: 'Makaha has no independent track to compare with Longhi.',
    },
  },
  twins: {
    kind: 'pair',
    events: ['ch-383-kacho-and-fugetsu-attempt-to-escape'],
    args: ['prince-kacho', 'prince-fugetsu'],
    label: {
      fr: 'Les deux sœurs aux canots pendant la fuite. Le contact précis reste inconnu.',
      en: 'Both sisters at the lifeboats during the escape. Touch remains unverified.',
    },
  },
  return: {
    kind: 'nen',
    events: ['ch-383-without-you-rejoins-fugetsu-aboard-the-black-whale'],
    args: ['prince-fugetsu', 'TRAVERSED', 'day8-magical-worm-return'],
    label: {
      fr: 'Retour de Fugetsu par le tunnel. La cause de la manifestation reste ouverte.',
      en: 'Fugetsu’s return through the tunnel. The cause of the manifestation remains open.',
    },
  },
  infection: {
    kind: 'before',
    events: [
      'ch-404-halkenburg-takes-balsamilco-s-body',
      'ch-413-benjamin-discovers-the-body-swap-and-his-infection',
    ],
    args: [],
    label: {
      fr: 'Transfert au ministère avant la découverte de l’infection par Benjamin.',
      en: 'Transfer at the ministry before Benjamin learns of infection.',
    },
  },
  shot: {
    kind: 'pair',
    events: ['ch-416-benjamin-breaches-room-1004-and-shoots-tserriednich'],
    args: ['prince-tserriednich', 'prince-benjamin'],
    label: {
      fr: 'Benjamin et Tserriednich en 1004 lors du tir.',
      en: 'Benjamin and Tserriednich in 1004 during the shot.',
    },
  },
  ten: {
    kind: 'duration',
    events: [
      'ch-416-benjamin-breaches-room-1004-and-shoots-tserriednich',
      'ch-417-benjamin-stages-tserriednich-s-execution-and-detains-his-guards',
    ],
    args: [],
    label: {
      fr: 'Plus de dix secondes entre le tir et la mise en scène observée.',
      en: 'Over ten seconds between the shot and the staged execution.',
    },
  },
  zhang: {
    kind: 'pair',
    events: ['scene:404.0'],
    args: ['kurapika', 'prince-zhanglei'],
    label: {
      fr: 'Kurapika et Zhang Lei en audience directe.',
      en: 'Kurapika and Zhang Lei in a direct audience.',
    },
  },
  tubeppa: {
    kind: 'pair',
    events: ['ch-417-benjamin-infects-tubeppa-and-tyson-with-tsk-17'],
    args: ['prince-benjamin', 'prince-tubeppa'],
    label: {
      fr: 'Benjamin et Tubeppa réunis après l’intervention.',
      en: 'Benjamin and Tubeppa together after the intervention.',
    },
  },
  marayam: {
    kind: 'both',
    events: [
      'ch-375-marayam-s-room-is-isolated',
      'ch-415-marayam-s-camp-remains-inside-room-1013-s-nen-space',
    ],
    args: ['prince-marayam', '1013'],
    label: {
      fr: 'Marayam en 1013 aux deux relevés, sans supposer un séjour continu.',
      en: 'Marayam in 1013 at both observations, without assuming continuous presence.',
    },
  },
  isolation: {
    kind: 'nen',
    events: ['ch-375-marayam-s-room-is-isolated'],
    args: ['prince-marayam', 'ACTIVATED'],
    label: {
      fr: 'Activation de l’isolement de la chambre. Aucune traversée n’en découle.',
      en: 'Activation of room isolation. This does not imply crossing.',
    },
  },
  borkTrap: {
    kind: 'scan',
    events: [],
    args: ['borksen', 'prince-luzurus'],
    label: {
      fr: 'Exposition directe de Borksen auprès de Luzurus.',
      en: 'Direct exposure of Borksen to Luzurus.',
    },
  },
  melody: {
    kind: 'scan',
    events: [],
    args: ['borksen', 'melody'],
    label: { fr: 'Rencontre de Borksen et Melody.', en: 'Borksen and Melody together.' },
  },
  musse: {
    kind: 'pair',
    events: ['phase:373.0-0'],
    args: ['musse', 'prince-camilla'],
    label: {
      fr: 'Musse à portée de contact dans la chambre de Camilla.',
      en: 'Musse in Camilla’s room.',
    },
  },
  servants: {
    kind: 'both',
    events: [
      'ch-360-kurapika-interrogates-the-detail',
      'ch-411-kurapika-opens-the-second-nen-class',
    ],
    args: ['shimanu', '1014'],
    label: {
      fr: 'Shimano en 1014 lors de l’enquête puis du second cours. La relève reste à dater.',
      en: 'Shimano in 1014 during the inquiry and second class. Handover timing is unknown.',
    },
  },
  duel: {
    kind: 'scan',
    events: [],
    args: ['chrollo-lucilfer', 'hisoka'],
    label: {
      fr: 'Rencontre physique de Chrollo et Hisoka à bord.',
      en: 'Physical encounter between Chrollo and Hisoka aboard.',
    },
  },
  leorio: {
    kind: 'scan',
    events: [],
    args: ['kurapika', 'leorio-paradinight'],
    label: {
      fr: 'Échange en personne entre Leorio et Kurapika.',
      en: 'An in-person exchange between Leorio and Kurapika.',
    },
  },
} satisfies Record<string, Rule>
