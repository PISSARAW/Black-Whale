import type { Evidence } from '../plausibility'

export type Reading = Pick<Evidence, 'eventId' | 'reason'> & {
  effect: 'support' | 'objection' | 'context'
  abilities?: string[]
  events?: string[]
  // A condition can be revealed later than the ability itself.
  since?: number
}

export const readings: (Reading & { id: string })[] = [
  {
    id: 'bw-008',
    eventId: 'ch-370-silent-majority-kills-barrigen',
    effect: 'objection',
    reason: {
      fr: 'Les quatre serpents vident Barrigen de son sang en onze secondes. Le gain de temps supposé d’un tir de Sakata serait minime.',
      en: 'Four snakes drain Barrigen in eleven seconds. A shot by Sakata would save very little time.',
    },
    abilities: ['silent-majority'],
    since: 386,
  },
  {
    id: 'bw-010',
    eventId: 'ch-401-longhi-offers-kurapika-a-binding-alliance',
    effect: 'support',
    reason: {
      fr: 'Longhi relie les enfants maudits de Beyond à la recherche d’un héritier royal. Ce réseau lui donnerait un moyen de peser sur la succession. Son objectif politique reste incertain.',
      en: 'Longhi links Beyond’s cursed children to the search for a royal heir. This network could let him influence the succession. His political goal remains uncertain.',
    },
    abilities: ['beyond-sacrificial-curse'],
  },
  {
    id: 'bw-011',
    eventId: 'ch-412-beyond-meets-judge-cleapatro',
    effect: 'support',
    reason: {
      fr: 'Même détenu, Beyond a déposé plus de mille plaintes et reçoit le juge Cleapatro. Il garde donc un accès aux institutions. La date de ses instructions reste inconnue.',
      en: 'Even in custody, Beyond has filed over a thousand lawsuits and receives Judge Cleapatro. He retains institutional access. When he issued any instructions remains unknown.',
    },
  },
  {
    id: 'bw-016',
    eventId: 'ch-415-kurapika-and-oito-prepare-a-message-for-the-mainland',
    effect: 'objection',
    reason: {
      fr: 'Kurapika compte sur ses amis à terre pour protéger Woble et prépare avec Oito une lettre à sa sœur. Ces démarches orientent la recherche loin du berceau d’Unma, sans identifier le bébé.',
      en: 'Kurapika turns to friends on land to protect Woble and prepares a letter with Oito to her sister. These steps point away from Unma’s cradle but leave the baby unidentified.',
    },
    events: ['ch-414-kurapika-seeks-his-friends-help-to-protect-woble'],
  },
  {
    id: 'bw-017',
    eventId: 'ch-411-kurapika-opens-the-second-nen-class',
    effect: 'objection',
    reason: {
      fr: 'Kurapika dit que Woble est inéligible. Si on la retire du décompte, ajouter Oito aux autres princes ne suffit plus à expliquer quatorze cercueils et un survivant.',
      en: 'Kurapika says Woble is ineligible. Excluding her leaves the remaining princes plus Oito short of fourteen coffins and one survivor.',
    },
    events: ['ch-371-momoze-is-laid-out-in-the-princes-burial-chamber'],
  },
  {
    id: 'bw-023',
    eventId: 'ch-368-emperor-time-runs-out-on-kurapika',
    effect: 'objection',
    reason: {
      fr: 'Près de trois heures d’Emperor Time coûtent environ 450 jours de vie à Kurapika et il s’effondre. Cette perte réduit concrètement ses chances de survie sans fixer la date de sa mort.',
      en: 'Nearly three hours of Emperor Time cost Kurapika about 450 days of life and he collapses. This loss threatens his survival without setting a date for his death.',
    },
    abilities: ['emperor-time'],
  },
  {
    id: 'bw-026',
    eventId: 'ch-380-a-cutaway-of-the-ship-places-everyone-at-ten-in-the-morning',
    effect: 'support',
    reason: {
      fr: 'Illumi et Kalluto partagent un poste d’observation au troisième étage. Ils pourraient y coordonner l’écoute par le papier et le contrôle par les aiguilles. La couverture des cinq étages reste à établir.',
      en: 'Illumi and Kalluto share an observation post on Tier 3. They could coordinate paper surveillance and needle control there. Coverage of all five tiers remains unverified.',
    },
    abilities: ['surveillance-paper-dolls', 'illumi-needle-people'],
  },
  {
    id: 'bw-028',
    eventId: 'ch-410-borksen-accepts-morena-s-offer',
    effect: 'context',
    reason: {
      fr: 'Borksen reste au niveau zéro. Le niveau 20 ouvre la voie à une capacité personnelle dont l’effet reste inconnu.',
      en: 'Borksen remains at level zero. Level 20 unlocks a personal ability whose effect is still unknown.',
    },
    abilities: ['contagion'],
  },
  {
    id: 'bw-029',
    eventId: 'ch-410-borksen-accepts-morena-s-offer',
    effect: 'objection',
    reason: {
      fr: 'Borksen doit encore remplir une condition après son accord. Le niveau 100 permet de fonder une communauté, mais le seul modèle connu limite chaque groupe à 22 recrues.',
      en: 'Borksen still faces a condition after accepting. Level 100 allows a new community, but the only known model caps each group at 22 recruits.',
    },
    abilities: ['contagion'],
  },
  {
    id: 'bw-032',
    eventId: 'ch-404-halkenburg-takes-balsamilco-s-body',
    effect: 'objection',
    reason: {
      fr: 'Le tirage au sort inclut déjà Halkenburg parmi les porteurs marqués. Son transfert dans Balsamilco peut donc s’expliquer même si ses partisans sont restés éligibles.',
      en: 'The random draw already includes Halkenburg among the marked bearers. His transfer into Balsamilco is possible even if his followers remained eligible.',
    },
    abilities: ['grimmel-the-dissonance'],
  },
  {
    id: 'bw-034',
    eventId: 'ch-401-longhi-offers-kurapika-a-binding-alliance',
    effect: 'support',
    reason: {
      fr: 'La mort d’un enfant maudit peut déclencher la malédiction de Beyond. Ce mécanisme offre une piste sans intrusion au moment du déclenchement. La portée et la cible restent inconnues.',
      en: 'A cursed child’s death can trigger Beyond’s curse. This could explain activation without an intruder at that moment. Range and target remain unknown.',
    },
    abilities: ['beyond-sacrificial-curse'],
  },
  {
    id: 'bw-038',
    eventId: 'ch-374-fugetsu-s-magical-worm-opens',
    effect: 'objection',
    reason: {
      fr: 'Le trajet par Magical Worm épuise déjà Fugetsu. La fatigue seule distingue mal un lieu maudit du coût normal du trajet. Les autres symptômes restent à expliquer.',
      en: 'Magical Worm travel itself exhausts Fugetsu. Fatigue alone poorly distinguishes a cursed destination from the usual cost of travel. Other symptoms still need explaining.',
    },
    abilities: ['magical-worm'],
    since: 402,
  },
  {
    id: 'bw-040',
    eventId: 'ch-385-theta-shoots-tserriednich-during-zetsu',
    effect: 'context',
    reason: {
      fr: 'La bête menace de transformer le menteur au troisième mensonge. La nature de cette transformation reste inconnue.',
      en: 'The beast threatens to transform the liar after a third lie. The nature of that transformation remains unknown.',
    },
    abilities: ['tserriednich-guardian-lie-marks'],
    since: 391,
  },
  {
    id: 'bw-041',
    eventId: 'ch-385-theta-shoots-tserriednich-during-zetsu',
    effect: 'support',
    reason: {
      fr: 'Après la tentative de Theta, la bête l’avertit du sort réservé au prochain mensonge. Theta est déjà exposée à la sanction, à condition de mentir encore.',
      en: 'After Theta’s attempt, the beast warns her about the next lie. Theta is already at risk of the penalty if she lies again.',
    },
    abilities: ['tserriednich-guardian-lie-marks'],
    since: 391,
  },
  {
    id: 'bw-045',
    eventId: 'ch-371-momoze-is-laid-out-in-the-princes-burial-chamber',
    effect: 'support',
    reason: {
      fr: 'La dépouille de Momoze occupe une des quatorze places prévues. Ce dispositif donne un rôle plausible à chaque corps, même si aucun emplacement vide n’a encore fait échouer le rite.',
      en: 'Momoze’s body occupies one of fourteen dedicated places. The layout suggests each body may matter, although no missing body has yet caused the rite to fail.',
    },
  },
  {
    id: 'bw-047',
    eventId: 'ch-373-camilla-resurrects-after-musse-kills-her',
    effect: 'objection',
    reason: {
      fr: 'Le chat tue Musse pour ranimer Camilla. Si Chrollo provoquait lui-même la riposte pour la voir, il risquerait de mourir avant de pouvoir interroger Camilla et lui faire toucher le livre dans l’heure.',
      en: 'The cat kills Musse to revive Camilla. If Chrollo triggered it himself to see it in action, he could die before questioning Camilla and getting her to touch the book within the hour.',
    },
    abilities: ['cats-name', 'skill-hunter'],
    since: 387,
  },
  {
    id: 'bw-050',
    eventId: 'ch-420-hisoka-kills-the-patrols-while-tserriednich-escapes-the-predicted-death',
    effect: 'objection',
    reason: {
      fr: 'Le prince teste son pouvoir sur Hisoka, qui attaque aussitôt sa silhouette prédite. Cette hostilité fragilise la piste d’une coopération antérieure sans exclure un échange ponctuel.',
      en: 'The prince tests his power on Hisoka, who attacks his predicted body. This hostility weighs against prior cooperation without ruling out a one-time exchange.',
    },
    events: ['ch-420-tserriednich-encounters-hisoka-in-the-vip-casino'],
  },
  {
    id: 'bw-051',
    eventId: 'ch-406-chrollo-searches-the-funeral-procession',
    effect: 'support',
    reason: {
      fr: 'Dogman doit repérer un Spécialiste dans le cortège où Chrollo cherche sa cible. Leurs missions les placent au même endroit et rendent une rencontre possible. La cause du retard reste inconnue.',
      en: 'Dogman is tasked with spotting a Specialist in the procession where Chrollo seeks his target. Their assignments create an opportunity to meet. The cause of the delay remains unknown.',
    },
    events: ['ch-405-dogman-abducts-borksen'],
  },
  {
    id: 'bw-062',
    eventId: 'ch-417-onior-s-private-bridge-explains-zhang-lei-s-escape',
    effect: 'objection',
    reason: {
      fr: 'Benjamin lance la loi martiale alors que Zhang Lei a déjà gagné le deuxième étage par un passage privé. Cette fuite fragilise l’idée d’un repérage complet avant l’opération.',
      en: 'Benjamin declares martial law after Zhang Lei has already reached Tier 2 through a private passage. This escape challenges the idea that every prince was located before the operation.',
    },
    events: ['ch-413-benjamin-proclaims-martial-law'],
  },
  {
    id: 'bw-064',
    eventId: 'ch-415-kurapika-and-oito-prepare-a-message-for-the-mainland',
    effect: 'support',
    reason: {
      fr: 'Au projet de confier Woble à des amis sur le continent s’ajoute la lettre à la sœur d’Oito. Ces démarches renforcent la piste du continent sans établir où se trouvait Woble à l’embarquement.',
      en: 'The letter to Oito’s sister follows the plan to enlist friends on the mainland to protect Woble. These steps support a mainland lead while leaving Woble’s whereabouts at boarding unknown.',
    },
    events: ['ch-414-kurapika-seeks-his-friends-help-to-protect-woble'],
  },
  {
    id: 'bw-066',
    eventId: 'ch-417-benjamin-infects-tubeppa-and-tyson-with-tsk-17',
    effect: 'support',
    reason: {
      fr: 'Tubeppa est elle-même exposée au TSK-17. Avec un partenaire, sa bête peut synthétiser des médicaments. Cette capacité lui donne une piste de traitement dont l’efficacité reste à vérifier.',
      en: 'Tubeppa is herself exposed to TSK-17. With a partner, her beast can synthesize drugs. This gives her a potential treatment route whose effectiveness remains untested.',
    },
    abilities: ['tubeppa-guardian-synthesis'],
  },
  {
    id: 'bw-073',
    eventId: 'ch-373-camilla-resurrects-after-musse-kills-her',
    effect: 'support',
    reason: {
      fr: 'Le chat puise dans la force vitale de Musse pour ressusciter Camilla. Ce précédent donne du poids à la nécessité d’un tueur vivant, sans tester le cas d’un tueur déjà mort.',
      en: 'The cat draws on Musse’s life force to resurrect Camilla. This supports a need for a living killer, though an already dead killer remains untested.',
    },
    abilities: ['cats-name'],
    since: 387,
  },
  {
    id: 'bw-079',
    eventId: 'ch-420-hisoka-kills-the-patrols-while-tserriednich-escapes-the-predicted-death',
    effect: 'support',
    reason: {
      fr: 'Le prince échappe au coup en changeant de position. La gomme adhésive dissimulée sur plusieurs issues pourrait limiter ces déplacements, sans garantir que toutes les sorties soient couvertes.',
      en: 'The prince dodges the attack by moving. Gum concealed across several exits could restrict those movements without guaranteeing complete coverage.',
    },
    abilities: ['bungee-gum'],
    events: ['ch-418-tserriednich-tests-the-limits-of-parallel-future'],
  },
  {
    id: 'bw-084',
    eventId: 'ch-420-tserriednich-descends-the-emergency-stair-and-reaches-the-exterior-deck',
    effect: 'support',
    reason: {
      fr: 'Après avoir déjoué l’attaque de Hisoka, le prince atteint le pont extérieur. Il franchit la première étape du scénario. Le sort du rituel et sa mort éventuelle restent ouverts.',
      en: 'After evading Hisoka’s attack, the prince reaches the exterior deck. This supports the first step of the scenario. The fate of the ritual and his eventual death remain open.',
    },
    events: ['ch-420-hisoka-kills-the-patrols-while-tserriednich-escapes-the-predicted-death'],
  },
]
