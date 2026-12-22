import { contradicted, supported, undecided, type ReadingIndex } from './model'

export const bw016To030: ReadingIndex = {
  'bw-016-1-claim-toys': [
    undecided(
      [362],
      'Les bêtes parasitaires existent mais aucune règle ne permet d’identifier les jouets au berceau.',
      'Parasitic beasts exist but no rule identifies the crib toys.',
    ).withObjection(
      'Un mobile de berceau peut bouger sous un courant d’air et rester visible sans Nen.',
      'A crib mobile can move in a draft and remain visible without Nen.',
    ),
  ],
  'bw-016-1-claim-crib': [
    undecided(
      [366],
      'Le tour des chambres ne fournit aucune identification de Woble chez Unma.',
      'The suite survey gives no identification of Woble with Unma.',
    ).withObjection(
      'Le matériel de puériculture peut servir à un autre enfant de la maison royale.',
      'Nursery equipment could serve another royal child.',
    ),
    undecided(
      [412],
      'Oito confie Woble à sa sœur et ignore sa position actuelle. La piste d’Unma reste ouverte.',
      'Oito entrusts Woble to her sister and lacks her current location. Unma remains an open lead.',
    ).withObjection(
      'La sœur d’Oito peut avoir conservé la garde du bébé sans le remettre à Unma.',
      'Oito’s sister could have kept the baby without handing her to Unma.',
    ),
  ],
  'bw-016-1-claim-agreement': [
    undecided(
      [366],
      'Les scènes séparées des foyers royaux ne documentent aucun accord d’échange.',
      'Separate royal household scenes document no swap agreement.',
    ).withObjection(
      'Deux camps qui cherchent séparément à protéger des enfants peuvent agir de concert en apparence.',
      'Two camps separately protecting children can appear coordinated.',
    ),
    undecided(
      [412],
      'L’échange décrit par Oito implique sa sœur. Halkenburg et Unma n’y sont pas identifiés comme organisateurs.',
      'Oito describes a swap with her sister. Neither Halkenburg nor Unma is identified as organizer.',
    ).withObjection(
      'Oito et sa sœur disposent déjà des deux enfants nécessaires à la substitution.',
      'Oito and her sister already have both children needed for the switch.',
    ),
  ],
  'bw-017-1-claim-count': [
    undecided(
      [371, 412],
      'Compter les cercueils ne résout pas la validité de l’entrée de Woble, désormais contestée.',
      'Counting coffins cannot settle Woble’s disputed eligibility.',
    ).withObjection(
      'Un cercueil réservé au roi ou laissé vide par précaution ferait tomber le calcul de quinze.',
      'A coffin reserved for the king or kept spare would invalidate the count of fifteen.',
    ),
  ],
  'bw-017-1-claim-oito': [
    undecided(
      [349, 412],
      'Oito décrit les étapes divisées entre les deux enfants sans participation personnelle à l’urne établie.',
      'Oito describes steps divided between two babies without establishing her own entry.',
    ).withObjection(
      'Les pouvoirs observés autour d’Oito peuvent provenir d’un tiers sans qu’elle ait accompli le rite.',
      'Powers seen around Oito could come from someone else without her undergoing the rite.',
    ),
  ],
  'bw-018-1-claim-head': [
    undecided(
      [344, 345],
      'Les yeux sont localisés chez le prince. Le nom de la victime décapitée reste absent.',
      'The eyes are traced to the prince. The severed head remains unnamed.',
    ).withObjection(
      'La collection rassemble plusieurs victimes. La proximité des yeux ne garantit pas une origine commune.',
      'The collection has multiple victims. Proximity to the eyes cannot guarantee common origin.',
    ),
  ],
  'bw-018-1-claim-order': [
    undecided(
      [344],
      'Posséder les yeux après les faits ne date pas leur commande.',
      'Possession after the killings cannot date the order.',
    ).withObjection(
      'Un achat auprès de revendeurs après le massacre produirait la même collection.',
      'Buying from resellers after the massacre would produce the same collection.',
    ),
  ],
  'bw-019-1-claim-phone': [
    undecided(
      [395, 397],
      'Le passé commun explique que Sheila connaisse le groupe. Il ne révèle aucun suivi téléphonique du village.',
      'Shared history explains Sheila knowing the group. It shows no phone tracking to the village.',
    ).withObjection(
      'Un contact direct avec une amie d’enfance aurait pu fournir un itinéraire sans géolocalisation.',
      'Direct contact with a childhood friend could supply directions without tracking.',
    ),
  ],
  'bw-019-1-claim-return': [
    undecided(
      [397],
      'Le retour en arrière concerne Sarasa et ne place pas Sheila sur les lieux après le massacre kurta.',
      'The flashback concerns Sarasa and does not place Sheila at the Kurta site after the massacre.',
    ).withObjection(
      'Les auteurs de l’attaque auraient pu emporter les restes dès leur départ.',
      'The attackers could have taken the remains when they left.',
    ),
  ],
  'bw-019-1-claim-delivery': [
    undecided(
      [344, 345],
      'La collection montre un destinataire final possible sans retracer les intermédiaires.',
      'The collection suggests an end recipient without tracing intermediaries.',
    ).withObjection(
      'Un marché de revente permettrait plusieurs intermédiaires sans passage par Sheila.',
      'A resale market could involve multiple intermediaries without Sheila.',
    ),
  ],
  'bw-020-1-claim-recruit': [
    undecided(
      [395, 408],
      'Entre Sheila enfant et les recrues de Morena, aucune continuité d’identité n’est établie.',
      'No identity link connects childhood Sheila to Morena’s recruits.',
    ).withObjection(
      'Une recrue ressemblante peut être une inconnue. Une infiltration supposerait aussi de franchir la sélection de Morena.',
      'A similar recruit could be unrelated. Infiltration would also require passing Morena’s selection.',
    ),
  ],
  'bw-020-1-claim-report': [
    undecided(
      [397, 406],
      'Le projet de Chrollo et sa recherche au téléphone ne révèlent aucun rapport envoyé par Sheila.',
      'Chrollo’s plans and phone search disclose no report from Sheila.',
    ).withObjection(
      'La recherche personnelle de Chrollo pourrait traduire un manque de renseignements internes.',
      'Chrollo’s personal search could reflect a lack of inside intelligence.',
    ),
  ],
  'bw-021-1-claim-selection': [
    undecided(
      [345],
      'Le prince choisit des victimes pour ses œuvres. Le potentiel de Nen comme critère reste inconnu.',
      'The prince selects victims for his art. Nen potential as a criterion remains unknown.',
    ).withObjection(
      'Le prince pourrait rechercher la rareté esthétique des corps indépendamment du potentiel des victimes.',
      'The prince may value aesthetic rarity regardless of victims’ potential.',
    ),
  ],
  'bw-021-1-claim-pairo': [
    undecided(
      [344],
      'La possession des yeux ne documente aucun choix de Pairo avant sa mort.',
      'Possession of the eyes documents no choice of Pairo during his lifetime.',
    ).withObjection(
      'La pièce centrale peut avoir été choisie au moment de l’exposition, après acquisition du lot.',
      'The centerpiece could have been selected during display after buying the lot.',
    ),
  ],
  'bw-022-1-claim-pact': [
    undecided(
      [357, 366],
      'La chasse réciproque entre Hisoka et la Brigade ne fait apparaître aucun accord avec Kurapika pour ce duel.',
      'The mutual hunt between Hisoka and the Troupe shows no agreement with Kurapika for this fight.',
    ).withObjection(
      'Les deux hommes peuvent viser Chrollo indépendamment avec des priorités incompatibles.',
      'Both men could target Chrollo independently with incompatible priorities.',
    ),
  ],
  'bw-022-1-claim-fight': [
    undecided(
      [405, 406],
      'Hisoka est au casino et Chrollo cherche une cible dans le cortège. Aucun combat à quatre n’est réuni.',
      'Hisoka is in the casino and Chrollo searches the procession. No four-way fight comes together.',
    ).withObjection(
      'Les itinéraires vers les trésors et vers Hisoka peuvent diverger même au même étage.',
      'Routes to the regalia and to Hisoka can diverge even on one tier.',
    ),
    undecided(
      [420],
      'Hisoka croise le prince au casino sans les deux autres combattants. Une réunion ultérieure reste possible.',
      'Hisoka meets the prince without the other two fighters. A later meeting remains possible.',
    ).withObjection(
      'Une confrontation isolée suivie d’une fuite peut terminer le face-à-face avant que les autres arrivent.',
      'A single encounter followed by escape could end the confrontation before others arrive.',
    ),
  ],
  'bw-023-1-claim-intent': [
    undecided(
      [368, 369],
      'Le coût est réel et chiffré. Il ne révèle pas l’intention narrative de Togashi.',
      'The cost is real and quantified. It cannot reveal Togashi’s narrative intent.',
    ).withObjection(
      'Les avertissements peuvent préparer un sacrifice réel ou une incapacité durable plutôt qu’une surprise.',
      'The warnings could prepare a real sacrifice or lasting disability instead of a twist.',
    ),
  ],
  'bw-023-1-claim-survival': [
    undecided(
      [414],
      'Kurapika agit encore à bord. La traversée reste en cours.',
      'Kurapika is active aboard. The crossing is ongoing.',
    ).withObjection(
      'Déléguer la protection de Woble peut aussi préparer une mission dont Kurapika ne reviendra pas.',
      'Delegating Woble’s protection could prepare for a mission Kurapika will not survive.',
    ),
  ],
  'bw-024-1-claim-mask': [
    undecided(
      [351, 352],
      'Chrollo change d’apparence en combat. Les conditions pour copier spécifiquement Hisoka à bord restent inconnues.',
      'Chrollo changes appearance in battle. Conditions to copy Hisoka specifically aboard remain unknown.',
    ).withObjection(
      'Une apparence empruntée ne reproduit pas forcément la voix, les réflexes ou l’aura de Hisoka.',
      'A borrowed face need not reproduce Hisoka’s voice, reflexes or aura.',
    ),
  ],
  'bw-024-1-claim-sighting': [
    undecided(
      [392],
      'Lynch démasque un imposteur sans permettre encore de le nommer.',
      'Lynch exposes an impostor whose identity remains unclear.',
    ).withObjection(
      'Un autre métamorphe pourrait suivre les consignes de Chrollo et en imiter les manières.',
      'Another shapeshifter could follow Chrollo’s instructions and mimic his manners.',
    ),
    contradicted(
      [392, 405],
      'Le récit attribue le déguisement de l’étage 3 à Bonolenov sur ordre de Chrollo.',
      'The Tier 3 disguise is attributed to Bonolenov acting on Chrollo’s orders.',
    ).withObjection(
      'Chrollo peut avoir conçu la diversion. Cela explique les gestes qui le rappellent sans faire de lui le porteur du masque.',
      'Chrollo could have designed the diversion. That explains familiar gestures without making him the impersonator.',
    ),
  ],
  'bw-025-1-claim-security': [
    undecided(
      [406],
      'Chrollo veut voler un pouvoir, mais la recherche téléphonique ne précise pas le profil de sécurité visé.',
      'Chrollo seeks to steal a power, but the phone search reveals no specific security profile.',
    ).withObjection(
      'Le pouvoir recherché pourrait servir au duel avec Hisoka plutôt qu’à contourner la sécurité.',
      'The desired ability could serve the duel with Hisoka rather than bypass security.',
    ),
  ],
  'bw-025-1-claim-ally': [
    undecided(
      [406],
      'Le second appel donne une indication de portée sans nom ni allégeance.',
      'The second call indicates range without a name or allegiance.',
    ).withObjection(
      'Le même intérêt pour les trésors pourrait attirer un voleur indépendant.',
      'The same treasures could attract an independent thief.',
    ),
  ],
  'bw-026-1-claim-paper': [
    undecided(
      [380],
      'Le plan situe Kalluto à un poste d’observation sans cartographier son papier sur cinq étages.',
      'The cutaway locates Kalluto at a lookout without mapping paper across five tiers.',
    ).withObjection(
      'Une surveillance limitée aux passages obligés donnerait une vue des déplacements sans couvrir cinq étages.',
      'Monitoring bottlenecks could reveal travel patterns without covering five tiers.',
    ),
  ],
  'bw-026-1-claim-needles': [
    undecided(
      [380],
      'Le poste d’Illumi ne prouve aucune implantation d’aiguille aux passages.',
      'Illumi’s location establishes no needles at crossings.',
    ).withObjection(
      'Observer un poste suffit pour relever les passages sans manipuler ses gardes.',
      'Watching a checkpoint suffices to track crossings without manipulating guards.',
    ),
  ],
  'bw-027-1-claim-succession': [
    supported(
      [377, 406],
      'La répartition autonome des équipes et la réflexion de Chrollo sur sa disparition appuient la continuité du groupe.',
      'Independent teams and Chrollo considering his own loss support group continuity.',
    ).withObjection(
      'Des équipes autonomes peuvent survivre quelque temps sans procédure de remplacement du chef.',
      'Autonomous teams could survive temporarily without a leadership succession procedure.',
    ),
  ],
  'bw-027-1-claim-grief': [
    undecided(
      [397],
      'La mort de Sarasa motive la formation du groupe. Elle ne date pas sa règle de succession.',
      'Sarasa’s death motivates the group’s formation. It does not date its succession rule.',
    ).withObjection(
      'Une règle de continuité pourrait relever de la prudence opérationnelle plutôt que du deuil.',
      'A continuity rule could reflect operational prudence rather than grief.',
    ),
  ],
  'bw-028-1-claim-edit': [
    undecided(
      [408, 410],
      'Borksen rejoint le jeu au niveau zéro. Son futur pouvoir personnel reste inconnu.',
      'Borksen joins at level zero. Her future individual ability remains unknown.',
    ).withObjection(
      'La spécialisation permet des effets singuliers, y compris un pouvoir sans effet sur autrui.',
      'Specialization permits unusual effects including powers that never modify others.',
    ),
  ],
  'bw-028-1-claim-recruit': [
    undecided(
      [409, 410],
      'Morena applique encore ses conditions à Borksen. Aucun recrutement selon de nouvelles règles n’est observé.',
      'Morena still applies her conditions to Borksen. No recruitment under revised rules is observed.',
    ).withObjection(
      'Une dérogation négociée pour une seule recrue ne changerait pas la règle générale.',
      'A negotiated exception for one recruit would leave the general rule intact.',
    ),
  ],
  'bw-029-1-claim-limit': [
    supported(
      [378, 408],
      'Au niveau 100, un nouveau foyer peut créer son propre groupe. Le plafond collectif est donc dépassable, celui de chaque foyer subsiste.',
      'At level 100 a new carrier can start a group. Total reach can exceed one group’s cap, which still applies locally.',
    ).withObjection(
      'Multiplier les foyers n’abolit ni la limite locale ni le temps nécessaire pour atteindre le niveau 100.',
      'Multiplying groups removes neither the local cap nor the time needed to reach level 100.',
    ),
  ],
  'bw-029-1-claim-universal': [
    undecided(
      [378, 410],
      'Les règles actuelles exigent l’infection avant de gagner des points. La modification mondiale envisagée au niveau 100 reste à tester.',
      'Current rules require infection before earning points. A proposed global change at level 100 remains untested.',
    ).withObjection(
      'Une propagation mondiale pourrait encore exiger une infection individuelle avant chaque éveil.',
      'Even global spread could still require individual infection before awakening.',
    ),
  ],
  'bw-030-1-claim-kakin': [
    undecided(
      [408, 410],
      'La destruction de Kakin est le projet de Morena. L’adhésion de Borksen ne suffit pas à lui attribuer un effet politique.',
      'Destroying Kakin is Morena’s aim. Joining alone gives Borksen no demonstrated political impact.',
    ).withObjection(
      'Borksen pourrait exploiter son accès au groupe pour prévenir son unité et limiter les dégâts.',
      'Borksen could use insider access to warn her unit and limit damage.',
    ),
  ],
  'bw-030-1-claim-wreck': [
    undecided(
      [359, 410],
      'Le navire a appareillé. Le jeu de Borksen ne montre aucune action sur la coque.',
      'The ship has sailed. Borksen’s game shows no action on the hull.',
    ).withObjection(
      'Un effondrement politique à bord peut laisser la coque entièrement intacte.',
      'Political collapse aboard can leave the hull intact.',
    ),
  ],
}
