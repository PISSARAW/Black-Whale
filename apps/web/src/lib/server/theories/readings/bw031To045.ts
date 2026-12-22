import { contradicted, undecided, type ReadingIndex } from './model'

export const bw031To045: ReadingIndex = {
  'bw-031-1-claim-hand': [
    undecided(
      [373, 404],
      'L’héritage suit la mort de Musse. La conscience transférée de Balsamilco pose un cas différent.',
      'Inheritance follows Musse’s death. Balsamilco’s displaced consciousness presents a different case.',
    ).withObjection(
      'Une âme toujours vivante dans un autre corps pourrait empêcher tout héritage malgré l’échange.',
      'A soul still alive in another body could prevent inheritance despite a swap.',
    ),
    undecided(
      [413, 417],
      'Balsamilco réussit le contrôle après l’échange. Aucune modification de la main de Benjamin ne lui est attribuée.',
      'Balsamilco passes inspection after the swap. No change in Benjamin’s hand is attributed to him.',
    ).withObjection(
      'Une absence de signe serait compatible avec deux cas, un soldat intact ou une âme déplacée encore vivante.',
      'No sign would fit both an untouched soldier and a displaced but living soul.',
    ),
  ],
  'bw-031-1-claim-deduction': [
    undecided(
      [404],
      'Le lecteur connaît l’échange. Benjamin n’a pas encore livré son raisonnement.',
      'The reader knows of the swap. Benjamin has yet to explain his reasoning.',
    ).withObjection(
      'Un comportement inhabituel du soldat pourrait suffire à éveiller les soupçons du prince.',
      'Unusual behavior by the soldier alone could arouse suspicion.',
    ),
    contradicted(
      [413],
      'Benjamin déduit l’échange de la secousse et des cas de Shikaku et Vict. Le raisonnement montré ne passe pas par un héritage dans sa paume.',
      'Benjamin deduces the swap from the rumbling and the cases of Shikaku and Vict. His stated reasoning bypasses palm inheritance.',
    ).withObjection(
      'Une vérification silencieuse de la paume reste concevable, mais le raisonnement explicite suffit déjà à expliquer sa conclusion.',
      'A silent palm check is conceivable, but the explicit reasoning already explains his conclusion.',
    ),
  ],
  'bw-032-1-claim-window': [
    undecided(
      [403, 404],
      'Les partisans coordonnent le tir du tribunal. Aucun décès collectif n’est daté pendant le trajet.',
      'Supporters coordinate the courthouse shot. No mass death is timed to the arrow’s flight.',
    ).withObjection(
      'Une sélection aléatoire peut tomber sur Halkenburg sans imposer un sacrifice collectif minuté.',
      'Random selection can pick Halkenburg without a timed collective sacrifice.',
    ),
  ],
  'bw-032-1-claim-pool': [
    undecided(
      [382, 404],
      'Le résultat du transfert identifie une âme sélectionnée sans dater le tirage.',
      'The transfer identifies a selected soul without timing the draw.',
    ).withObjection(
      'La liste pourrait être figée dès la mise en commun de l’aura avant le départ de la flèche.',
      'The pool could lock when aura is combined before release.',
    ),
  ],
  'bw-032-1-claim-alone': [
    undecided(
      [413, 414],
      'Les gardes se préparent à entrer. Leur poste extérieur ne recense pas toutes les présences intérieures.',
      'Guards prepare to enter. Their outside post cannot enumerate everyone inside.',
    ).withObjection(
      'Des alliés non détectés ou éloignés de la porte pourraient rester dans la chambre.',
      'Undetected allies or people away from the door could remain inside.',
    ),
    undecided(
      [417],
      'Les soldats trouvent un seul corps décrit, celui de Balsamilco. Ils ne situent pas l’âme de Halkenburg au moment du tir.',
      'Soldiers find one reported body, Balsamilco’s. They cannot place Halkenburg’s soul at the shot.',
    ).withObjection(
      'Les soutiens peuvent partir entre le tir et l’entrée des soldats.',
      'Supporters can leave between the shot and the soldiers’ entry.',
    ),
  ],
  'bw-033-1-claim-wang': [
    undecided(
      [380, 400],
      'Wang traite avec la Brigade et Fugetsu passe sous protection. Leurs trajets ne montrent pas de rencontre.',
      'Wang deals with the Troupe and Fugetsu enters protection. Their routes show no meeting.',
    ).withObjection(
      'Le passage par un même étage à des heures différentes suffit à créer un faux rapprochement.',
      'Passing through one tier at different times can create a false overlap.',
    ),
  ],
  'bw-033-1-claim-effect': [
    undecided(
      [400],
      'Le déclin de Fugetsu est visible sans signature attribuable à Wang.',
      'Fugetsu’s decline is visible without an identifiable signature from Wang.',
    ).withObjection(
      'L’épuisement lié aux trajets de Fugetsu pourrait imiter une attaque extérieure.',
      'Exhaustion from Fugetsu’s travels could mimic an outside attack.',
    ),
  ],
  'bw-034-1-claim-range': [
    undecided(
      [401],
      'Longhi relie l’activation à une mort mais ne mesure pas la portée du sort.',
      'Longhi links activation to death without measuring range.',
    ).withObjection(
      'La mort pourrait ne servir que de déclencheur après un contact préalable obligatoire.',
      'Death might only trigger a curse after mandatory prior contact.',
    ),
  ],
  'bw-034-1-claim-death': [
    undecided(
      [400, 401],
      'La dégradation de Fugetsu ne s’accompagne d’aucun décès identifié comme son déclencheur.',
      'No death is identified as the trigger of Fugetsu’s decline.',
    ).withObjection(
      'Un autre sort ou une dépense excessive d’aura expliquerait le déclin sans décès associé.',
      'Another curse or excessive aura use could explain decline without an associated death.',
    ),
  ],
  'bw-035-1-claim-access': [
    undecided(
      [400, 402],
      'Les symptômes précèdent le passage documenté en 1007. Une visite clandestine antérieure reste possible.',
      'Symptoms precede the documented visit to 1007. A prior secret visit remains possible.',
    ).withObjection(
      'La visite connue pourrait être une conséquence de sa recherche d’aide, postérieure au mal.',
      'The known visit could result from seeking help after illness began.',
    ),
  ],
  'bw-035-1-claim-trigger': [
    undecided(
      [375, 400],
      'Le piège exige un désir satisfait. Aucun appât consommé par Fugetsu n’est identifié.',
      'The trap requires a fulfilled desire. No lure taken by Fugetsu is identified.',
    ).withObjection(
      'Un désir réalisé par la propre capacité de Fugetsu pourrait ressembler à l’appât attendu.',
      'A wish fulfilled by Fugetsu’s own ability could resemble the expected bait.',
    ),
  ],
  'bw-036-1-claim-gap': [
    undecided(
      [381, 400],
      'Yushohi surveille depuis la 1011. Aucune brèche datée ne le relie au déclin.',
      'Yushohi monitors from 1011. No timed breach links him to the decline.',
    ).withObjection(
      'Un poste proche peut permettre d’observer la princesse sans jamais l’approcher seule.',
      'A nearby post may permit observation without ever reaching the princess alone.',
    ),
  ],
  'bw-036-1-claim-method': [
    undecided(
      [382, 400],
      'La mort rapide de Sale-Sale contraste avec le déclin progressif de Fugetsu. La dose reste inconnue.',
      'Sale-Sale dies quickly while Fugetsu declines gradually. Dose remains unknown.',
    ).withObjection(
      'Une atteinte durable de l’aura rendrait mieux compte de la progression lente qu’un assassinat immédiat.',
      'Sustained aura damage would better explain the slow progression than an immediate assassination.',
    ),
  ],
  'bw-037-1-claim-orders': [
    undecided(
      [389],
      'Les attributions des Sans-grades ne donnent pas le signal d’exécution.',
      'The Have-Nots’ assignments give no execution signal.',
    ).withObjection(
      'Un agent déjà affecté pourrait agir de sa propre initiative à une occasion favorable.',
      'An assigned agent could seize an opportunity without fresh orders.',
    ),
  ],
  'bw-037-1-claim-caster': [
    undecided(
      [389, 400],
      'Une cible assignée et des symptômes ne démontrent pas le sacrifice de Meshush.',
      'An assignment and symptoms do not demonstrate a sacrifice by Meshush.',
    ).withObjection(
      'La dégradation de Fugetsu pourrait précéder le sacrifice requis et avoir une autre cause.',
      'Fugetsu’s decline could precede the required sacrifice and have another cause.',
    ),
  ],
  'bw-038-1-claim-room': [
    undecided(
      [380, 400],
      'La sortie au troisième étage n’identifie aucune pièce contaminée.',
      'The Tier 3 exit identifies no contaminated room.',
    ).withObjection(
      'Un effet attaché à Fugetsu la suivrait de pièce en pièce sans contaminer les autres visiteurs.',
      'An effect attached to Fugetsu could follow her between rooms without harming other visitors.',
    ),
  ],
  'bw-038-1-claim-visit': [
    undecided(
      [374, 380],
      'Les portes permettent des trajets secrets. Aucune destination maudite n’est reconnue.',
      'Doors allow secret trips. No cursed destination is identified.',
    ).withObjection(
      'Une perte de contrôle des portes pourrait être un symptôme précoce plutôt que la cause du mal.',
      'Loss of control over doors could be an early symptom rather than the cause.',
    ),
  ],
  'bw-039-1-claim-doubt': [
    undecided(
      [385],
      'La menace de la bête ne distingue pas les mensonges crus de ceux que le prince détecte.',
      'The beast’s warning does not distinguish believed lies from detected ones.',
    ).withObjection(
      'La gardienne pourrait juger l’intention du locuteur indépendamment de ce que croit le prince.',
      'The guardian could judge the speaker’s intent independently of the prince’s belief.',
    ),
  ],
  'bw-039-1-claim-truth': [
    undecided(
      [385],
      'La sanction vise le mensonge. Une vérité contestée ne sert pas de témoin dans cet essai.',
      'The penalty addresses lying. No disputed truth serves as a control here.',
    ).withObjection(
      'La bête pourrait réagir à la méfiance du prince même si la réponse contestée est vraie.',
      'The beast could react to the prince’s distrust even when the disputed answer is true.',
    ),
  ],
  'bw-040-1-claim-conversion': [
    undecided(
      [385],
      'La menace de déshumanisation ne décrit aucun transfert de pouvoir.',
      'The threat of losing humanity describes no power transfer.',
    ).withObjection(
      'Une menace de transformation peut servir à obtenir la soumission sans créer de capacité utilisable.',
      'Threatened transformation could enforce compliance without creating a usable ability.',
    ),
  ],
  'bw-040-1-claim-second': [
    undecided(
      [384, 385],
      'L’apparition pendant l’entraînement ne livre pas l’identité d’une ancienne victime.',
      'The training apparition reveals no former victim’s identity.',
    ).withObjection(
      'L’apprentissage intensif du prince pourrait éveiller sa propre créature au même moment.',
      'Intensive training could awaken a creature of the prince’s own at the same time.',
    ),
  ],
  'bw-041-1-claim-lie': [
    undecided(
      [385],
      'La menace du prochain mensonge ne prédit pas la réponse de Theta.',
      'The warning about another lie cannot predict Theta’s answer.',
    ).withObjection(
      'Avertie du risque, Theta peut désormais garder le silence ou répondre littéralement.',
      'Aware of the risk, Theta can remain silent or answer literally.',
    ),
    undecided(
      [385, 418, 420],
      'La réaction de Theta près du cercueil reste ambiguë. Aucun nouveau mensonge n’est établi dans la fenêtre annoncée.',
      'Theta’s response near the coffin remains ambiguous. No new lie is established in the forecast window.',
    ).withObjection(
      'Une réaction au cercueil n’est pas une déclaration. Supposer un mensonge hors champ rendrait le délai impossible à tester.',
      'Reacting to a coffin is not a statement. Assuming an off-panel lie would make the deadline untestable.',
    ),
  ],
  'bw-041-1-claim-change': [
    undecided(
      [385],
      'La bête annonce une transformation conditionnelle. Theta porte une marque, sans transformation constatée.',
      'The beast threatens conditional transformation. Theta bears a mark with no observed transformation.',
    ).withObjection(
      'La perte d’humanité pourrait désigner la privation du libre arbitre sans mutation physique.',
      'Loss of humanity could mean loss of agency without physical mutation.',
    ),
  ],
  'bw-042-1-claim-failure': [
    undecided(
      [359],
      'Le départ donne un itinéraire sans panne de propulsion constatée.',
      'Departure establishes a route with no propulsion failure observed.',
    ).withObjection(
      'Un arrêt volontaire lié au parcours aurait le même aspect qu’une immobilisation mécanique.',
      'A scheduled stop could look like mechanical immobilization.',
    ),
    undecided(
      [419],
      'L’armée rétracte les ponts volontairement. Cette immobilisation locale ne révèle pas de panne moteur.',
      'The army deliberately retracts bridges. Local restrictions reveal no engine failure.',
    ).withObjection(
      'La fermeture des accès réduit les déplacements des passagers même si la propulsion fonctionne normalement.',
      'Closing access restricts passengers even with fully functional engines.',
    ),
  ],
  'bw-042-1-claim-sinking': [
    undecided(
      [359],
      'La durée prévue de la traversée ne fixe pas le sort du navire.',
      'The planned crossing time does not determine the ship’s fate.',
    ).withObjection(
      'Un incident local peut imposer une évacuation partielle sans compromettre la flottabilité générale.',
      'Local damage could force partial evacuation without threatening overall buoyancy.',
    ),
  ],
  'bw-042-1-claim-beyond': [
    undecided(
      [341, 359],
      'Beyond se livre avant le départ. Aucun sauvetage après naufrage n’est montré.',
      'Beyond surrenders before departure. No rescue after shipwreck is shown.',
    ).withObjection(
      'Une cellule sous surveillance peut transformer une position protégée en piège si les gardiens fuient.',
      'A guarded cell could become a trap if the guards flee.',
    ),
  ],
  'bw-042-1-claim-king': [
    undecided(
      [348, 371],
      'Le rite prévoit un vainqueur. Son identité et son sort en mer restent ouverts.',
      'The ritual anticipates a winner. Identity and fate at sea remain open.',
    ).withObjection(
      'Le rite peut sélectionner un monarque sans assurer sa sécurité après l’élection.',
      'A ritual may select a ruler without securing their safety afterward.',
    ),
  ],
  'bw-042-1-claim-hisoka': [
    undecided(
      [405],
      'La présence de Hisoka au casino précède tout naufrage supposé.',
      'Hisoka’s casino appearance precedes any proposed shipwreck.',
    ).withObjection(
      'Sa position privilégiée peut attirer des adversaires et lui faire manquer une évacuation.',
      'His privileged position could draw opponents and cost him an evacuation opportunity.',
    ),
  ],
  'bw-042-1-claim-kurapika': [
    undecided(
      [369],
      'Le réveil après Emperor Time ne dit rien de ses chances lors d’une évacuation.',
      'Recovery from Emperor Time says nothing about surviving evacuation.',
    ).withObjection(
      'Un nouvel évanouissement prolongé le rendrait dépendant de secours disponibles à temps.',
      'Another long blackout would leave him dependent on timely rescue.',
    ),
  ],
  'bw-043-1-claim-sacrifice': [
    undecided(
      [359, 371],
      'La chambre funéraire accueille une princesse. Aucun flux depuis les passagers n’est établi.',
      'The burial chamber receives a princess. No flow from passengers is established.',
    ).withObjection(
      'Un grand nombre de passagers peut servir à légitimer une expédition nationale même si seuls les princes alimentent le rite.',
      'A large passenger population could legitimize a national voyage even if only princes power the rite.',
    ),
  ],
  'bw-043-1-claim-yacht': [
    undecided(
      [380],
      'La coupe distingue les étages sans montrer de navigation autonome du yacht.',
      'The cutaway distinguishes tiers without showing independent yacht navigation.',
    ).withObjection(
      'Une forme de yacht ne garantit ni moteur autonome ni système de mise à l’eau en pleine mer.',
      'A yacht silhouette guarantees neither independent engines nor a launch system at sea.',
    ),
  ],
  'bw-044-1-claim-upper': [
    undecided(
      [380],
      'La structure supérieure distincte ne prouve pas sa future submersion.',
      'A distinct upper structure does not predict its sinking.',
    ).withObjection(
      'La destruction de locaux supérieurs pourrait être confondue avec le naufrage d’une unité détachable.',
      'Destruction of upper rooms could be mistaken for a detachable vessel sinking.',
    ),
  ],
  'bw-044-1-claim-lower': [
    undecided(
      [380],
      'La coupe ne mesure pas la flottabilité après séparation.',
      'The cutaway cannot measure buoyancy after separation.',
    ).withObjection(
      'Une rupture au raccord pourrait ouvrir la coque inférieure et compromettre les deux structures.',
      'Failure at the joint could breach the lower hull and endanger both structures.',
    ),
  ],
  'bw-045-1-claim-bodies': [
    undecided(
      [371, 413],
      'Momozé occupe un emplacement. La flamme de Halkenburg suit son âme, ce qui laisse incertain le rôle obligatoire du corps.',
      'Momoze occupies a slot. Halkenburg’s flame follows his soul, leaving the body requirement unclear.',
    ).withObjection(
      'Un emplacement pourrait enregistrer l’état d’une âme même en l’absence de dépouille.',
      'A slot could register a soul’s state even without remains.',
    ),
  ],
  'bw-045-1-claim-veto': [
    undecided(
      [413],
      'Les droits de Halkenburg subsistent. La cérémonie finale n’a pas testé un emplacement manquant.',
      'Halkenburg retains his rights. The final ceremony has not tested a missing occupant.',
    ).withObjection(
      'Un emplacement inactif peut suspendre les droits d’un seul participant tout en laissant le rite continuer.',
      'One inactive slot could suspend a single entrant’s rights while allowing the rite to proceed.',
    ),
  ],
}
