import { supported, undecided, type ReadingIndex } from './model'

export const bw132To135: ReadingIndex = {
  'bw-132-1-claim-eyes': [
    supported(
      [385, 387],
      'Après la vision, le prince se déplace tandis que Theta perçoit encore le tir prévu. L’ouverture seule ne la libère pas.',
      'After the vision the prince moves while Theta still perceives the predicted shot. Opening his eyes alone does not release her.',
    ).withObjection(
      'Theta peut encore percevoir la fin de la séquence déjà lancée. Cela ne garantit pas une prolongation indéfinie les yeux ouverts.',
      'Theta could still be seeing the end of an existing sequence. This cannot guarantee indefinite extension with open eyes.',
    ),
  ],
  'bw-132-1-claim-window': [
    supported(
      [387],
      'Le récit du prince fixe la première prévision instantanée à dix secondes.',
      'The prince’s account sets the initial instantaneous prediction at ten seconds.',
    ).withObjection(
      'La durée du futur perçu d’un coup ne fixe pas la durée totale pendant laquelle le pouvoir reste actif.',
      'The length of the initial glimpse need not determine the entire active period.',
    ),
  ],
  'bw-132-1-claim-chain': [
    undecided(
      [387],
      'Le premier essai décrit une vision sans démontrer deux déclenchements successifs.',
      'The first trial describes one vision without demonstrating consecutive activations.',
    ).withObjection(
      'Maintenir une vision existante pourrait empêcher d’en lancer une deuxième avant sa résolution.',
      'Maintaining the first vision could prevent starting a second before it resolves.',
    ),
    supported(
      [419],
      'Le prince identifie la possibilité de relancer la vision à la limite du champ s’il conserve le Zetsu.',
      'The prince identifies a restart at the field boundary while maintaining Zetsu.',
    ).withObjection(
      'Conserver le Zetsu évite sa remise en route mais ne permet pas de relancer avant la fin des dix secondes.',
      'Maintaining Zetsu avoids restarting it but cannot enable another activation before ten seconds expire.',
    ),
  ],
  'bw-132-1-claim-body': [
    undecided(
      [416, 417],
      'Benjamin tire et piétine la même cible apparente. La frontière entre deux cycles n’est pas chronométrée.',
      'Benjamin shoots and stomps the same apparent target. The boundary between cycles is untimed.',
    ).withObjection(
      'Les trois gestes de Benjamin pourraient tenir dans une seule fenêtre. Leur nombre ne constitue pas un chronomètre.',
      'Benjamin’s three actions could fit one window. Counting blows cannot measure elapsed time.',
    ),
    undecided(
      [418, 419],
      'La continuité du double est visible. La possibilité de relance ne démontre pas deux cycles distincts durant cette exécution.',
      'The double persists. Possible reactivation does not establish two distinct cycles during this execution.',
    ).withObjection(
      'Une illusion entretenue par la réserve d’aura pourrait conserver le corps sans nécessiter un second départ précisément entre les coups.',
      'Stored aura could sustain the apparent body without requiring a second start precisely between blows.',
    ),
  ],
  'bw-132-1-claim-break': [
    undecided(
      [385, 387],
      'Theta finit par voir le prince indemne. Plusieurs événements coïncident avec la fin de la vision.',
      'Theta eventually sees the prince unharmed. Several events coincide with the vision ending.',
    ).withObjection(
      'La fin naturelle de la fenêtre pourrait coïncider avec la panique de Theta et du prince.',
      'Natural expiry of the window could coincide with the commotion around the shot.',
    ),
    supported(
      [419],
      'Le prince identifie la sortie du Zetsu comme une condition de retour à la perception normale.',
      'The prince identifies ending Zetsu as a condition restoring normal perception.',
    ).withObjection(
      'Franchir la limite spatiale produit aussi une remise à zéro. Un retour à la normale ne prouve donc pas à lui seul une rupture volontaire.',
      'Crossing the boundary also causes a reset. Normal perception alone cannot prove voluntary release.',
    ),
  ],
  'bw-132-1-claim-attack': [
    undecided(
      [387],
      'Le premier exercice ne teste aucune attaque de Nen pendant la vision.',
      'The first exercise tests no Nen attack during the vision.',
    ).withObjection(
      'Un effet préparé avant le Zetsu pourrait se déclencher sans nouvelle émission volontaire.',
      'An effect prepared before Zetsu might trigger without fresh voluntary emission.',
    ),
    supported(
      [418, 419],
      'Le maintien exige le Zetsu et sa rupture réinitialise l’effet. Cela soutient la limite pour une attaque qui exige de libérer l’aura.',
      'Maintaining Zetsu is required and breaking it resets the effect. This supports the limit for an attack requiring aura release.',
    ).withObjection(
      'Une bête utilisant une réserve distincte pourrait continuer d’agir quand le prince ne peut plus libérer sa propre aura.',
      'A beast using a separate reserve might still act while the prince cannot release his own aura.',
    ),
  ],
  'bw-132-1-claim-risk': [
    undecided(
      [385, 387],
      'Le tir manque le prince. Le test ne mesure pas la résistance de son corps.',
      'The shot misses the prince. The trial does not measure bodily resistance.',
    ).withObjection(
      'Une défense automatique indépendante du prince pourrait encore arrêter un projectile qui le touche réellement.',
      'An automatic defense independent of the prince might still stop a projectile reaching him.',
    ),
    supported(
      [419],
      'En contournant les soldats, le prince prend explicitement en compte le risque d’une balle perdue.',
      'While bypassing soldiers the prince explicitly accounts for stray bullet risk.',
    ).withObjection(
      'La prudence du prince face aux balles montre le risque qu’il anticipe sans mesurer sa résistance à un impact.',
      'Caution around gunfire shows perceived risk without measuring resistance to an actual hit.',
    ),
  ],
  'bw-132-1-claim-double': [
    supported(
      [418],
      'La reprise depuis son point de vue le montre debout à côté du corps perçu par Benjamin.',
      'The replay from his viewpoint shows him standing beside the body Benjamin perceives.',
    ).withObjection(
      'Une prévision seule expliquerait qu’il voie sa mort à l’avance, mais pas qu’il se tienne à côté du corps pendant les coups.',
      'Foresight alone would explain seeing death in advance but not standing beside the body during the blows.',
    ),
  ],
  'bw-132-1-claim-radius': [
    supported(
      [419],
      'Le prince estime le rayon depuis le point d’activation en comparant les réactions des soldats. La mesure reste approximative.',
      'The prince estimates the radius from activation by comparing soldiers’ reactions. The measurement remains approximate.',
    ).withObjection(
      'Un soldat entré après l’activation peut voir le vrai prince même à courte distance. Il fausserait une estimation fondée sur sa seule réaction.',
      'A late entrant may see the real prince even nearby and distort a range estimate based solely on that reaction.',
    ),
  ],
  'bw-132-1-claim-exit': [
    supported(
      [419],
      'Le prince prévoit de franchir la limite pour dissiper l’effet sans devoir rétablir son Zetsu.',
      'The prince plans to cross the boundary to end the effect without having to restore Zetsu.',
    ).withObjection(
      'Un témoin extérieur jamais affecté peut voir le prince sans que l’effet ait cessé pour ceux restés dedans.',
      'An unaffected outside witness may see the prince while those inside remain deceived.',
    ),
  ],
  'bw-133-1-claim-dates': [
    undecided(
      [344],
      'Ging situe le livre environ trois siècles plus tôt. Une approximation ne donne pas un écart exact de onze ans.',
      'Ging dates the book roughly three centuries back. An approximation cannot fix an eleven-year gap.',
    ).withObjection(
      'Une date arrondie au siècle et une numérotation d’examen ne donnent pas deux années calendaires précises.',
      'A rounded century count and exam numbering do not give two precise calendar dates.',
    ),
  ],
  'bw-133-1-claim-don': [
    undecided(
      [344],
      'Ging envisage que Don écrive encore. Il ne cite aucun mandat fondateur de recherche.',
      'Ging considers Don may still be writing. He cites no founding search mandate.',
    ).withObjection(
      'Une organisation d’explorateurs peut adopter la quête de Don longtemps après sa fondation.',
      'An explorers’ organization could adopt the search for Don long after its foundation.',
    ),
  ],
  'bw-133-1-claim-book': [
    undecided(
      [344],
      'Le livre oriente les connaissances de Ging. Son influence sur les premières missions reste inconnue.',
      'The book informs Ging. Its influence on the earliest missions is unknown.',
    ).withObjection(
      'Les premiers voyageurs pourraient avoir alimenté le livre de Don plutôt que d’avoir été inspirés par lui.',
      'Early travelers could have informed Don’s book rather than drawn inspiration from it.',
    ),
  ],
  'bw-133-1-claim-nen': [
    undecided(
      [341, 344],
      'Les dangers justifient un besoin de protection sans dater l’invention du Nen.',
      'The dangers motivate protection without dating Nen’s invention.',
    ).withObjection(
      'Une technique née pour le combat peut se révéler utile en expédition sans y trouver son origine.',
      'A fighting technique could prove useful on expeditions without originating there.',
    ),
  ],
  'bw-133-1-claim-secret': [
    undecided(
      [341],
      'Isaac interdit l’exploration sans attribuer à cette décision le secret du Nen.',
      'Isaac bans exploration without attributing Nen secrecy to that decision.',
    ).withObjection(
      'Limiter les abus entre humains pourrait justifier la discrétion sur le Nen même sans interdiction de voyager.',
      'Limiting abuse among humans could justify Nen secrecy even without travel restrictions.',
    ),
  ],
  'bw-133-1-claim-ban': [
    supported(
      [341],
      'Dans son enregistrement, Isaac limite explicitement l’interdiction faite à son fils à la durée de sa propre vie.',
      'In his recording Isaac explicitly limits his son’s ban to his own lifetime.',
    ).withObjection(
      'L’expiration de la consigne paternelle ne supprime pas automatiquement les barrières diplomatiques ou logistiques.',
      'Expiry of a paternal order need not remove diplomatic or logistical obstacles.',
    ),
  ],
  'bw-133-1-claim-queen': [
    undecided(
      [186, 187],
      'La Reine blessée et le fragment retrouvé ne livrent aucune trace de transport par Pariston.',
      'The wounded Queen and recovered fragment give no evidence of transport by Pariston.',
    ).withObjection(
      'Une reine blessée pourrait dériver naturellement jusqu’au rivage. La destination favorable ne révèle aucun organisateur.',
      'A wounded queen could drift ashore naturally. A convenient destination reveals no organizer.',
    ),
  ],
  'bw-133-1-claim-aid': [
    undecided(
      [234, 319],
      'La demande concernant Likke est rejetée. Le rôle institutionnel de Pariston ne démontre pas son intervention personnelle.',
      'The request for Likke is rejected. Pariston’s office cannot establish personal intervention.',
    ).withObjection(
      'Un arbitrage du comité en faveur d’un autre Hunter peut produire le même refus sans ordre personnel du vice-président.',
      'A committee favoring another Hunter could reject the request without a personal order from the vice chairman.',
    ),
  ],
  'bw-133-1-claim-death': [
    undecided(
      [331, 341],
      'La rivalité avec Isaac et la levée de l’interdit n’établissent pas une intention homicide préalable.',
      'Rivalry with Isaac and the lifted ban do not establish prior homicidal intent.',
    ).withObjection(
      'Pariston pouvait préférer prolonger une rivalité stimulante avec Isaac plutôt que perdre son interlocuteur.',
      'Pariston might prefer continuing a stimulating rivalry with Isaac to losing his counterpart.',
    ),
  ],
  'bw-133-1-claim-tracker': [
    undecided(
      ['volume-0'],
      'Le livre offert rapproche Sheila des enfants. Aucun dispositif de localisation n’est révélé.',
      'The gifted book connects Sheila to the children. No tracking device is revealed.',
    ).withObjection(
      'Le livre peut être un cadeau sincère. Le déplacer avec les enfants rendrait même sa position peu fiable pour localiser le village.',
      'The book could be a sincere gift. Children moving it would make its location unreliable for tracking the village.',
    ),
  ],
  'bw-133-1-claim-leak': [
    undecided(
      ['volume-0'],
      'Sheila connaît les environs du village. La transmission de sa position reste inconnue.',
      'Sheila knows the village surroundings. Disclosure of its location remains unknown.',
    ).withObjection(
      'Un tiers aurait pu suivre Sheila à son insu, sans qu’elle communique elle-même le moindre itinéraire.',
      'Someone could have followed Sheila without her knowledge or directions.',
    ),
  ],
  'bw-133-1-claim-agent': [
    undecided(
      ['volume-0', 319],
      'La rencontre avec les enfants et la fonction de Pariston ne documentent aucun ordre de mission.',
      'The childhood encounter and Pariston’s office document no assignment.',
    ).withObjection(
      'L’ambition personnelle de devenir Hunter suffit à motiver le voyage de Sheila.',
      'Sheila’s own ambition to become a Hunter could motivate her journey.',
    ),
  ],
  'bw-133-1-claim-identity': [
    undecided(
      ['volume-0', 319],
      'Les ressemblances entre Sheila et Pariston ne montrent aucune transformation.',
      'Resemblances between Sheila and Pariston show no transformation.',
    ).withObjection(
      'Des ressemblances graphiques ou un motif animal commun sont possibles chez deux personnes distinctes.',
      'Two different people can share facial design or animal imagery.',
    ),
  ],
  'bw-133-1-claim-origin': [
    undecided(
      ['volume-0', 344],
      'L’isolement du clan et la description du continent ne retracent aucune migration.',
      'Clan isolation and the continent’s description trace no migration.',
    ).withObjection(
      'Des motifs décoratifs peuvent circuler par échange culturel sans migration de tout un peuple.',
      'Decorative motifs can spread through cultural exchange without population migration.',
    ),
  ],
  'bw-133-1-claim-gate': [
    undecided(
      [341],
      'Les gardiens sont évoqués sans privilège attribué aux Kurta.',
      'Gatekeepers are discussed without a privilege attributed to the Kurta.',
    ).withObjection(
      'Même une origine commune aux gardiens ne garantirait pas un droit de passage héréditaire.',
      'Even shared ancestry with gatekeepers need not convey hereditary access.',
    ),
  ],
  'bw-133-1-claim-feud': [
    undecided(
      ['volume-0', 83],
      'Le message du massacre et les souvenirs d’Uvôguine ne datent aucun conflit ancestral.',
      'The massacre message and Uvogin’s recollections date no ancestral conflict.',
    ).withObjection(
      'Un message de représailles pourrait viser une offense récente ou servir à détourner les soupçons.',
      'A retaliatory message could concern a recent offense or divert suspicion.',
    ),
  ],
  'bw-133-1-claim-revenge': [
    undecided(
      [83],
      'Uvôguine évoque l’intérêt de Chrollo pour les yeux. Un mobile de vengeance reste à établir.',
      'Uvogin mentions Chrollo’s interest in the eyes. Revenge remains unestablished.',
    ).withObjection(
      'L’intérêt pour les yeux fournit un mobile de collection indépendant de tout contentieux ancestral.',
      'Interest in the eyes provides a collecting motive independent of ancestral grievances.',
    ),
  ],
  'bw-133-1-claim-order': [
    undecided(
      ['volume-0', 83],
      'Ni le récit du massacre ni le souvenir d’Uvôguine ne désignent Pariston comme donneur d’ordre.',
      'Neither the massacre account nor Uvogin’s recollection identifies Pariston as sponsor.',
    ).withObjection(
      'La Brigade aurait pu décider seule du raid, puis un tiers exploiter ses conséquences.',
      'The Troupe could have planned the raid independently and someone else exploited its aftermath.',
    ),
  ],
  'bw-133-1-claim-survivor': [
    undecided(
      ['volume-0'],
      'Le départ de Kurapika précède le massacre. Son absence suffit à expliquer sa survie sans ordre de l’épargner.',
      'Kurapika leaves before the massacre. Absence explains survival without an order to spare him.',
    ).withObjection(
      'Un survivant absent par hasard peut devenir utile après les faits sans avoir été sélectionné avant eux.',
      'An accidentally absent survivor could become useful later without prior selection.',
    ),
  ],
  'bw-133-1-claim-career': [
    undecided(
      ['volume-0'],
      'Le livre nourrit le désir de voyager de Kurapika. Aucune intervention de Pariston n’est montrée.',
      'The book inspires Kurapika to travel. No intervention from Pariston is shown.',
    ).withObjection(
      'Les récits d’aventure et la curiosité de Kurapika suffisent à expliquer sa vocation sans manipulation.',
      'Adventure stories and Kurapika’s curiosity could explain his vocation without manipulation.',
    ),
  ],
  'bw-133-1-claim-meeting': [
    undecided(
      [319, 339],
      'L’absence de scène commune pendant l’élection ne permet pas d’exclure une rencontre antérieure.',
      'No shared election scene can rule out a prior meeting.',
    ).withObjection(
      'Des appels manqués renseignent sur sa disponibilité pendant l’élection, jamais sur tous ses contacts antérieurs.',
      'Missed calls reveal availability during the election, not a complete history of prior contacts.',
    ),
  ],
  'bw-133-1-claim-sarasa': [
    undecided(
      [395, 397],
      'Le passé commun fournit une voie de contact indépendante. Il ne documente pas de démarche ultérieure de Sheila au sujet de Sarasa.',
      'Shared history provides an independent contact route. It documents no later approach by Sheila about Sarasa.',
    ).withObjection(
      'Un passé partagé à l’Étoile Filante peut précéder une rupture durable. Il ne garantit pas une collaboration adulte.',
      'A shared Meteor City childhood can precede a permanent split. It guarantees no adult collaboration.',
    ),
  ],
  'bw-134-1-claim-prince': [
    undecided(
      [349, 401],
      'La participation à l’urne et le soupçon de Longhi n’identifient pas le père de Tserriednich.',
      'Urn participation and Longhi’s suspicion do not identify Tserriednich’s father.',
    ).withObjection(
      'Un prince doué pour le Nen peut être un prodige sans rapport avec le projet généalogique de Beyond.',
      'A gifted prince could be a prodigy unrelated to Beyond’s lineage scheme.',
    ),
  ],
  'bw-134-1-claim-oito': [
    undecided(
      [401],
      'Longhi ne nomme pas Oito parmi les descendants identifiés de Beyond.',
      'Longhi does not name Oito among Beyond’s identified descendants.',
    ).withObjection(
      'Confondre la lignée d’une reine avec celle d’un candidat élargit la piste de Longhi sans justification propre à Oito.',
      'Treating a queen’s ancestry like a candidate’s extends Longhi’s lead without evidence specific to Oito.',
    ),
  ],
  'bw-134-1-claim-final': [
    undecided(
      [401],
      'L’accord avec Longhi donne à Kurapika un intérêt dans le complot sans déterminer son dernier adversaire.',
      'Longhi’s agreement gives Kurapika a stake in the plot without determining his final opponent.',
    ).withObjection(
      'Kurapika pourrait négocier avec Beyond pour neutraliser les malédictions avant d’affronter un autre rival.',
      'Kurapika could negotiate with Beyond to defuse curses before facing a different opponent.',
    ),
  ],
  'bw-135-1-claim-sarasa': [
    undecided(
      [345, 397],
      'Le meurtre de Sarasa et la collection du prince n’identifient aucun fournisseur commun.',
      'Sarasa’s murder and the prince’s collection identify no common supplier.',
    ).withObjection(
      'Un collectionneur peut acheter auprès de plusieurs filières criminelles sans lien entre elles.',
      'A collector may buy from several unrelated criminal suppliers.',
    ),
  ],
  'bw-135-1-claim-eyes': [
    undecided(
      [344, 397],
      'Le détenteur des yeux est connu. Leur passage par les ravisseurs de Sarasa n’est pas documenté.',
      'The eyes’ holder is known. Passage through Sarasa’s abductors is undocumented.',
    ).withObjection(
      'Des objets issus de crimes distincts peuvent converger chez un même revendeur seulement après plusieurs ventes.',
      'Objects from separate crimes could converge at a dealer only after multiple sales.',
    ),
  ],
  'bw-135-1-claim-order': [
    undecided(
      [344, 345],
      'L’acquisition d’objets et les crimes personnels du prince ne datent aucune commande concernant Sarasa ou les Kurta.',
      'Acquisitions and the prince’s own crimes date no commission involving Sarasa or the Kurta.',
    ).withObjection(
      'L’âge du prince au moment du premier crime peut limiter sa capacité de commandement. Acquérir les pièces plus tard serait plus simple.',
      'The prince’s age at the first crime could limit his authority. Acquiring the pieces later would be simpler.',
    ),
  ],
}
