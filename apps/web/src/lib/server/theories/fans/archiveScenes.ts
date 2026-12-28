// Reviewed against the chapter and event records. Context only, never a scoring rule.
const expedition = 'ch-340-kakin-announces-the-dark-continent-expedition'
const custody = 'ch-341-beyond-surrenders-to-the-zodiacs'
const eyes = 'ch-344-kurapika-identifies-tserriednich-as-his-target'
const mole = 'ch-349-kurapika-and-mizaistom-trace-beyond-s-escape-plan-to-saiyu'
const sarasa = 'ch-397-sarasa-s-murder-shapes-the-phantom-troupe'
const contexts: [string, string, string, string][] = [
  [
    'bw-018',
    eyes,
    'Mizaistom identifie le détenteur des yeux écarlates. Leur possession ne dit ni quand le prince les a acquis ni qui a commandité le massacre.',
    'Mizaistom identifies the holder of the Scarlet Eyes. Ownership tells us neither when the prince acquired them nor who ordered the massacre.',
  ],
  [
    'bw-019',
    eyes,
    'La dernière étape connue mène au prince. La piste des yeux ne retrace aucun transfert de la tête de Pairo par Sheila.',
    'The trail of the eyes leads to the prince. It does not document Sheila handing over Pairo’s head.',
  ],
  [
    'bw-021',
    'ch-345-tserriednich-is-revealed-as-a-serial-killer',
    'Le prince traite les corps de ses victimes comme des pièces de collection. La scène ne nomme pas Pairo et ne donne aucun critère de sélection lié au Nen.',
    'The prince treats his victims’ bodies as collectibles. The scene neither names Pairo nor establishes a Nen-based selection criterion.',
  ],
  [
    'bw-095',
    'ch-357-hisoka-resurrects-and-changes-the-hunt',
    'Le Nen post mortem de Hisoka relance son cœur et ses poumons. Cette reprise des fonctions vitales ne révèle aucune malédiction distincte.',
    'Hisoka’s post-mortem Nen restarts his heart and lungs. This revival reveals no separate curse.',
  ],
  [
    'bw-108',
    mole,
    'Mizaistom participe avec Kurapika à l’identification de Saiyu comme suspect. Le soupçon qui pèse sur Saiyu ne suffit pas à impliquer Mizaistom.',
    'Mizaistom helps Kurapika identify Saiyu as a suspect. Suspicion of Saiyu alone does not implicate Mizaistom.',
  ],
  [
    'bw-114',
    custody,
    'Les Zodiaques sont informés des cinq menaces. La présentation du danger ne constitue pas un diagnostic de Zobae chez Beyond.',
    'The Zodiacs learn about the Five Threats. A briefing on the danger is not a diagnosis of Zobae in Beyond.',
  ],
  [
    'bw-115',
    'ch-346-kurapika-exposes-the-risk-of-a-zodiac-mole',
    'Kurapika soupçonne Beyond d’avoir des alliés dans l’Association. Cette piste ne date pas leur coopération et ne les relie pas à l’arrivée de la Reine des Fourmis.',
    'Kurapika suspects Beyond has allies in the Association. This neither dates their cooperation nor links them to the Ant Queen’s arrival.',
  ],
  [
    'bw-116',
    expedition,
    'Nasubi confie publiquement l’expédition à Beyond. Leur coopération à cette date ne permet pas de la faire remonter à la Révolution silencieuse.',
    'Nasubi publicly entrusts the expedition to Beyond. Their cooperation at this point cannot be dated back to the Silent Revolution from this announcement.',
  ],
  [
    'bw-117',
    expedition,
    'Nasubi est déjà roi lorsqu’il nomme Beyond. Cette décision ne révèle pas comment Nasubi a remporté sa propre succession.',
    'Nasubi is already king when he appoints Beyond. The appointment does not reveal how Nasubi won his own succession.',
  ],
  [
    'bw-118',
    expedition,
    'L’annonce fixe le projet de Beyond après la mort d’Isaac. Elle ne révèle pas si son père voulait le mettre à l’épreuve.',
    'The announcement establishes Beyond’s plans after Isaac’s death. It does not reveal whether his father meant to test him.',
  ],
  [
    'bw-119',
    mole,
    'Les enquêteurs soupçonnent Saiyu de travailler pour Pariston. Ce lien présumé ne dit rien du rôle de Beyond dans la nomination antérieure de Pariston.',
    'The investigators suspect Saiyu works for Pariston. That suspected link says nothing about Beyond’s role in Pariston’s earlier appointment.',
  ],
  [
    'bw-120',
    mole,
    'Lors de son interrogatoire, Beyond s’attend à ce que les Zodiaques le libèrent. Ce propos ne permet pas de savoir qui a choisi le navire pour la succession.',
    'During questioning, Beyond expects the Zodiacs to free him. This does not establish who chose the ship as the venue for the succession contest.',
  ],
  [
    'bw-120',
    'ch-412-beyond-meets-judge-cleapatro',
    'Cleapatro rencontre Beyond dans sa cellule pour ses plaintes contre Kakin. Cette démarche judiciaire ne démontre pas une évasion organisée.',
    'Cleapatro visits Beyond in his cell over his lawsuits against Kakin. Legal proceedings do not establish an arranged escape.',
  ],
  [
    'bw-121',
    'ch-377-the-phantom-troupe-divides-the-search-for-hisoka',
    'Chrollo répartit les recherches de Hisoka entre les Araignées. Cet objectif à bord ne révèle aucune invitation de Beyond.',
    'Chrollo divides the hunt for Hisoka among the Spiders. Their objective aboard reveals no invitation from Beyond.',
  ],
  [
    'bw-122',
    'ch-411-kurapika-opens-the-second-nen-class',
    'Kurapika conteste la participation de Woble. Son annonce ne désigne pas Hisoka comme quatorzième prince.',
    'Kurapika disputes Woble’s eligibility. His announcement does not identify Hisoka as the fourteenth prince.',
  ],
  [
    'bw-123',
    sarasa,
    'Le meurtre de Sarasa éclaire la formation de la Brigade. Cette origine ne permet ni de lui attribuer le massacre des Kurta ni de l’en disculper.',
    'Sarasa’s murder sheds light on the Troupe’s formation. Its origin neither implicates nor clears it in the Kurta massacre.',
  ],
  [
    'bw-130',
    'ch-352-chrollo-combines-order-stamp-and-gallery-fake',
    'Chrollo associe Gallery Fake et Order Stamp. Utiliser des capacités empruntées ne signifie pas que leurs propriétaires interviennent pendant le duel.',
    'Chrollo combines Gallery Fake and Order Stamp. Using borrowed abilities does not establish that their owners intervened during the duel.',
  ],
  [
    'bw-130',
    'ch-355-chrollo-prepares-the-explosive-final-assault',
    'Les marques de Sun and Moon maintiennent les copies. Le nombre de pantins ne suffit donc pas à établir la présence de renforts.',
    'Sun and Moon marks preserve the copies. Puppet numbers alone cannot establish outside assistance.',
  ],
  [
    'bw-131',
    'ch-347-ging-reproduces-leorio-s-nen-technique',
    'Ging déjoue l’embuscade de Muherr. L’échange montre une attaque à distance, sans identifier Milluki comme opérateur de Marione.',
    'Ging counters Muherr’s ambush. The exchange shows a ranged attack without identifying Milluki as Marione’s operator.',
  ],
  [
    'bw-133',
    eyes,
    'Mizaistom remonte jusqu’au détenteur des yeux. Il n’établit aucun maillon reliant Pariston à leur acquisition ou au massacre.',
    'Mizaistom traces the eyes to their holder. He establishes no link between Pariston and the acquisition or the massacre.',
  ],
  [
    'bw-135',
    sarasa,
    'Après la découverte du corps de Sarasa, Chrollo veut retrouver ses meurtriers. Aucun destinataire commun aux deux crimes n’est identifié.',
    'After Sarasa’s body is found, Chrollo wants to track down her killers. No common recipient is identified for the two crimes.',
  ],
  [
    'bw-135',
    eyes,
    'La piste des yeux écarlates aboutit à Tserriednich. Pour réunir les deux affaires, il faudrait encore retracer le parcours d’un objet lié à Sarasa.',
    'The Scarlet Eyes lead to Tserriednich. Connecting the cases would still require tracing an item linked to Sarasa.',
  ],
]
export const archiveScenes = contexts.map(([id, eventId, fr, en]) => ({
  id,
  eventId,
  reason: { fr, en },
}))
