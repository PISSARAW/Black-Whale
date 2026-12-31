import { archiveScenes } from './archiveScenes'
import type { Evidence } from '@black-whale/archive/theories/plausibility'
import { videoScenes } from './videoScenes'
import { readings, type Reading } from './readings'

export type Citation = Pick<Evidence, 'eventId' | 'effect' | 'reason'> &
  Pick<Reading, 'abilities' | 'events' | 'since'>
const citations = new Map<string, Citation[]>()

// A shared scene may frame several rival interpretations. Context never adds points.
function cite(ids: string[], citation: Citation) {
  for (const id of ids) {
    const key = id + '/1/claim'
    citations.set(key, [...(citations.get(key) ?? []), citation])
  }
}

cite(['bw-001', 'bw-002', 'bw-005', 'bw-006', 'bw-007', 'bw-009', 'bw-077', 'bw-078'], {
  eventId: 'ch-369-silent-majority-possesses-loberry',
  effect: 'context',
  reason: {
    fr: 'La poupée apparaît auprès de Loberry. Son hôte et son utilisateur peuvent être différents.',
    en: 'The doll appears beside Loberry. Its host and operator may differ.',
  },
})
cite(['bw-003'], {
  eventId: 'ch-376-the-class-turns-on-kurapika-and-calls-for-the-army',
  effect: 'support',
  reason: {
    fr: 'Après les décès, des élèves demandent l’armée et le cours risque de s’arrêter. Cela rend le mobile plausible.',
    en: 'Students demand the army and the class nearly ends, consistent with disruption.',
  },
})
cite(['bw-004', 'bw-076'], {
  eventId: 'ch-360-kurapika-interrogates-the-detail',
  effect: 'context',
  reason: {
    fr: 'L’interrogatoire permet de comparer les réponses du personnel sans identifier le propriétaire du pouvoir.',
    en: 'The interrogation provides testimony but does not identify the operator.',
  },
})
cite(['bw-008'], {
  eventId: 'ch-370-silent-majority-kills-barrigen',
  effect: 'context',
  reason: {
    fr: 'La mort de Barrigen fixe la chronologie de l’attaque. Elle ne suffit pas à désigner Sakata.',
    en: 'Barrigen’s death anchors the attack but cannot identify Sakata by itself.',
  },
})
cite(
  [
    'bw-010',
    'bw-011',
    'bw-012',
    'bw-013',
    'bw-014',
    'bw-056',
    'bw-057',
    'bw-058',
    'bw-129',
    'bw-134',
  ],
  {
    eventId: 'ch-401-longhi-offers-kurapika-a-binding-alliance',
    effect: 'context',
    reason: {
      fr: 'Longhi expose ses soupçons sur Beyond. Son témoignage ne prouve aucune filiation précise.',
      en: 'Longhi outlines her suspicions about Beyond without proving a specific lineage.',
    },
  },
)
cite(['bw-013'], {
  eventId: 'ch-412-beyond-meets-judge-cleapatro',
  effect: 'context',
  reason: {
    fr: 'La rencontre entre Cleapatro et Beyond établit un contact compatible avec une coordination. Leur parenté reste à établir.',
    en: 'Cleapatro meets Beyond, making coordination possible. Kinship remains unproven.',
  },
})
cite(['bw-015', 'bw-016', 'bw-017', 'bw-064', 'bw-065'], {
  eventId: 'ch-412-oito-reveals-that-the-baby-is-not-woble',
  effect: 'context',
  reason: {
    fr: 'Oito distingue le bébé de la chambre 1014 de Woble. Elle ne localise pas la véritable princesse.',
    en: 'Oito distinguishes the child in room 1014 from Woble without locating the real princess.',
  },
})
cite(['bw-014'], {
  eventId: 'ch-412-oito-reveals-that-the-baby-is-not-woble',
  effect: 'context',
  reason: {
    fr: 'Oito présente l’enfant comme son neveu. Le lien proposé avec Benjamin reste à vérifier.',
    en: 'Oito calls the baby her nephew, leaving the proposed link to Benjamin unresolved.',
  },
})
cite(['bw-020', 'bw-055'], {
  eventId: 'ch-408-morena-reveals-her-goal-and-origins',
  effect: 'context',
  reason: {
    fr: 'Morena raconte ses origines. Il reste à établir les liens précis avec le réseau précédent.',
    en: 'Morena recounts her origins. Specific links to the previous network remain unresolved.',
  },
})
cite(['bw-022', 'bw-027', 'bw-048', 'bw-080'], {
  eventId: 'ch-366-chrollo-orders-the-hunt-for-hisoka',
  effect: 'context',
  reason: {
    fr: 'La traque de Hisoka est engagée. Les alliances et l’ordre des futurs combats restent inconnus.',
    en: 'The hunt is underway. Future alliances and the order of fights remain unknown.',
  },
})
cite(['bw-023', 'bw-083', 'bw-137'], {
  eventId: 'ch-369-the-limits-of-emperor-time-are-spelled-out',
  effect: 'context',
  reason: {
    fr: 'Le coût d’Emperor Time établit un risque vital. La durée de vie restante demeure inconnue.',
    en: 'Emperor Time carries a real cost, but the remaining lifespan is unknown.',
  },
})
cite(['bw-024'], {
  eventId: 'ch-392-lynch-exposes-the-false-hisoka',
  effect: 'refute',
  reason: {
    fr: 'La révélation du chapitre 405 identifie Bonolenov sous les traits de Hisoka dans cette scène du chapitre 392.',
    en: 'Chapter 405 identifies Bonolenov as the impostor in this chapter 392 scene.',
  },
})
cite(['bw-025', 'bw-046', 'bw-047'], {
  eventId: 'ch-406-chrollo-targets-the-kakin-regalia',
  effect: 'context',
  reason: {
    fr: 'Chrollo cible les trésors royaux. La scène ne nomme pas le pouvoir qu’il obtiendrait ensuite.',
    en: 'Chrollo targets the regalia without naming the power he would obtain next.',
  },
})
cite(['bw-026', 'bw-049'], {
  eventId: 'ch-377-the-phantom-troupe-divides-the-search-for-hisoka',
  effect: 'context',
  reason: {
    fr: 'La division des équipes situe les Zoldyck dans la traque sans révéler un plan secret.',
    en: 'The search parties place the Zoldycks in the hunt without establishing a secret plan.',
  },
})
cite(['bw-028', 'bw-029', 'bw-052', 'bw-053'], {
  eventId: 'ch-378-morena-unleashes-contagion',
  effect: 'context',
  reason: {
    fr: 'Les règles de Contagion donnent un point de comparaison pour toute évolution future.',
    en: 'Contagion’s rules provide a baseline for any future change.',
  },
})
cite(['bw-030', 'bw-070'], {
  eventId: 'ch-410-borksen-accepts-morena-s-offer',
  effect: 'context',
  reason: {
    fr: 'L’adhésion de Borksen change ses options. Ses prochaines décisions restent ouvertes.',
    en: 'Joining Morena changes Borksen’s options. Her next decisions remain open.',
  },
})
cite(['bw-031'], {
  eventId: 'ch-404-halkenburg-takes-balsamilco-s-body',
  effect: 'context',
  reason: {
    fr: 'La prise du corps de Balsamilco précède toute déduction de Benjamin.',
    en: 'The takeover of Balsamilco’s body precedes Benjamin’s deduction.',
  },
})
cite(['bw-031'], {
  eventId: 'ch-413-benjamin-discovers-the-body-swap-and-his-infection',
  effect: 'support',
  reason: {
    fr: 'Benjamin découvre bien l’échange. Il reste à prouver que son héritage en est la clé.',
    en: 'Benjamin discovers the swap. The role of his inheritance remains unproven.',
  },
})
cite(['bw-032'], {
  eventId: 'ch-414-yushohi-and-chiyamasi-prepare-to-breach-room-1009',
  effect: 'context',
  reason: {
    fr: 'La préparation de l’entrée en 1009 situe les observateurs après le tir sans établir la sélection des âmes.',
    en: 'The planned breach places observers after the shot but does not settle soul selection.',
  },
})
cite(['bw-033', 'bw-035', 'bw-038'], {
  eventId: 'ch-380-fugetsu-emerges-alone-on-tier-3',
  effect: 'context',
  reason: {
    fr: 'L’arrivée de Fugetsu au niveau 3 étend les lieux à examiner avant d’attribuer la malédiction.',
    en: 'Fugetsu’s arrival on Tier 3 expands the locations to investigate.',
  },
})
cite(['bw-034', 'bw-074', 'bw-075'], {
  eventId: 'ch-401-longhi-offers-kurapika-a-binding-alliance',
  effect: 'context',
  reason: {
    fr: 'Le récit de Longhi décrit un mécanisme de malédiction, sans établir sa cible ni son résultat.',
    en: 'Longhi describes a curse mechanism without proving the target or outcome.',
  },
})
cite(['bw-036'], {
  eventId: 'ch-382-sale-sale-is-assassinated',
  effect: 'context',
  reason: {
    fr: 'Le sort de Sale-Sale fournit un cas de comparaison pour la piste Yushohi.',
    en: 'Sale-Sale’s fate provides a comparison for the Yushohi hypothesis.',
  },
})
cite(['bw-037'], {
  eventId: 'ch-389-camilla-s-have-nots-compare-their-curse-assignments',
  effect: 'context',
  reason: {
    fr: 'Les affectations des gardes de Camilla permettent de vérifier une cible, sans prouver le passage à l’acte.',
    en: 'Camilla’s assignments indicate targets but not execution.',
  },
})
cite(['bw-039', 'bw-040', 'bw-041'], {
  eventId: 'ch-385-theta-shoots-tserriednich-during-zetsu',
  effect: 'context',
  reason: {
    fr: 'Le face-à-face de Theta avec le prince permet de distinguer ses actes et les réactions du Nen.',
    en: 'Theta’s confrontation helps distinguish her actions from Nen reactions.',
  },
})
cite(['bw-042', 'bw-043', 'bw-044'], {
  eventId: 'ch-359-ship-departs',
  effect: 'context',
  reason: {
    fr: 'Le départ établit le voyage commun, sans trancher le sort des deux bâtiments.',
    en: 'Departure establishes a shared voyage but does not settle either vessel’s fate.',
  },
})
cite(['bw-045', 'bw-081'], {
  eventId: 'ch-371-momoze-is-laid-out-in-the-princes-burial-chamber',
  effect: 'context',
  reason: {
    fr: 'La chambre funéraire accueille Momoze. Les conditions exactes du rite restent à vérifier.',
    en: 'Momoze is placed in the burial chamber. The rite’s precise conditions remain uncertain.',
  },
})
cite(['bw-050'], {
  eventId: 'ch-405-the-real-hisoka-appears-at-the-tier-1-casino',
  effect: 'context',
  reason: {
    fr: 'Hisoka est au casino du premier étage. L’identité de son éventuel contact reste inconnue.',
    en: 'Hisoka is in the Tier One casino. Any sponsor remains unidentified.',
  },
})
cite(['bw-051'], {
  eventId: 'ch-405-dogman-abducts-borksen',
  effect: 'context',
  reason: {
    fr: 'Dogman agit pour Morena. Il faut encore établir un contact avec Chrollo.',
    en: 'Dogman acts for Morena. Contact with Chrollo remains unproven.',
  },
})
cite(['bw-054'], {
  eventId: 'ch-409-borksen-fulfills-a-condition-of-contagion',
  effect: 'support',
  reason: {
    fr: 'Le baiser remplit une condition avant le choix final. Il ne prouve pas l’effet de la carte X.',
    en: 'The kiss meets a condition before the final choice. The effect of X remains untested.',
  },
})
cite(['bw-059'], {
  eventId: 'ch-383-kacho-dies-and-without-you-awakens',
  effect: 'context',
  reason: {
    fr: 'La mort de Kacho déclenche son double. La scène ne démontre pas l’origine de la marque.',
    en: 'Kacho’s double emerges at her death. The mark’s origin remains unresolved.',
  },
})
cite(['bw-060'], {
  eventId: 'ch-402-kacho-s-posthumous-letters-are-distributed',
  effect: 'context',
  reason: {
    fr: 'Les lettres circulent entre les princes. Leur utilisation comme offre de renseignements reste à démontrer.',
    en: 'The letters circulate among the princes. Their use as an intelligence offer remains unproven.',
  },
})
cite(['bw-061'], {
  eventId: 'ch-413-benjamin-discovers-the-body-swap-and-his-infection',
  effect: 'support',
  reason: {
    fr: 'Benjamin identifie Halkenburg dans un autre corps et constate sa propre infection, ce qui appuie la continuité de son point de vue.',
    en: 'Benjamin recognizes Halkenburg in another body and his own infection, supporting continuity of perspective.',
  },
})
cite(['bw-062'], {
  eventId: 'ch-410-benjamin-presses-the-justice-bureau-for-martial-law',
  effect: 'context',
  reason: {
    fr: 'Le recours à la loi martiale explique l’urgence du décompte sans en fixer le sens.',
    en: 'Martial law explains the urgency of the count without fixing its meaning.',
  },
})
cite(['bw-063'], {
  eventId: 'ch-418-tserriednich-watches-benjamin-execute-his-predicted-double',
  effect: 'support',
  reason: {
    fr: 'Benjamin s’en prend au double prédit tandis que le prince observe la scène à côté, ce qui appuie la dissociation des perceptions.',
    en: 'Benjamin attacks the predicted double while the prince watches nearby, supporting separate perceptions.',
  },
})
cite(['bw-066', 'bw-067', 'bw-069'], {
  eventId: 'ch-417-benjamin-infects-tubeppa-and-tyson-with-tsk-17',
  effect: 'context',
  reason: {
    fr: 'L’exposition de Tubeppa et Tyson au TSK-17 rend la réaction de leurs bêtes pertinente sans en fixer l’issue.',
    en: 'Exposure to TSK-17 makes the beasts’ responses relevant without determining the outcome.',
  },
})
cite(['bw-068'], {
  eventId: 'ch-375-marayam-s-room-is-isolated',
  effect: 'context',
  reason: {
    fr: 'La pièce isolée existe. Son coût d’entretien en aura reste inconnu.',
    en: 'The isolated room exists. Its upkeep cost remains unknown.',
  },
})
cite(['bw-071'], {
  eventId: 'ch-375-marayam-s-room-is-isolated',
  effect: 'support',
  reason: {
    fr: 'La séparation empêche une entrée depuis l’extérieur et réduit les possibilités d’intrusion.',
    en: 'Isolation blocks outside entry and reduces opportunities for intrusion.',
  },
})
cite(['bw-072', 'bw-073'], {
  eventId: 'ch-373-camilla-resurrects-after-musse-kills-her',
  effect: 'context',
  reason: {
    fr: 'Le chat utilise la vie de Musse. Ce cas ne teste ni la flatterie ni la disparition préalable du responsable.',
    en: 'The cat uses Musse’s life. This tests neither flattery nor an already dead culprit.',
  },
})
cite(['bw-079', 'bw-084'], {
  eventId: 'ch-420-tserriednich-encounters-hisoka-in-the-vip-casino',
  effect: 'context',
  reason: {
    fr: 'La rencontre a lieu au casino. Les conséquences imaginées par ce scénario restent à vérifier.',
    en: 'They meet in the casino. The scenario’s predicted consequences remain unverified.',
  },
})
cite(['bw-082'], {
  eventId: 'ch-414-kurapika-seeks-his-friends-help-to-protect-woble',
  effect: 'context',
  reason: {
    fr: 'Kurapika sollicite ses amis pour protéger Woble. Il ne doit pas encore choisir entre les deux objectifs.',
    en: 'Kurapika seeks help to protect Woble. He has yet to choose between the two goals.',
  },
})

for (const { id, ...reading } of readings) cite([id], reading)

cite(['bw-085'], {
  eventId: 'ch-359-ship-departs',
  effect: 'context',
  reason: {
    fr: 'Le départ marque le début de la traversée. La durée du récit après le voyage reste inconnue.',
    en: 'Departure marks the start of the voyage. How long the story continues afterward remains unknown.',
  },
})
cite(['bw-086'], {
  eventId: 'ch-377-the-phantom-troupe-divides-the-search-for-hisoka',
  effect: 'context',
  reason: {
    fr: 'La répartition des groupes situe Feitan dans la Brigade sans établir sa filiation.',
    en: 'The search parties establish Feitan’s role in the Troupe but reveal no ancestry.',
  },
})
cite(['bw-087', 'bw-088', 'bw-089'], {
  eventId: 'ch-406-chrollo-targets-the-kakin-regalia',
  effect: 'context',
  reason: {
    fr: 'Chrollo vise les trésors royaux. Ce projet ne révèle ni le prix qu’il acceptera de payer ni les adversaires qu’il rencontrera.',
    en: 'Chrollo targets the royal treasures. His plan does not establish what price he will pay or whom he will face.',
  },
})
cite(['bw-090'], {
  eventId: 'ch-404-halkenburg-takes-balsamilco-s-body',
  effect: 'context',
  reason: {
    fr: 'Le transfert concerne Balsamilco. Il illustre le pouvoir de Halkenburg sans identifier Luzurus comme autre cible.',
    en: 'The transfer involves Balsamilco. It illustrates Halkenburg’s ability without identifying Luzurus as another target.',
  },
})
cite(['bw-091'], {
  eventId: 'ch-416-tserriednich-prepares-salkov-to-witness-his-false-death',
  effect: 'context',
  reason: {
    fr: 'Le prince prépare un témoin de sa fausse mort. L’effet sur ses chances de régner reste à observer.',
    en: 'The prince prepares a witness to his staged death. Its effect on his prospects remains to be seen.',
  },
})
cite(['bw-092'], {
  eventId: 'ch-412-beyond-meets-judge-cleapatro',
  effect: 'context',
  reason: {
    fr: 'Une rencontre avec Cleapatro établit un contact. Elle ne démontre aucun pacte secret.',
    en: 'A meeting with Cleapatro establishes contact but proves no secret pact.',
  },
})

for (const { ids, citation } of videoScenes) cite(ids, citation)

cite(['bw-132', 'bw-136'], {
  eventId: 'ch-417-benjamin-stages-tserriednich-s-execution-and-detains-his-guards',
  effect: 'context',
  reason: {
    fr: 'Benjamin organise l’exécution. Ce que voient les témoins suffit-il à établir la mort du prince ?',
    en: 'Benjamin stages the execution. Is what the witnesses see enough to establish the prince’s death?',
  },
})
cite(['bw-132', 'bw-136'], {
  eventId: 'ch-418-tserriednich-watches-benjamin-execute-his-predicted-double',
  effect: 'context',
  reason: {
    fr: 'Le prince observe Benjamin exécuter son double. La scène montre sa survie sans isoler le rôle du Zetsu.',
    en: 'The prince watches Benjamin execute his double. This shows he survived but does not isolate the role of Zetsu.',
  },
})
for (const { id, eventId, reason } of archiveScenes)
  cite([id], { eventId, reason, effect: 'context' })
export { citations }
