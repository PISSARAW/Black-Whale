import type { TimelineItem } from './model'

// A shared participant is only a trace. Explanations require both cited events in the reader's window.
const dependencies = [
  [
    'ch-359-woody-is-found-dead',
    'ch-360-kurapika-interrogates-the-detail',
    'La mort de Woody déclenche les soupçons dans la garde de Woble.',
    'Woody’s death raises suspicions among Woble’s guards.',
  ],
  [
    'ch-359-four-more-guards-are-found-exsanguinated',
    'ch-360-kurapika-interrogates-the-detail',
    'Quatre nouvelles victimes poussent Kurapika à interroger les gardes restants.',
    'Four more deaths lead Kurapika to question the remaining guards.',
  ],
  [
    'ch-360-sayird-is-manipulated',
    'ch-361-kurapika-steals-sayird-s-ability',
    'Kurapika doit neutraliser Sayird, qui agit sous manipulation.',
    'Kurapika has to stop Sayird, who is being manipulated.',
  ],
  [
    'ch-363-balsamilco-talks-benjamin-down-in-room-1001',
    'ch-363-benjamin-deploys-his-soldiers-among-the-princes',
    'Sur le conseil de Balsamilco, Benjamin choisit de placer ses hommes auprès des princes.',
    'Balsamilco’s advice leads Benjamin to place his soldiers with the princes.',
  ],
  [
    'ch-363-benjamin-deploys-his-soldiers-among-the-princes',
    'ch-363-vincent-stabs-a-servant-in-room-1014',
    'Le déploiement des soldats de Benjamin donne à Vincent accès à la chambre 1014.',
    'The deployment of Benjamin’s soldiers gives Vincent access to room 1014.',
  ],
  [
    'ch-364-vincent-attacks-room-1014',
    'ch-364-benjamin-hears-his-man-out-and-replaces-him',
    'Après l’échec de Vincent, Benjamin doit remplacer son agent.',
    'Vincent’s failure leaves Benjamin needing a replacement.',
  ],
  [
    'ch-368-emperor-time-runs-out-on-kurapika',
    'ch-369-kurapika-wakes-from-a-nine-hour-black-out',
    'L’épuisement provoqué par Emperor Time plonge Kurapika dans une longue perte de connaissance.',
    'Exhaustion from Emperor Time leaves Kurapika unconscious for hours.',
  ],
  [
    'ch-368-the-nen-class-is-agreed-and-tserriednich-presses-theta',
    'ch-369-the-princes-send-their-guards-to-the-first-nen-class',
    'L’accord sur les cours de Nen conduit les princes à désigner leurs représentants.',
    'The agreement on Nen training leads the princes to send representatives.',
  ],
  [
    'ch-369-silent-majority-possesses-loberry',
    'ch-370-silent-majority-kills-barrigen',
    'La possession de Loberry permet à Silent Majority d’opérer dans la salle de cours.',
    'Possessing Loberry lets Silent Majority operate in the classroom.',
  ],
  [
    'ch-368-momoze-is-assassinated',
    'ch-372-hanzo-avenges-momoze',
    'Hanzo recherche l’assassin de Momoze pour la venger.',
    'Hanzo seeks out Momoze’s killer to avenge her.',
  ],
  [
    'ch-363-vincent-stabs-a-servant-in-room-1014',
    'ch-364-vincent-attacks-room-1014',
    'La blessure infligée par Vincent est mortelle. Sandra succombe au début de la confrontation.',
    'Sandra dies from the wound Vincent inflicted at the start of the confrontation.',
  ],
  [
    'ch-368-momoze-is-assassinated',
    'ch-371-momoze-is-laid-out-in-the-princes-burial-chamber',
    'La mort de Momoze conduit sa dépouille dans la chambre funéraire des princes.',
    'After her murder, Momoze’s body is taken to the princes’ burial chamber.',
  ],
  [
    'ch-373-camilla-attacks-benjamin',
    'ch-376-the-two-camps-plead-before-the-supreme-court',
    'L’arrestation de Camilla après son attaque amène les deux camps devant la Cour suprême.',
    'Camilla’s arrest after her attack brings both sides before the Supreme Court.',
  ],
  [
    'ch-376-the-two-camps-plead-before-the-supreme-court',
    'ch-376-cleapatro-confines-both-princes-and-orders-every-residence-searched',
    'À l’issue de l’audience, le juge ordonne le placement sous surveillance des deux princes.',
    'At the end of the hearing, the judge orders supervised detention for both princes.',
  ],
  [
    'ch-370-silent-majority-kills-barrigen',
    'ch-376-the-class-turns-on-kurapika-and-calls-for-the-army',
    'La mort de Barrigen alimente la crainte des gardes d’avoir été attirés dans un piège.',
    'Barrigen’s death feeds the guards’ suspicion that the class is a trap.',
  ],
  [
    'ch-376-silent-majority-kills-myuhan',
    'ch-376-the-class-turns-on-kurapika-and-calls-for-the-army',
    'La nouvelle victime convainc les gardes que le cours sert à les éliminer un par un.',
    'Another death convinces the guards that they are being picked off during class.',
  ],
  [
    'ch-366-chrollo-orders-the-hunt-for-hisoka',
    'ch-377-the-phantom-troupe-divides-the-search-for-hisoka',
    'Pour retrouver Hisoka, les membres de la Brigade se répartissent les recherches.',
    'The Troupe splits up to carry out the order to find Hisoka.',
  ],
  [
    'ch-383-melody-covers-the-twins-escape',
    'ch-383-without-you-rejoins-fugetsu-aboard-the-black-whale',
    'La diversion de Melody donne aux jumelles le temps de quitter le banquet pour tenter de fuir.',
    'Melody’s diversion gives the twins time to leave the banquet and attempt their escape.',
  ],
  [
    'ch-385-theta-begins-zetsu-drill',
    'ch-385-theta-shoots-tserriednich-during-zetsu',
    'Theta attend que le Zetsu fasse disparaître la bête gardienne pour tirer.',
    'Theta waits for Zetsu to make the guardian beast disappear before she fires.',
  ],
  [
    'ch-385-theta-shoots-tserriednich-during-zetsu',
    'ch-387-tserriednich-understands-parallel-future',
    'Le tir de Theta permet au prince de comprendre comment sa vision des dix prochaines secondes a changé le résultat.',
    'Theta’s shot helps the prince understand how his vision of the next ten seconds changed the outcome.',
  ],
  [
    'ch-392-lynch-exposes-the-false-hisoka',
    'ch-393-bonolenov-kills-lynch',
    'Lynch a percé le déguisement de Bonolenov. Il la fait taire pour préserver la ruse de la Brigade.',
    'Lynch sees through Bonolenov’s disguise. He silences her to protect the Troupe’s deception.',
  ],
  [
    'ch-398-the-heil-ly-hideout-is-traced-to-tier-2',
    'ch-399-hinrigh-and-nobunaga-enter-the-heil-ly-hideout',
    'En avalant l’émetteur, Hinrigh peut l’introduire dans la cache et l’y laisser.',
    'Swallowing the transmitter lets Hinrigh carry it into the hideout and leave it there.',
  ],
  [
    'ch-399-hinrigh-and-nobunaga-enter-the-heil-ly-hideout',
    'ch-400-the-phantom-troupe-confirms-the-hideout-is-on-tier-2',
    'Le signal de l’émetteur caché par Hinrigh permet de situer la base au pont 2.',
    'The signal from Hinrigh’s hidden transmitter places the base on Tier 2.',
  ],
  [
    'ch-404-halkenburg-takes-balsamilco-s-body',
    'ch-404-halkenburg-s-body-dies',
    'Le transfert dans le corps de Balsamilco permet à la conscience de Halkenburg de survivre à la mort de son corps.',
    'Moving into Balsamilco allows Halkenburg’s consciousness to survive the death of his own body.',
  ],
  [
    'ch-404-halkenburg-takes-balsamilco-s-body',
    'ch-411-halkenburg-calls-benjamin-from-balsamilco-s-body',
    'Le transfert permet à Halkenburg de téléphoner à Benjamin sous l’identité de Balsamilco.',
    'The transfer lets Halkenburg call Benjamin as Balsamilco.',
  ],
  [
    'ch-405-dogman-abducts-borksen',
    'ch-407-borksen-reported-missing',
    'Après l’enlèvement de Borksen, ses camarades ne parviennent plus à la joindre.',
    'After the abduction, Borksen’s comrades can no longer reach her.',
  ],
  [
    'ch-407-morena-begins-her-negotiation-game-with-borksen',
    'ch-408-morena-reveals-her-goal-and-origins',
    'Les règles du jeu de négociation obligent Morena à expliquer ses intentions à Borksen.',
    'The rules of the negotiation game force Morena to explain her intentions to Borksen.',
  ],
  [
    'ch-407-morena-begins-her-negotiation-game-with-borksen',
    'ch-410-borksen-accepts-morena-s-offer',
    'Le jeu de Morena réduit finalement le choix de Borksen à deux réponses.',
    'Morena’s game ultimately narrows Borksen’s choice to two answers.',
  ],
  [
    'ch-413-benjamin-proclaims-martial-law',
    'ch-415-martial-law-reaches-camilla-and-rooms-1003-through-1006',
    'La proclamation parvient aux résidences royales et au lieu de détention de Camilla.',
    'The proclamation reaches the royal residences and Camilla’s place of detention.',
  ],
  [
    'ch-413-benjamin-proclaims-martial-law',
    'ch-416-benjamin-confronts-camilla-under-special-martial-law',
    'La loi martiale donne à Benjamin les moyens d’intervenir directement auprès de Camilla.',
    'Martial law enables Benjamin to intervene directly against Camilla.',
  ],
  [
    'ch-416-benjamin-breaches-room-1004-and-shoots-tserriednich',
    'ch-417-benjamin-stages-tserriednich-s-execution-and-detains-his-guards',
    'Après l’irruption de ses soldats dans la chambre 1004, Benjamin annonce l’exécution du prince et fait arrêter ses gardes.',
    'After his soldiers breach room 1004, Benjamin announces the prince’s execution and detains his guards.',
  ],
  [
    'ch-419-the-royal-army-locks-down-tier-1-and-retracts-the-bridges',
    'ch-419-tserriednich-reaches-the-vip-casino-after-route-a-is-retracted',
    'Le retrait des passerelles coupe la voie A. Tserriednich rejoint le casino par les couloirs évacués.',
    'The withdrawal of the bridges cuts off Route A. Tserriednich reaches the casino through the evacuated corridors.',
  ],
]
export function causesFor(entries: TimelineItem[], index: number, fr: boolean) {
  const source = entries[index]?.event.sourceId
  if (!source) return []
  return dependencies.flatMap(([from, to, french, english]) => {
    if (source !== from && source !== to) return []
    const target = entries.findIndex((e) => e.event.sourceId === (source === from ? to : from))
    return target < 0 ? [] : [{ index: target, reason: fr ? french : english }]
  })
}
export function tracesFor(
  entries: TimelineItem[],
  index: number,
  links: { eventId: string; bodyId: string }[],
) {
  const participants = new Set(
    links.filter((l) => l.eventId === entries[index]?.event.id).map((l) => l.bodyId),
  )
  const related = new Set(links.filter((l) => participants.has(l.bodyId)).map((l) => l.eventId))
  const place = entries[index]?.event.locationId
  const traces = entries.flatMap(({ event }, i) => {
    const sameCast = related.has(event.id)
    if (i === index || (!sameCast && (!place || event.locationId !== place))) return []
    return [{ index: i, sameCast }]
  })
  return [
    ...traces.filter((a) => a.index < index).slice(-2),
    ...traces.filter((a) => a.index > index).slice(0, 2),
  ]
}
