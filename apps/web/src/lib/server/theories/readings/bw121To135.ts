import { undecided, type ReadingIndex } from './model'
import { bw132To135 } from './bw132To135'

export const bw121To135: ReadingIndex = {
  'bw-121-1-claim-bait': [
    undecided(
      [340],
      'L’annonce s’adresse au public sans instruction ciblant la Brigade.',
      'The public announcement gives no instruction aimed at the Troupe.',
    ).withObjection(
      'Une annonce nationale doit convaincre des passagers et des investisseurs même si aucun voleur ne l’écoute.',
      'A national announcement must appeal to passengers and investors even if no thief hears it.',
    ),
  ],
  'bw-121-1-claim-response': [
    undecided(
      [366, 377],
      'La chasse à Hisoka motive les opérations à bord. L’impact de l’annonce sur l’embarquement reste inconnu.',
      'Hunting Hisoka motivates shipboard operations. The announcement’s impact on boarding remains unknown.',
    ).withObjection(
      'La poursuite de Hisoka fournit un motif de voyage qui ne dépend pas de la promesse de richesses.',
      'Pursuit of Hisoka offers a reason to travel independent of promised wealth.',
    ),
  ],
  'bw-122-1-claim-hisoka': [
    undecided(
      [405, 411],
      'La présence au casino et la contestation de Woble ne donnent aucun titre royal à Hisoka.',
      'Casino presence and Woble’s disputed status confer no royal title on Hisoka.',
    ).withObjection(
      'Le doute sur Woble peut laisser un rang vacant sans le transférer à un passager du casino.',
      'Doubt over Woble could leave a vacant rank without transferring it to a casino visitor.',
    ),
  ],
  'bw-122-1-claim-chrollo': [
    undecided(
      [406, 411],
      'Chrollo recherche les trésors. Aucune admission du voleur comme prince n’est établie.',
      'Chrollo seeks the regalia. No entry as prince is established.',
    ).withObjection(
      'Devoir voler les objets du rite cadre mieux avec un intrus qu’avec un candidat déjà admis.',
      'Having to steal ritual objects fits an intruder better than an admitted candidate.',
    ),
  ],
  'bw-122-1-claim-pariston': [
    undecided(
      [346, 411],
      'Les réseaux de Pariston n’établissent aucune inscription au rang de Woble.',
      'Pariston’s networks establish no registration in Woble’s place.',
    ).withObjection(
      'Un intermédiaire politique peut influencer une succession sans en devenir bénéficiaire officiel.',
      'A political intermediary can shape succession without becoming its official beneficiary.',
    ),
  ],
  'bw-123-1-claim-warning': [
    undecided(
      [397],
      'Sheila connaît les futurs membres. Aucun avertissement sur les Kurta n’est montré.',
      'Sheila knows the future members. No warning about the Kurta is shown.',
    ).withObjection(
      'Un lien ancien peut aussi expliquer pourquoi Sheila éviterait de révéler le village à des connaissances dangereuses.',
      'An old connection might also explain why Sheila would avoid revealing the village to dangerous acquaintances.',
    ),
  ],
  'bw-123-1-claim-festival': [
    undecided(
      [408],
      'Morena décrit les Carnavals sans mentionner de mission contre les Kurta.',
      'Morena describes Carnivals without naming a mission against the Kurta.',
    ).withObjection(
      'Des atrocités comparables peuvent résulter de la recherche d’yeux rares sans intervention d’un organisateur royal.',
      'Similar atrocities could result from pursuing rare eyes without a royal organizer.',
    ),
  ],
  'bw-123-1-claim-innocence': [
    undecided(
      [83],
      'Uvôguine évoque un combat contre les Kurta. Pour réfuter la proposition précise, il faudrait attribuer au moins une mort à un membre de la Brigade.',
      'Uvogin recalls fighting the Kurta. Refuting this specific claim would require tracing at least one death to a Troupe member.',
    ).withObjection(
      'La reconnaissance des yeux et le souvenir de la résistance kurta rendent difficile une innocence totale. Une participation au combat ne répartit toutefois pas les morts.',
      'Recognizing the eyes and recalling Kurta resistance weigh against complete innocence. Taking part in combat still does not assign individual deaths.',
    ),
  ],
  'bw-124-1-claim-bridge': [
    undecided(
      [398, 399],
      'Hinrigh coopère avec Nobunaga dans le repaire sans porter d’offre à la cour.',
      'Hinrigh works with Nobunaga in the hideout without relaying a court offer.',
    ).withObjection(
      'La survie immédiate dans le repaire suffit à expliquer l’entraide de Hinrigh et Nobunaga.',
      'Immediate survival inside the hideout can explain Hinrigh and Nobunaga helping each other.',
    ),
  ],
  'bw-124-1-claim-alliance': [
    undecided(
      [390, 398],
      'Les relations de Zhang Lei avec Onior ne l’engagent pas dans l’accord tactique avec Nobunaga.',
      'Zhang Lei’s ties to Onior do not commit him to the tactical deal with Nobunaga.',
    ).withObjection(
      'Une alliance ouverte avec des voleurs pourrait coûter au prince plus de légitimité que leur aide ne lui rapporte.',
      'An open pact with thieves could cost the prince more legitimacy than their help is worth.',
    ),
  ],
  'bw-125-1-claim-attempt': [
    undecided(
      [414, 417],
      'Yushohi est déployé vers la 1009 et retrouve Balsamilco. Aucune extraction de Kurapika n’est rapportée.',
      'Yushohi deploys to 1009 and finds Balsamilco. No removal of Kurapika is reported.',
    ).withObjection(
      'Envoyer Yushohi contrôler Balsamilco peut mobiliser son équipe ailleurs pendant la fenêtre supposée.',
      'Deploying Yushohi to check Balsamilco could tie up his team elsewhere during the proposed window.',
    ),
  ],
  'bw-125-1-claim-break': [
    undecided(
      [415],
      'Babimyna communique encore l’ordre de confinement. Une future rupture reste possible.',
      'Babimyna still conveys confinement orders. A later break remains possible.',
    ).withObjection(
      'Une latitude dans l’exécution des ordres n’implique pas que Babimyna renonce à son allégeance.',
      'Discretion in carrying out orders need not mean Babimyna abandons his allegiance.',
    ),
  ],
  'bw-125-1-claim-woble': [
    undecided(
      [415],
      'Accepter les cartes est un geste utile à Oito sans engagement durable envers Woble.',
      'Accepting the cards helps Oito without a lasting commitment to Woble.',
    ).withObjection(
      'Transmettre des cartes peut aussi servir à identifier le réseau de contacts d’Oito.',
      'Forwarding postcards could also identify Oito’s network of contacts.',
    ),
  ],
  'bw-126-1-claim-gift': [
    undecided(
      [368, 388],
      'Bill stimule la croissance. L’exercice ne montre aucun transfert d’années de vie.',
      'Bill stimulates growth. The exercise shows no transfer of lifespan.',
    ).withObjection(
      'Accélérer la croissance d’un organisme peut consommer de l’aura sans lui ajouter des années de vie.',
      'Accelerating an organism’s growth could consume aura without adding years to its life.',
    ),
  ],
  'bw-126-1-claim-death': [
    undecided(
      [411],
      'Bill protège encore la chambre. Aucun sacrifice vital n’est observé.',
      'Bill still guards the room. No life sacrifice is observed.',
    ).withObjection(
      'Une baisse d’énergie pourrait être récupérable par le repos même si Bill s’effondre.',
      'Energy depletion could be reversible through rest even if Bill collapses.',
    ),
  ],
  'bw-127-1-claim-attack': [
    undecided(
      [370, 376],
      'Les victimes du premier cours sont des élèves. Une attaque ultérieure contre Woble reste possible.',
      'The first class victims are students. A later attack on Woble remains possible.',
    ).withObjection(
      'Viser des élèves sans Nen ferait éclater le cours sans que le bébé soit la cible.',
      'Attacking students without Nen could disrupt the lesson without targeting the baby.',
    ),
    undecided(
      [411, 412],
      'Le second cours s’interrompt à cause de l’annonce de Kurapika sans attaque observée contre le bébé.',
      'Kurapika’s announcement interrupts the second class without an observed attack on the baby.',
    ).withObjection(
      'La remise en question de la candidature de Woble pourrait réduire l’intérêt d’une attaque contre l’enfant présent.',
      'Doubts about Woble’s eligibility could reduce the incentive to target the baby present.',
    ),
  ],
  'bw-127-1-claim-return': [
    undecided(
      [369, 376],
      'Les attaques initiales précèdent le seuil proposé. Aucune réapparition ne peut encore être testée.',
      'The initial attacks predate the proposed threshold. A return cannot yet be tested.',
    ).withObjection(
      'Si l’objectif était ponctuel, le même utilisateur pourrait quitter la salle sans réactiver la poupée.',
      'If the objective was temporary, the user might leave without reactivating the doll.',
    ),
    undecided(
      [411, 412],
      'La reprise puis le report du cours ne montrent ni poupée ni serpent. La prédiction reste ouverte.',
      'Class resumes then pauses without doll or snakes. The prediction remains open.',
    ).withObjection(
      'Une nouvelle victime exsangue ne suffirait pas à elle seule à distinguer le retour de la poupée d’une imitation.',
      'Another drained victim alone would not distinguish the doll’s return from an imitation.',
    ),
  ],
  'bw-128-1-claim-prince': [
    undecided(
      [420],
      'Hisoka se déplace derrière le prince avant l’activation. Le geste ne démontre pas la détection de la bête.',
      'Hisoka moves behind the prince before activation. The move cannot establish detection of the beast.',
    ).withObjection(
      'Hisoka peut avoir détecté une intention hostile ou le mouvement de l’arme plutôt que la bête.',
      'Hisoka may have detected hostile intent or weapon movement rather than the beast.',
    ),
  ],
  'bw-128-1-claim-final': [
    undecided(
      [420],
      'La rencontre étend la menace au prince sans fixer le dénouement de la traversée.',
      'The encounter extends the threat to the prince without settling the voyage’s ending.',
    ).withObjection(
      'Un adversaire redoutable dans le casino peut rester secondaire dans le dénouement politique.',
      'A formidable casino opponent could still be secondary to the political resolution.',
    ),
  ],
  'bw-129-1-claim-oito': [
    undecided(
      [401, 412],
      'Les récits familiaux de Longhi et Oito ne rapportent aucune rencontre entre Oito et Beyond.',
      'Longhi’s and Oito’s accounts report no meeting between Oito and Beyond.',
    ).withObjection(
      'Le projet de Beyond pourrait affecter Oito indirectement sans que tous deux se soient rencontrés.',
      'Beyond’s plan could affect Oito indirectly without the two ever meeting.',
    ),
  ],
  'bw-129-1-claim-father': [
    undecided(
      [401, 412],
      'L’identité du bébé de remplacement ne révèle pas le père biologique de la vraie Woble.',
      'The substitute baby’s identity does not reveal the real Woble’s biological father.',
    ).withObjection(
      'Une ascendance passant par Oito ferait de Beyond un grand-père potentiel sans établir sa paternité directe.',
      'Descent through Oito could make Beyond a grandfather without establishing direct paternity.',
    ),
  ],
  'bw-130-1-claim-thread': [
    undecided(
      [353, 357],
      'Machi est présente après le combat. Aucun fil n’est suivi des antennes jusqu’à elle.',
      'Machi appears after battle. No thread is traced from the antennas to her.',
    ).withObjection(
      'La foule et les changements de point de vue pourraient masquer un retrait manuel par Chrollo.',
      'Crowds and shifts of viewpoint could hide manual retrieval by Chrollo.',
    ),
  ],
  'bw-130-1-claim-copies': [
    undecided(
      [355, 356],
      'La persistance des copies marquées permet leur accumulation. Leur nombre ne désigne pas un second producteur.',
      'Marked copies persist and accumulate. Their number identifies no second maker.',
    ).withObjection(
      'Des copies accumulées à des moments différents peuvent apparaître ensemble sans production simultanée.',
      'Copies accumulated at different times can appear together without simultaneous production.',
    ),
  ],
  'bw-130-1-claim-control': [
    undecided(
      [352, 353],
      'Chrollo montre comment diriger les pantins. Aucune commande extérieure n’est isolée.',
      'Chrollo demonstrates puppet control. No external command is isolated.',
    ).withObjection(
      'Des instructions programmées avant l’assaut peuvent synchroniser plusieurs pantins sans opérateur supplémentaire.',
      'Commands programmed before the assault could synchronize puppets without an extra operator.',
    ),
  ],
  'bw-131-1-claim-remote': [
    undecided(
      [344, 347],
      'Les échanges de l’équipe avec Ging ne montrent aucune commande de Milluki.',
      'Team interactions with Ging show no command from Milluki.',
    ).withObjection(
      'Un agent autonome peut répondre à Ging sans la latence ni la portée qu’exigerait un pilotage à distance.',
      'An autonomous agent can respond to Ging without the latency or range constraints of remote control.',
    ),
  ],
  'bw-131-1-claim-guise': [
    undecided(
      [344],
      'La présentation de l’équipe ne révèle aucun corps caché sous l’apparence de Marione.',
      'The team introduction reveals no hidden body behind Marione’s appearance.',
    ).withObjection(
      'Un nom évoquant une marionnette peut désigner la technique de Marione plutôt que la nature de son corps.',
      'A puppet-like name could describe Marione’s technique rather than her body.',
    ),
  ],
  'bw-131-1-claim-mission': [
    undecided(
      [346, 347],
      'L’infiltration de l’Association ne fournit aucun rapport adressé à Milluki.',
      'Association infiltration supplies no report addressed to Milluki.',
    ).withObjection(
      'Un contrat d’assistance technique au groupe pourrait expliquer des échanges sans mission d’espionnage.',
      'Technical support for the group could explain communications without an espionage assignment.',
    ),
  ],
  ...bw132To135,
}
