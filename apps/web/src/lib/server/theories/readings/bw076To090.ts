import { supported, undecided, type ReadingIndex } from './model'

export const bw076To090: ReadingIndex = {
  'bw-076-1-claim-answer': [
    undecided(
      [360],
      'La chaîne accompagne les questions sur la succession. Aucune omission volontaire de Shimano n’est démontrée.',
      'The chain accompanies succession questions. No deliberate omission by Shimano is demonstrated.',
    ).withObjection(
      'Une réponse étroite peut correspondre exactement à ce que Shimano savait au moment de la question.',
      'A narrow answer may reflect exactly what Shimano knew when asked.',
    ),
  ],
  'bw-076-1-claim-ties': [
    undecided(
      [369],
      'Plusieurs foyers envoient des domestiques. Aucun code vestimentaire du coupable n’est établi.',
      'Multiple households send servants. No culprit dress code is established.',
    ).withObjection(
      'Un motif commun peut signaler une affectation ou un uniforme plutôt que le sexe de l’opérateur.',
      'A shared pattern can signal a duty or uniform rather than the operator’s sex.',
    ),
  ],
  'bw-077-1-claim-grant': [
    undecided(
      [369],
      'Les domestiques présentes ont des affectations différentes. Aucun éveil commun à l’embauche n’est montré.',
      'Servants present have different assignments. No shared awakening at hiring is shown.',
    ).withObjection(
      'Une formation commune peut expliquer les réflexes semblables des servantes sans partage de Nen.',
      'Shared training could explain similar reflexes among maids without shared Nen.',
    ),
  ],
  'bw-077-1-claim-memory': [
    undecided(
      [370],
      'Loberry cesse de voir la poupée. La disparition visuelle ne démontre pas une amnésie.',
      'Loberry loses sight of the doll. Disappearance does not demonstrate amnesia.',
    ).withObjection(
      'Un hôte passif pourrait se souvenir de tout ce qu’il a vu sans avoir jamais eu conscience d’agir.',
      'A passive host might recall everything seen without ever being aware of acting.',
    ),
  ],
  'bw-078-1-claim-relay': [
    undecided(
      [369],
      'Loberry est une hôte identifiée. Aucun passage du contrôle à une autre servante n’est observé.',
      'Loberry is one identified host. No transfer of control to another maid is observed.',
    ).withObjection(
      'Un seul opérateur pourrait choisir ses hôtes successifs sans coopération entre servantes.',
      'A single operator could select successive hosts without cooperation among maids.',
    ),
  ],
  'bw-078-1-claim-hall': [
    undecided(
      [370, 376],
      'Les victimes sont dans la salle puis aux toilettes. La position du relais reste inconnue.',
      'Victims are in the room then the restroom. Relay position remains unknown.',
    ).withObjection(
      'Un utilisateur mobile à l’intérieur de la suite pourrait couvrir les deux lieux depuis des positions différentes.',
      'A mobile user inside the suite could cover both locations from different positions.',
    ),
  ],
  'bw-079-1-claim-vision': [
    supported(
      [420],
      'Le prince voit Hisoka le tuer puis modifie son déplacement et survit.',
      'The prince sees Hisoka kill him, changes his movement and survives.',
    ).withObjection(
      'Il voit une séquence létale après activation. Une attaque trop rapide pour déclencher le Zetsu échapperait à cette défense.',
      'He sees a lethal sequence after activation. An attack too fast to enter Zetsu could bypass this defense.',
    ),
  ],
  'bw-079-1-claim-gum': [
    undecided(
      [420],
      'Le prince rejoint le pont extérieur. Hisoka ne déploie pas le filet complet imaginé dans le scénario, dont l’efficacité reste inconnue.',
      'The prince reaches the exterior deck. Hisoka does not deploy the proposed full web, leaving its effectiveness untested.',
    ).withObjection(
      'Un filet incomplet laisserait au prince une trajectoire sûre que la vision l’aiderait à découvrir.',
      'An incomplete web could leave a safe path the vision helps him discover.',
    ),
  ],
  'bw-080-1-claim-duel': [
    undecided(
      [377, 406],
      'Le projet de revanche personnelle ne montre pas encore les participants du combat.',
      'The personal revenge plan does not yet reveal who fights.',
    ).withObjection(
      'Les compagnons pourraient intervenir en cours de duel malgré un départ solitaire.',
      'Companions could intervene midway despite a solo start.',
    ),
  ],
  'bw-080-1-claim-escape': [
    undecided(
      [406],
      'Chrollo prévoit la continuité du groupe sans donner d’ordre de repli pendant un duel.',
      'Chrollo plans group continuity without ordering a retreat during a duel.',
    ).withObjection(
      'La dispersion du groupe peut servir à encercler Hisoka plutôt qu’à battre en retraite.',
      'Scattering could help surround Hisoka rather than facilitate retreat.',
    ),
  ],
  'bw-080-1-claim-death': [
    undecided(
      [406],
      'Chrollo envisage sa mort sans que la revanche ait eu lieu.',
      'Chrollo considers death before the rematch has taken place.',
    ).withObjection(
      'Préparer la succession du chef constitue aussi une précaution rationnelle pour un survivant.',
      'Planning for succession is also a rational precaution for a surviving leader.',
    ),
  ],
  'bw-080-1-claim-survival': [
    undecided(
      [420],
      'Hisoka affronte le prince. Cette scène ne révèle pas le résultat de la revanche avec Chrollo.',
      'Hisoka confronts the prince. This scene does not reveal the rematch outcome.',
    ).withObjection(
      'Échapper à un adversaire capable de prévoir dix secondes ne garantit rien face à un piège préparé de longue date.',
      'Escaping an opponent with ten-second foresight guarantees nothing against a long-prepared trap.',
    ),
  ],
  'bw-081-1-claim-persist': [
    undecided(
      [371, 413],
      'Le cercueil de Momozé et la flamme de Halkenburg ne mesurent pas l’aura d’un mort. L’âme de Halkenburg survit.',
      'Momoze’s coffin and Halkenburg’s flame do not measure a dead person’s aura. Halkenburg’s soul survives.',
    ).withObjection(
      'La flamme peut suivre un droit de succession lié à l’âme vivante sans mesurer du Nen post mortem.',
      'The flame could track a living soul’s eligibility without measuring postmortem Nen.',
    ),
  ],
  'bw-081-1-claim-flow': [
    undecided(
      [371],
      'La mise en bière situe le corps sans courant d’aura observable vers la coque.',
      'The burial locates the body without an observable aura current toward the hull.',
    ).withObjection(
      'Un effet local lié à la dépouille n’aurait aucune raison de quitter le cercueil.',
      'A local effect bound to the remains need never leave the coffin.',
    ),
  ],
  'bw-081-1-claim-pool': [
    undecided(
      [371, 413],
      'Les emplacements sont regroupés mais aucune réserve commune croissante n’est mesurée.',
      'Slots are grouped but no growing common reserve is measured.',
    ).withObjection(
      'Des indicateurs reliés à des individus peuvent partager une salle tout en restant indépendants.',
      'Individual indicators can share a room while remaining independent.',
    ),
  ],
  'bw-082-1-claim-timing': [
    undecided(
      [344, 414],
      'La collection est localisée et Woble recherchée. Kurapika n’accède pas aux yeux durant cette alerte.',
      'The collection is located and Woble sought. Kurapika does not reach the eyes during this alert.',
    ).withObjection(
      'Une alerte différée peut concerner un danger déjà écarté au moment de la découverte.',
      'A delayed warning could concern danger already resolved by discovery time.',
    ),
  ],
  'bw-082-1-claim-choice': [
    undecided(
      [414],
      'Il mobilise ses amis pour Woble sans devoir abandonner les yeux à cet instant.',
      'He enlists friends for Woble without having to relinquish the eyes at that moment.',
    ).withObjection(
      'Confier la protection à ses amis pourrait précisément permettre à Kurapika de poursuivre les deux objectifs.',
      'Entrusting protection to friends could let Kurapika pursue both goals.',
    ),
  ],
  'bw-083-1-claim-cost': [
    undecided(
      [369, 380],
      'Kurapika évalue sa perte de vie. Leorio est au secteur médical sans transmission documentée du diagnostic.',
      'Kurapika assesses lost lifespan. Leorio is in the medical sector with no documented disclosure.',
    ).withObjection(
      'Leorio pourrait diagnostiquer un épuisement aigu sans pouvoir mesurer les années sacrifiées.',
      'Leorio could diagnose acute exhaustion without measuring years sacrificed.',
    ),
  ],
  'bw-083-1-claim-plant': [
    undecided(
      [343, 380],
      'La mission médicale de Leorio ne désigne aucune plante destinée à Kurapika.',
      'Leorio’s medical mission names no plant intended for Kurapika.',
    ).withObjection(
      'La mission médicale collective suffit à motiver la traversée indépendamment du sort de Kurapika.',
      'The collective medical assignment suffices to motivate travel regardless of Kurapika’s fate.',
    ),
  ],
  'bw-084-1-claim-survive': [
    supported(
      [420],
      'Après sa vision mortelle au casino, le prince atteint vivant le pont extérieur.',
      'After his lethal casino vision the prince reaches the exterior deck alive.',
    ).withObjection(
      'Atteindre le pont tranche la rencontre du casino seulement. Une poursuite ultérieure constituerait un autre épisode.',
      'Reaching the deck settles only the casino encounter. A later pursuit would be a separate episode.',
    ),
  ],
  'bw-084-1-claim-ritual': [
    undecided(
      [407, 408],
      'Morena décrit son jeu et Contagion. Aucun rite distinct visant le prince n’est identifié.',
      'Morena explains her game and Contagion. No separate rite targeting the prince is identified.',
    ).withObjection(
      'Les règles déjà décrites de Contagion pourraient suffire à produire les effets attribués à un second rite.',
      'Known Contagion rules could produce the effects attributed to a second rite.',
    ),
  ],
  'bw-084-1-claim-bound': [
    undecided(
      [409, 410],
      'Les conditions sont examinées pour Borksen. Leur réalisation par le prince reste inconnue.',
      'Entry conditions are examined for Borksen. Fulfillment by the prince is unknown.',
    ).withObjection(
      'Être une cible rentable pour les recrues ne fait pas du prince un joueur lié par leurs règles.',
      'Being a valuable target for recruits does not make the prince a player bound by their rules.',
    ),
  ],
  'bw-084-1-claim-collapse': [
    undecided(
      [420],
      'Le prince est vivant sur le pont. Aucun effondrement rituel n’a encore tranché son sort.',
      'The prince is alive on deck. No ritual collapse has settled his fate.',
    ).withObjection(
      'Une attaque militaire sur le pont pourrait tuer le prince au même moment pour une cause indépendante.',
      'An independent military attack on deck could kill the prince at the same time.',
    ),
  ],
  'bw-085-1-claim-stop': [
    undecided(
      [359],
      'Les Zodiaques prévoient de poursuivre vers la porte. L’itinéraire reste un projet.',
      'The Zodiacs plan to continue toward the Gate. The itinerary remains a plan.',
    ).withObjection(
      'Le débarquement public pourrait masquer le départ d’un groupe plus restreint vers la vraie destination.',
      'Public disembarkation could conceal a smaller group continuing to the real destination.',
    ),
  ],
  'bw-085-1-claim-finale': [
    undecided(
      [340, 359],
      'L’annonce de l’expédition et le départ ne fixent pas la fin éditoriale du manga.',
      'Expedition announcement and departure set no publication endpoint.',
    ).withObjection(
      'La fin du concours peut clore un arc tout en laissant la quête d’exploration ouverte.',
      'Ending the contest could close one arc while leaving the exploration quest open.',
    ),
  ],
  'bw-086-1-claim-mother': [
    undecided(
      [229],
      'La photo familiale de Kalluto ne donne pas la maternité de Feitan.',
      'Kalluto’s family photograph does not establish Feitan’s mother.',
    ).withObjection(
      'La ressemblance physique peut refléter un choix de dessin récurrent sans lien avec Kikyo.',
      'Physical resemblance could reflect recurring design choices unrelated to Kikyo.',
    ),
  ],
  'bw-086-1-claim-father': [
    undecided(
      [229],
      'L’observation du duel de Feitan ne révèle aucun lien biologique avec Silva.',
      'Watching Feitan’s duel reveals no biological link to Silva.',
    ).withObjection(
      'Une formation comparable d’assassins peut expliquer les réflexes communs sans père partagé.',
      'Similar assassin training could explain shared reflexes without a common father.',
    ),
  ],
  'bw-087-1-claim-price': [
    undecided(
      [406],
      'Le vol est lié à une amélioration du livre. Aucun tribut humain obligatoire n’est énoncé.',
      'The theft concerns a book upgrade. No mandatory human tribute is stated.',
    ).withObjection(
      'La condition de vol pourrait être entièrement satisfaite par la prise d’un objet, même sans pertes humaines.',
      'Taking an object might fully meet the theft condition without casualties.',
    ),
  ],
  'bw-087-1-claim-choice': [
    undecided(
      [406],
      'Chrollo envisage la survie du groupe sans lui. Le choix inverse sous contrainte reste à observer.',
      'Chrollo considers the group surviving him. The reverse choice under pressure remains untested.',
    ).withObjection(
      'Préserver l’Araignée au prix de sa propre mort correspondrait aussi aux précautions de Chrollo.',
      'Preserving the Spider at the cost of his life would also fit Chrollo’s precautions.',
    ),
  ],
  'bw-088-1-claim-cause': [
    undecided(
      [344, 406],
      'Les yeux et les trésors attirent les deux hommes à l’étage royal sans négociation commune.',
      'Eyes and regalia draw both men to the royal tier without joint talks.',
    ).withObjection(
      'La concurrence pour accéder au même étage pourrait en faire des obstacles mutuels.',
      'Competing for access to one tier could make them obstacles to each other.',
    ),
  ],
  'bw-088-1-claim-need': [
    undecided(
      [406],
      'Le plan de vol n’établit aucun rôle irremplaçable pour Kurapika.',
      'The theft plan establishes no indispensable role for Kurapika.',
    ).withObjection(
      'Une capacité volée ou l’aide d’un membre de la Brigade pourrait remplacer le service attendu de Kurapika.',
      'A stolen ability or another Spider might replace Kurapika’s expected contribution.',
    ),
  ],
  'bw-089-1-claim-access': [
    undecided(
      [406],
      'La recherche de Chrollo dans le cortège ne le place pas devant le prince.',
      'Chrollo’s procession search does not place him before the prince.',
    ).withObjection(
      'La recherche des trésors pourrait conduire à un sanctuaire sans passage par les appartements du prince.',
      'The treasure hunt could lead to a sanctuary without entering the prince’s rooms.',
    ),
  ],
  'bw-089-1-claim-duel': [
    undecided(
      [406],
      'Le combat que prépare Chrollo vise Hisoka. Un second duel reste possible.',
      'Chrollo prepares to fight Hisoka. Another duel remains possible.',
    ).withObjection(
      'Même une rencontre pourrait déboucher sur un échange d’informations utile aux deux camps.',
      'Even a meeting could lead to mutually useful intelligence sharing.',
    ),
  ],
  'bw-090-1-claim-host': [
    supported(
      [413, 417],
      'Halkenburg reproduit le geste depuis son hôte puis Balsamilco réussit le contrôle. Un nouveau tir est plausible sans cible confirmée.',
      'Halkenburg repeats the gesture in his host and Balsamilco later passes inspection. A new shot is plausible without a confirmed target.',
    ).withObjection(
      'Un geste de tir et le réveil de l’hôte pourraient coïncider si la première possession expire naturellement.',
      'A firing gesture and the host waking could coincide if the original possession expires naturally.',
    ),
  ],
  'bw-090-1-claim-priority': [
    undecided(
      [404, 417],
      'La priorité au réveil est discutée. Le contrôle ultérieur ne montre pas quelle âme aurait été sélectionnée au second tir.',
      'Waking priority is discussed. The later check cannot identify which soul a second shot selected.',
    ).withObjection(
      'La priorité de réveil peut dépendre de la mort du corps d’origine plutôt que de l’ordre d’arrivée.',
      'Waking priority could depend on the original body’s death rather than arrival order.',
    ),
  ],
  'bw-090-1-claim-rice': [
    undecided(
      [386],
      'La scène devant la 1007 montre Shikaku sous contrôle. Elle ne confirme aucun impact sur Rice.',
      'The scene at 1007 shows controlled Shikaku. No hit on Rice is established.',
    ).withObjection(
      'Le choc de voir le suicide suffit à expliquer la chute de Rice au seuil.',
      'The shock of witnessing suicide could explain Rice collapsing at the door.',
    ),
  ],
  'bw-090-1-claim-relay': [
    undecided(
      [403, 414],
      'Au tribunal, un relais fournit la distance. Rice rapporte une alerte sans transmission de coordonnées observée.',
      'A relay supplies distance at court. Rice reports an alert without an observed coordinate signal.',
    ).withObjection(
      'Signaler un danger à son propre prince correspond au devoir ordinaire de Rice.',
      'Alerting his own prince to danger fits Rice’s ordinary duties.',
    ),
  ],
  'bw-090-1-claim-target': [
    undecided(
      [413, 417],
      'Halkenburg pense viser Benjamin. Le retour de Balsamilco ne montre pas où aboutit la flèche et ne désigne pas Luzurus.',
      'Halkenburg intends to hit Benjamin. Balsamilco’s return reveals neither the point of impact nor Luzurus as a host.',
    ).withObjection(
      'Même si Benjamin était la cible initiale, une déviation vers la 1007 exigerait un mécanisme supplémentaire.',
      'Even with Benjamin as initial target, diversion toward 1007 would require another mechanism.',
    ),
  ],
  'bw-090-1-claim-identity': [
    undecided(
      [414, 417],
      'L’ordre inhabituel de Luzurus ne livre aucun souvenir exclusif de Halkenburg.',
      'Luzurus’s unusual order reveals no memory exclusive to Halkenburg.',
    ).withObjection(
      'Un partisan partageant les objectifs de Halkenburg pourrait donner les mêmes ordres.',
      'A follower sharing Halkenburg’s goals could issue the same orders.',
    ),
  ],
  'bw-090-1-claim-guard': [
    undecided(
      [382, 414],
      'Le précédent de Sumidori rend un garde possible, sans identifier celui qui parlerait en 1007.',
      'Sumidori’s precedent allows a guard without identifying one speaking in 1007.',
    ).withObjection(
      'Le prince lui-même pourrait changer de tactique sous la pression de la loi martiale.',
      'The prince himself might change tactics under martial law pressure.',
    ),
  ],
  'bw-090-1-claim-diversion': [
    undecided(
      [414, 415],
      'Les violences en 1007 expliquent le désordre sans établir un rendez-vous avec la mafia.',
      'Violence in 1007 explains disorder without establishing a mafia rendezvous.',
    ).withObjection(
      'Une évacuation improvisée après l’attaque expliquerait aussi sa disparition sans diversion préparée.',
      'A hurried evacuation after the attack could explain his absence without a staged diversion.',
    ),
  ],
}
