import { archive } from '../audit/archive.server'
import { earlier, arc, guide, point, event } from '../define.server'
export const arc228 = arc(
  'arc-succession',
  ['Succession War', 'Guerre de Succession'],
  [
    guide(
      event(
        { ...point(114, 359), sourceChapter: 358 },
        'ch-358-the-eve-festival-closes-and-the-ship-is-opened',
      ),
      'Start on the Kakin coast and identify the departure point.',
      'Pars de la côte de Kakin et repère le point de départ.',
    ),
    guide(
      event(point(115, 359, 'stop'), 'ch-359-ship-departs'),
      'Board the Black Whale and open the scene of the departure horn.',
      'Monte à bord du Black Whale et ouvre la scène du signal de départ.',
    ),
    guide(
      event(point(116, 360, 'stop'), 'ch-360-kurapika-interrogates-the-detail'),
      'Follow Kurapika’s questioning of the guards.',
      'Suis l’interrogatoire des gardes par Kurapika.',
    ),
    guide(
      event(point(116, 366, 'stop'), 'ch-366-the-fourteen-suites-one-by-one'),
      'Compare the fourteen suites in the royal sector.',
      'Compare les quatorze suites du secteur royal.',
    ),
    guide(
      event(point(115, 366, 'stop'), 'ch-366-chrollo-orders-the-hunt-for-hisoka'),
      'Shift to Chrollo’s search on the lower decks.',
      'Rejoins la piste de Chrollo sur les ponts inférieurs.',
    ),
    archive(
      116,
      'ch-369-kurapika-lays-down-the-rules-of-the-nen-class',
      'The guards assemble for the first Nen lesson.',
      'Les gardes se réunissent pour le premier cours de Nen.',
    ),
    archive(
      116,
      'ch-375-marayam-s-room-is-isolated',
      'The Nen space isolates suite 1013. Its doorway cannot establish an ordinary route.',
      'Le Nen isole la suite 1013. Sa porte ne permet pas de déduire un trajet ordinaire.',
      'context',
    ),
    guide(
      event(point(115, 377, 'stop'), 'ch-377-the-phantom-troupe-divides-the-search-for-hisoka'),
      'Follow the search as the Troupe splits up.',
      'Suis les recherches au moment où la Brigade se sépare.',
    ),
    archive(
      115,
      'ch-379-luini-escapes-the-tier-5-warehouse',
      'Luini escapes from Tier 5. The destination is unknown.',
      'Luini s’échappe du dépôt du pont 5. Sa destination reste inconnue.',
    ),
    archive(
      115,
      'ch-380-fugetsu-emerges-alone-on-tier-3',
      'Fugetsu emerges on Tier 3 through Magical Worm.',
      'Fugetsu débouche au pont 3 grâce à son tunnel de Nen.',
    ),
    archive(
      115,
      'ch-383-kacho-and-fugetsu-attempt-to-escape',
      'The ship marks the launch point. The lifeboat position is unknown.',
      'Le bateau indique le départ du canot. Sa position en mer reste inconnue.',
      'context',
    ),
    archive(
      115,
      'ch-383-without-you-rejoins-fugetsu-aboard-the-black-whale',
      'Fugetsu returns with the guardian beast. Kacho’s body remains in the boat.',
      'Fugetsu revient avec la bête gardienne. Le corps de Kacho reste dans le canot.',
    ),
    archive(
      115,
      'ch-390-xi-yu-clashes-with-heil-ly-on-tier-3',
      'The Xi-Yu confront the Heil-Ly on Tier 3.',
      'Les Xi-Yu affrontent les Heil-Ly au pont 3.',
    ),
    archive(
      115,
      'ch-392-lynch-exposes-the-false-hisoka',
      'The figure seen by Lynch cannot locate the real Hisoka.',
      'La silhouette vue par Lynch ne permet pas de situer le véritable Hisoka.',
      'context',
    ),
    archive(
      115,
      'ch-395-the-phantom-troupe-probes-room-3101',
      'The Spiders investigate the trap around room 3101.',
      'La Brigade examine le piège autour de la chambre 3101.',
    ),
    earlier(
      archive(
        60,
        'ch-396-the-future-spiders-perform-in-meteor-city',
        'The children organise a screening in Meteor City.',
        'Les enfants organisent une projection à Meteor City.',
      ),
    ),
    earlier(
      archive(
        60,
        'ch-397-sarasa-s-murder-shapes-the-phantom-troupe',
        'The childhood account continues in Meteor City.',
        'Le récit de l’enfance se poursuit à Meteor City.',
      ),
    ),
    archive(
      115,
      'ch-398-the-heil-ly-hideout-is-traced-to-tier-2',
      'Hinrigh enters with the transmitter. Its signal will help identify the deck.',
      'Hinrigh entre avec la balise. Son signal aidera à identifier le pont.',
    ),
    guide(
      event(point(115, 400, 'stop'), 'ch-400-the-phantom-troupe-confirms-the-hideout-is-on-tier-2'),
      'The signal identifies Tier 2. The investigators test it from other decks.',
      'Le signal désigne le pont 2. Les enquêteurs le mesurent depuis d’autres ponts.',
    ),
    archive(
      116,
      'ch-401-longhi-offers-kurapika-a-binding-alliance',
      'Longhi discusses an alliance with Kurapika.',
      'Longhi discute d’une alliance avec Kurapika.',
    ),
    archive(
      115,
      'ch-404-halkenburg-takes-balsamilco-s-body',
      'Track the host body separately from Halkenburg’s original body.',
      'Distingue le corps occupé du corps d’origine de Halkenburg.',
      'context',
    ),
    guide(
      event(point(115, 405, 'stop'), 'ch-405-the-real-hisoka-appears-at-the-tier-1-casino'),
      'Follow the casino lead on Tier 1.',
      'Suis la piste du casino au premier niveau.',
    ),
    archive(
      115,
      'ch-406-chrollo-searches-the-funeral-procession',
      'Chrollo searches the procession on Tier 3.',
      'Chrollo parcourt le cortège au pont 3.',
    ),
    earlier(
      archive(
        8,
        'ch-408-morena-reveals-her-goal-and-origins',
        'Morena recalls her childhood in Kakin. No town is established.',
        'Morena évoque son enfance à Kakin. La ville reste inconnue.',
      ),
    ),
    archive(
      116,
      'ch-411-kurapika-opens-the-second-nen-class',
      'The second class opens in the residential sector.',
      'Le second cours commence dans le secteur résidentiel.',
    ),
    guide(
      event(point(116, 412, 'stop'), 'ch-412-kurapika-postpones-the-second-nen-class'),
      'Return to the guards for the postponed Nen lesson.',
      'Retrouve les gardes lors du report du cours de Nen.',
    ),
    archive(
      115,
      'ch-413-benjamin-proclaims-martial-law',
      'The proclamation affects the ship. It does not locate every soldier.',
      'La proclamation concerne le navire. Elle ne localise pas chaque soldat.',
      'context',
    ),
    archive(
      116,
      'ch-415-marayam-s-camp-remains-inside-room-1013-s-nen-space',
      'Biscuit stays inside the isolated space of suite 1013.',
      'Biscuit reste dans l’espace isolé de la suite 1013.',
    ),
    archive(
      116,
      'ch-416-benjamin-breaches-room-1004-and-shoots-tserriednich',
      'Benjamin enters suite 1004. The shot alone does not establish a death.',
      'Benjamin entre dans la suite 1004. Le tir ne suffit pas à établir un décès.',
    ),
    archive(
      116,
      'ch-418-tserriednich-leaves-room-1004-through-route-a',
      'Follow Tserriednich out of room 1004 via route A.',
      'Suis Tserriednich à la sortie de la suite 1004 par la voie A.',
    ),
    archive(
      115,
      'ch-419-tserriednich-reaches-the-vip-casino-after-route-a-is-retracted',
      'Tserriednich reaches the VIP casino.',
      'Tserriednich atteint le casino VIP.',
    ),
    guide(
      event(point(115, 420, 'stop'), 'ch-420-tserriednich-encounters-hisoka-in-the-vip-casino'),
      'Open the VIP casino encounter and compare the overlapping scenes.',
      'Ouvre la rencontre au casino VIP et compare les scènes dont les horaires se chevauchent.',
    ),
    archive(
      115,
      'ch-420-tserriednich-descends-the-emergency-stair-and-reaches-the-exterior-deck',
      'Tserriednich takes the emergency stairs to the exterior deck. Hisoka is not placed there.',
      'Tserriednich gagne le pont extérieur par l’escalier de secours. La présence de Hisoka à cet endroit reste inconnue.',
    ),
  ],
)
