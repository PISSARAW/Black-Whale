import { perspectives } from './perspectives.server'
import type { Locale } from '$lib/i18n/config'
type Pair = [string, string]
type Notes = Record<string, Pair>

// Orders reported to the delegations before the first lesson (369.3).
const orders: Notes = {
  satobi: [
    'Satobi a prévenu le camp de Luzurus qu’un garde pouvait manipuler tout le groupe.',
    'Satobi warned Luzurus’s camp that a guard might be manipulating the entire group.',
  ],
  mushaho: [
    'Mushaho vient aussi observer les autres escortes et ouvrir des négociations.',
    'Mushaho also intends to study the other guards and open negotiations.',
  ],
  longhi: [
    'Longhi a deux semaines pour rallier Kurapika à Tubeppa.',
    'Longhi has two weeks to bring Kurapika over to Tubeppa’s side.',
  ],
  maor: [
    'Maor et Longhi privilégient les lettres, de peur que leurs messages codés soient interceptés.',
    'Maor and Longhi resort to letters in case their coded traffic is intercepted.',
  ],
  danjin: [
    'Danjin sait que sa vie dépend des progrès du groupe de Tserriednich.',
    'Danjin knows his life depends on the progress of Tserriednich’s team.',
  ],
  myuhan: [
    'Myuhan doit acquérir le Nen en deux semaines sous peine de mort.',
    'Myuhan has two weeks to learn Nen or face death.',
  ],
  furykov: [
    'Benjamin veut connaître les techniques de Kurapika, jusque dans ses tics.',
    'Benjamin wants a record of Kurapika’s techniques, down to his mannerisms.',
  ],
  tenftory: [
    'Tenftory surveille en priorité les hommes des princes 1, 4 et 5.',
    'Tenftory has orders to watch the men of princes 1, 4 and 5 especially.',
  ],
  belerainte: [
    'Belerainte doit rendre compte du cours en détail à Marayam.',
    'Belerainte must give Marayam a detailed account of the lesson.',
  ],
  barrigen: [
    'Barrigen partage avec Belerainte la mission de renseigner le camp de Marayam.',
    'Barrigen shares the duty of reporting back to Marayam with Belerainte.',
  ],
  yuri: [
    'Yuri remplace un garde de Kacho. Elle n’a pas reçu de formation au combat.',
    'Yuri is standing in for a guard of Kacho. She has no combat training.',
  ],
  loberry: [
    'Kacho a envoyé Loberry et Yuri à la place de ses gardes.',
    'Kacho sent Loberry and Yuri in place of her bodyguards.',
  ],
  ladiolus: [
    'Ladiolus représente Fugetsu aux côtés d’Illardia. Les gardes restent auprès de la princesse.',
    'Ladiolus represents Fugetsu alongside Illardia. The guards remain with the princess.',
  ],
  illardia: [
    'Illardia fait partie du personnel de Fugetsu. Elle assiste au cours à la place d’un garde.',
    'Illardia is on Fugetsu’s staff. She attends the lesson instead of a guard.',
  ],
  yuhirai: [
    'Yuhirai doit enquêter sur la marque dont Kurapika a parlé.',
    'Yuhirai has orders to investigate the mark Kurapika mentioned.',
  ],
  shedule: [
    'Shedule doit transmettre à Yuhirai chaque découverte sur la marque.',
    'Shedule must share every finding about the mark with Yuhirai.',
  ],
}

const witnesses: Record<string, Notes> = {
  'suite-1014.1': {
    woody: [
      'Woody est retrouvé seul. Le lieu de sa mort ne permet pas d’identifier l’assaillant.',
      'Woody is found alone. The room provides no way to identify his attacker.',
    ],
  },
  'suite-1014.2': {
    'queen-oito': [
      'Oito rentre du banquet avec Woble sous la protection de Kurapika.',
      'Oito is returning from the banquet with Woble under Kurapika’s protection.',
    ],
    'prince-woble': [
      'Quatre autres membres de la garde de Woble viennent de disparaître de son escorte.',
      'Woble’s escort has just lost four more guards.',
    ],
  },
  'nen-lessons.0': orders,
  'nen-lessons.3': {
    kurapika: [
      'Kurapika soupçonne Furykov d’être venu juger son enseignement.',
      'Kurapika suspects Furykov has come to assess his teaching.',
    ],
    furykov: [
      'Furykov peut désormais observer le cours ouvertement en utilisateur du Nen.',
      'Furykov can now observe the class openly as a Nen user.',
    ],
    belerainte: [
      'Belerainte se propose comme évaluateur devant les autres délégués.',
      'Belerainte volunteers to evaluate the lesson in front of the delegates.',
    ],
  },
  'silent-majority.1': {
    barrigen: [
      'Les gardes voient le cou de Barrigen. Aucun ne peut encore localiser l’assaillant.',
      'The guards can see Barrigen’s neck. None can locate the attacker.',
    ],
  },
  'silent-majority.2': {
    kurapika: [
      'Kurapika dispose de témoins de l’attaque, mais personne n’a vu l’utilisateur.',
      'Kurapika has witnesses to the attack, but nobody saw its user.',
    ],
  },
  'silent-majority.3': {
    loberry: [
      'Loberry ne peut plus montrer la poupée à Yuri.',
      'Loberry can no longer point out the doll to Yuri.',
    ],
    yuri: ['Yuri n’a vu que le geste de Loberry.', 'Yuri saw only Loberry’s gesture.'],
  },
  'silent-majority.4': {
    kurapika: [
      'Kurapika distingue les bêtes visibles de tous de celles que seuls les initiés perçoivent.',
      'Kurapika distinguishes beasts everyone can see from those visible only to Nen users.',
    ],
    furykov: [
      'Furykov doit à présent vérifier la circulation de l’aura des autres élèves.',
      'Furykov now has to check the other students’ aura flow.',
    ],
  },
  'silent-majority.5': {
    bill: [
      'Bill garde la chambre jusqu’à l’arrivée de Kurapika.',
      'Bill holds the bedroom door until Kurapika arrives.',
    ],
    kurapika: [
      'Kurapika remarque que les victimes ne maîtrisaient pas le Nen.',
      'Kurapika notices the victims had no command of Nen.',
    ],
  },
  'silent-majority.6': {
    kurapika: [
      'Kurapika craint que l’armée ne sépare Oito, Woble et leurs gardes.',
      'Kurapika fears the army will separate Oito, Woble and their guards.',
    ],
  },
  'silent-majority.7': {
    yuri: [
      'Yuri voit la graine germer entre ses propres mains.',
      'Yuri watches the seed sprout in her own hands.',
    ],
    bill: [
      'Bill fournit Erigeron. Kurapika se charge de prêter la capacité.',
      'Bill supplies Erigeron. Kurapika arranges the loan.',
    ],
    kurapika: [
      'Avec Stealth Dolphin, Kurapika ouvre les nœuds d’aura des élèves un par un.',
      'Kurapika uses Stealth Dolphin to open the students’ aura nodes one at a time.',
    ],
  },
  'camilla.0': {
    'prince-camilla': [
      'La capacité de Camilla exige qu’elle soit tuée pour s’activer.',
      'Camilla’s ability requires her to be killed before it activates.',
    ],
    musse: [
      'Musse a tiré sur Camilla. Il ignore encore le prix de ce geste.',
      'Musse fired at Camilla. He has yet to learn the cost.',
    ],
  },
  'camilla.2': {
    'prince-benjamin': [
      'Furykov intervient dans le salon de Benjamin avant que Camilla puisse poursuivre son attaque.',
      'Furykov intervenes in Benjamin’s lounge before Camilla can continue her attack.',
    ],
  },
  'luini.0': {
    'nobunaga-hazama': [
      'Nobunaga s’attend à retrouver les gardes avec les armes de la Brigade.',
      'Nobunaga expected to find the guards with the Troupe’s weapons.',
    ],
    'phinks-magcub': [
      'Phinks arrive pour récupérer les armes passées en contrebande.',
      'Phinks came for the smuggled weapons.',
    ],
    'feitan-portor': [
      'Feitan se trouve encore au poste quand le groupe remarque l’absence des gardes.',
      'Feitan is at the post when the group notices the guards are missing.',
    ],
  },
  'luini.2': {
    luini: [
      'Luini choisit une ouverture au-dessus de la Brigade pour se montrer.',
      'Luini chooses an opening above the Troupe to reveal himself.',
    ],
  },
  'melody.1': {
    keeney: [
      'Keeney reste à la porte de lancement. Il ne voit pas la suite dans la capsule.',
      'Keeney stays by the launch door. He cannot see what follows inside the pod.',
    ],
    'prince-fugetsu': [
      'Fugetsu peut ouvrir le passage depuis la capsule. Elle y entre la première.',
      'Fugetsu can open the passage inside the pod. She goes through first.',
    ],
  },
  'melody.3': {
    'prince-fugetsu': [
      'Fugetsu reconnaît le visage de sa sœur. Elle n’a pas vu ce qui s’est passé dans la capsule.',
      'Fugetsu recognises her sister’s face. She did not see what happened inside the pod.',
    ],
  },
  'theta.1': {
    theta: [
      'Pour Theta, le prince est déjà à terre lorsque la flûte retentit.',
      'As far as Theta can see, the prince is already down when the flute sounds.',
    ],
    'prince-tserriednich': [
      'Le prince garde les yeux fermés pendant l’exercice de Zetsu.',
      'The prince keeps his eyes closed during the Zetsu exercise.',
    ],
  },
  'theta.2': {
    salkov: [
      'Salkov retrouve le prince indemne. Il n’a pas assisté au tir de Theta.',
      'Salkov finds the prince unharmed. He did not witness Theta firing.',
    ],
  },
  'room-3101.0': {
    tassi: [
      'Depuis la 3101, Tassi ne peut pas voir où débouche la porte.',
      'From room 3101, Tassi cannot see where the door leads.',
    ],
  },
  'room-3101.1': {
    bille: [
      'Bille se trouve du côté du repaire lorsque Tassi franchit le seuil.',
      'Bille is on the hideout side when Tassi crosses the threshold.',
    ],
  },
  'room-3101.2': {
    terebellum: [
      'Terebellum intervient après le passage de Tassi dans le piège.',
      'Terebellum steps in after Tassi passes through the trap.',
    ],
  },
  'heil-ly.1': {
    'hinrigh-biganduffno': [
      'En avalant l’émetteur, Hinrigh devient lui-même le repère à suivre.',
      'By swallowing the transmitter, Hinrigh becomes the tracking beacon.',
    ],
  },
  'heil-ly.3': {
    'nobunaga-hazama': [
      'Nobunaga peut vérifier la disparition des traces, sans en voir la cause.',
      'Nobunaga can verify the cuts have vanished, but cannot see what caused it.',
    ],
  },
  'longhi.0': {
    longhi: [
      'Longhi parle pour Tubeppa. Elle doit obtenir l’accord de Kurapika.',
      'Longhi speaks for Tubeppa. She needs Kurapika’s agreement.',
    ],
    kurapika: [
      'Kurapika doit évaluer ce que cette alliance changerait pour Woble.',
      'Kurapika has to weigh what the alliance would mean for Woble.',
    ],
  },
  'hisoka.1': {
    'bonolenov-ndongo': [
      'Bonolenov reconnaît celui dont il a emprunté le visage.',
      'Bonolenov recognises the man whose face he borrowed.',
    ],
    hisoka: [
      'Bonolenov a repéré Hisoka. Rien ici ne confirme que l’inverse soit vrai.',
      'Bonolenov has spotted Hisoka. There is no confirmation here that Hisoka has seen him.',
    ],
  },
  'morena.0': {
    'morena-prudo': [
      'Morena soupçonne une marque sur la carte. C’est encore son hypothèse.',
      'Morena suspects a mark on the card. This is still her hypothesis.',
    ],
  },
  'morena.1': {
    borksen: [
      'Pour Borksen, la possibilité de quitter la partie a disparu.',
      'For Borksen, walking away is no longer an option.',
    ],
  },
  'casino.1': {
    'prince-tserriednich': [
      'Le prince entrevoit sa propre mort. Il peut encore changer ses gestes.',
      'The prince foresees his own death. He can still change his movements.',
    ],
  },
}
export function observations(key: string, locale: Locale) {
  return Object.fromEntries(
    Object.entries({ ...perspectives[key], ...witnesses[key] }).map(([id, pair]) => [
      id,
      pair[locale === 'fr' ? 0 : 1],
    ]),
  )
}
