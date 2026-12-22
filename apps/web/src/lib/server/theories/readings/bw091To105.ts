import { supported, undecided, type ReadingIndex } from './model'

export const bw091To105: ReadingIndex = {
  'bw-091-1-claim-deception': [
    undecided(
      [416],
      'Le prince prépare son faux décès avec Salkov. La conviction de Benjamin reste à vérifier.',
      'The prince arranges a false death with Salkov. Benjamin’s belief remains to be tested.',
    ).withObjection(
      'Préparer un témoignage pour Salkov n’empêche pas Benjamin de vérifier le corps indépendamment.',
      'Coaching Salkov cannot prevent Benjamin from checking the body independently.',
    ),
    supported(
      [417, 418],
      'Benjamin revendique l’exécution alors que le prince observe la scène vivant.',
      'Benjamin claims the execution while the living prince watches.',
    ).withObjection(
      'Une annonce publique pourrait être stratégique. Les coups portés au double rendent toutefois la feinte moins probable.',
      'A public announcement could be strategic. Striking the double makes that bluff less likely.',
    ),
  ],
  'bw-091-1-claim-advantage': [
    undecided(
      [416],
      'Le plan de Salkov ne précise aucun effet sur l’éligibilité au trône.',
      'Salkov’s plan specifies no effect on eligibility.',
    ).withObjection(
      'Se faire déclarer mort peut priver le prince de ses appuis au moment du sacre.',
      'Being declared dead could cost him allies at coronation.',
    ),
    undecided(
      [417, 418],
      'La ruse permet de fuir. La succession d’urgence peut encore profiter à l’enfant de Benjamin.',
      'The ruse enables escape. Emergency succession could still favor Benjamin’s child.',
    ).withObjection(
      'Une succession d’urgence peut se conclure avant qu’il puisse établir publiquement sa survie.',
      'Emergency succession could conclude before he can establish survival publicly.',
    ),
  ],
  'bw-092-1-claim-cleapatro': [
    undecided(
      [412],
      'La visite concerne les plaintes de Beyond. Elle a un motif judiciaire suffisant.',
      'The visit concerns Beyond’s lawsuits. Judicial duties explain it.',
    ).withObjection(
      'Donner suite à des plaintes peut limiter la liberté de Beyond en renforçant le contrôle judiciaire.',
      'Processing lawsuits could constrain Beyond by increasing judicial oversight.',
    ),
  ],
  'bw-092-1-claim-kaiser': [
    undecided(
      [410, 411],
      'Kaiser participe à la protection de Fugetsu sans intervention connue dans la détention de Beyond.',
      'Kaiser helps protect Fugetsu without known intervention in Beyond’s detention.',
    ).withObjection(
      'Contester la loi martiale peut viser à protéger l’indépendance du Bureau sans faciliter une évasion.',
      'Resisting martial law could protect Bureau independence without facilitating escape.',
    ),
  ],
  'bw-092-1-claim-mizaistom': [
    undecided(
      [349, 410],
      'Mizaistom enquête sur Saiyu et fait face à Benjamin. Aucun accord secret avec Beyond n’est révélé.',
      'Mizaistom investigates Saiyu and faces Benjamin. No secret deal with Beyond is disclosed.',
    ).withObjection(
      'Une enquête discrète sur un traître présumé exige précisément de retenir certaines informations.',
      'Discreet investigation of a suspected traitor requires withholding some information.',
    ),
  ],
  'bw-093-1-claim-alone': [
    undecided(
      [377, 406],
      'Des membres accompagnent Chrollo dans sa recherche. L’acceptation d’une aide au combat reste ouverte.',
      'Members accompany Chrollo on the search. Acceptance of combat help remains open.',
    ).withObjection(
      'Accepter des éclaireurs tout en réservant le duel final serait une coopération réelle mais limitée.',
      'Accepting scouts while reserving the final duel would constitute real but limited cooperation.',
    ),
  ],
  'bw-093-1-claim-rush': [
    undecided(
      [406],
      'La quête préalable des trésors montre des préparatifs sans dater l’assaut.',
      'The prior treasure hunt shows preparation without dating the attack.',
    ).withObjection(
      'Le détour par les trésors suggère que Chrollo accepte de retarder sa vengeance pour se préparer.',
      'The detour for regalia suggests willingness to delay revenge for preparation.',
    ),
  ],
  'bw-094-1-claim-father': [
    undecided(
      [401],
      'Les enfants décrits par Longhi ne donnent aucune généalogie de Hisoka.',
      'The children Longhi describes give no genealogy for Hisoka.',
    ).withObjection(
      'Le passé lacunaire de Hisoka convient à de nombreuses filiations sans relation avec Kakin.',
      'Hisoka’s sparse backstory fits many family histories unrelated to Kakin.',
    ),
  ],
  'bw-094-1-claim-mark': [
    undecided(
      [413],
      'Furykov explique sa propre marque. Celle de Hisoka n’a pas été examinée.',
      'Furykov explains his own mark. Hisoka’s has not been examined.',
    ).withObjection(
      'Même une anomalie sous la langue pourrait être une blessure ordinaire sans signature comparable à celle de Furykov.',
      'Even an unusual mark under the tongue could be an ordinary injury without Furykov’s signature.',
    ),
  ],
  'bw-095-1-claim-trigger': [
    undecided(
      [357],
      'Le redémarrage du cœur et des poumons répond à l’ordre donné à Bungee Gum. Aucun sort distinct n’est identifié.',
      'Heart and lungs restart under orders to Bungee Gum. No separate curse is identified.',
    ).withObjection(
      'Un ordre de réanimation limité au cœur et aux poumons peut s’épuiser une fois le souffle revenu.',
      'A resuscitation command limited to heart and lungs could expire once breathing returns.',
    ),
  ],
  'bw-095-1-claim-persist': [
    undecided(
      [357, 405],
      'Hisoka annonce lui-même la chasse. Sa présence au casino ne montre aucune compulsion persistante.',
      'Hisoka announces the hunt himself. His casino presence shows no persistent compulsion.',
    ).withObjection(
      'La décision de ne plus laisser ses ennemis préparer le terrain suffit à expliquer son changement de tactique.',
      'Deciding never again to let opponents prepare the field could explain his tactical change.',
    ),
  ],
  'bw-096-1-claim-return': [
    undecided(
      [408],
      'Le récit de Morena expose ses origines sans nouvelle action de Gyro.',
      'Morena recounts her origins without new action by Gyro.',
    ).withObjection(
      'Morena pourrait occuper seule la fonction narrative de menace mondiale attribuée à Gyro.',
      'Morena could independently fill the global threat role attributed to Gyro.',
    ),
  ],
  'bw-096-1-claim-cause': [
    undecided(
      [408],
      'Le projet de destruction ne montre aucune décision de Gyro en réaction.',
      'The destruction plan shows no response by Gyro.',
    ).withObjection(
      'Même un retour de Gyro pourrait suivre ses propres projets sans réponse aux Hei-Ly.',
      'Even a returning Gyro could pursue independent plans unrelated to the Heil-Ly.',
    ),
  ],
  'bw-097-1-claim-festival': [
    undecided(
      [83, 408],
      'Le souvenir des yeux et le témoignage sur les Carnavals ne situent aucune fête au village kurta.',
      'The memory of the eyes and the Carnival account place no festival at the Kurta village.',
    ).withObjection(
      'Une opération de collecte d’yeux peut imiter la brutalité d’un Carnaval sans appartenir au rite.',
      'An eye collection raid could resemble Carnival brutality without being part of the ritual.',
    ),
  ],
  'bw-097-1-claim-warning': [
    undecided(
      [397, 408],
      'Le passé de la Brigade et celui de Morena ne datent aucune alerte envoyée par Sheila.',
      'Neither the Troupe’s past nor Morena’s dates a warning by Sheila.',
    ).withObjection(
      'La Brigade aurait pu connaître le danger avant Sheila et choisir son propre moment pour agir.',
      'The Troupe could have learned of danger before Sheila and chosen its own timing.',
    ),
  ],
  'bw-098-1-claim-control': [
    undecided(
      [407],
      'La partie débute sans montrer Borksen de retour dans son unité.',
      'The game begins without showing Borksen back at her unit.',
    ).withObjection(
      'Borksen pourrait simuler l’obéissance afin de recueillir des informations pour ses camarades.',
      'Borksen could feign obedience to gather intelligence for her comrades.',
    ),
    undecided(
      [410],
      'La manipulation limite son choix de carte. Aucun contrôle persistant après son retour n’est démontré.',
      'Manipulation restricts card choice. Lasting control upon return is unverified.',
    ).withObjection(
      'Une fois le jeu clos, une décision volontaire peut prolonger en apparence la contrainte des cartes.',
      'Once the game ends, voluntary choices could mimic continued card compulsion.',
    ),
  ],
  'bw-098-1-claim-guards': [
    undecided(
      [407],
      'Les soldats constatent son absence. Aucun affrontement au retour n’est montré.',
      'The soldiers note her absence. No confrontation on return is shown.',
    ).withObjection(
      'Ses camarades peuvent chercher à la récupérer sans engager de combat.',
      'Her comrades could try to recover her without fighting.',
    ),
  ],
  'bw-098-1-claim-death': [
    undecided(
      [407],
      'La négociation concerne le recrutement de Borksen. Aucune mort du prince n’en découle encore.',
      'Negotiations concern Borksen’s recruitment. No prince’s death has yet resulted.',
    ).withObjection(
      'Morena pourrait chercher un accès durable aux gardes, ce qu’une mort immédiate du prince compromettrait.',
      'Morena may want lasting access to the guards, which immediate death of the prince could undermine.',
    ),
    undecided(
      [418, 420],
      'Le prince survit aux deux dangers observés. Un futur décès lié à Morena reste ouvert.',
      'The prince survives both observed dangers. A future death linked to Morena remains open.',
    ).withObjection(
      'Même si le prince meurt après son retour, ses autres adversaires offrent plusieurs causes concurrentes.',
      'Even if the prince dies after her return, his other enemies offer competing causes.',
    ),
  ],
  'bw-099-1-claim-error': [
    undecided(
      [405, 406],
      'La mort de Lynch éveille des soupçons. La part d’erreur personnelle de Chrollo reste inconnue.',
      'Lynch’s death raises suspicions. Chrollo’s personal responsibility for a mistake remains unclear.',
    ).withObjection(
      'Attirer l’attention de la mafia peut être le coût accepté d’une diversion plutôt qu’une erreur.',
      'Drawing mafia attention could be the accepted cost of a diversion rather than a mistake.',
    ),
  ],
  'bw-099-1-claim-fall': [
    undecided(
      [406],
      'Les membres poursuivent leurs opérations. La dissolution annoncée reste future.',
      'Members continue operations. The predicted breakup remains prospective.',
    ).withObjection(
      'Des équipes indépendantes peuvent se réorganiser après une erreur du chef.',
      'Independent teams can regroup after their leader makes a mistake.',
    ),
  ],
  'bw-100-1-claim-identity': [
    supported(
      [405],
      'Le véritable Hisoka est à table tandis que Bonolenov porte son visage.',
      'The real Hisoka sits at a table while Bonolenov wears his face.',
    ).withObjection(
      'Un second déguisement reste imaginable, mais exigerait un autre imitateur pour expliquer les deux apparitions simultanées.',
      'A second disguise is conceivable but would require another impersonator to explain both simultaneous appearances.',
    ),
  ],
  'bw-100-1-claim-trap': [
    undecided(
      [405],
      'Attendre au casino n’établit aucun dispositif préparé pour la Brigade.',
      'Waiting at the casino establishes no trap prepared for the Troupe.',
    ).withObjection(
      'Le casino peut simplement lui permettre d’attendre loin des recherches des étages inférieurs.',
      'The casino could simply let him wait away from searches on lower tiers.',
    ),
    undecided(
      [405, 420],
      'Le prince y croise Hisoka, mais les patrouilles mortes ne prouvent aucun piège destiné aux Araignées.',
      'The prince meets Hisoka there, but dead patrols prove no trap for the Spiders.',
    ).withObjection(
      'Neutraliser une patrouille pour circuler librement ne suppose pas de vouloir attirer la Brigade.',
      'Neutralizing a patrol for freedom of movement need not involve luring the Troupe.',
    ),
  ],
  'bw-101-1-claim-contact': [
    undecided(
      [376],
      'Le procès concerne Camilla. Une exposition de Kaiser à sa bête n’y est pas établie.',
      'The hearing concerns Camilla. Kaiser’s exposure to her beast is unverified.',
    ).withObjection(
      'Une procédure conduite par intermédiaires peut exposer Kaiser au dossier sans l’exposer à la bête.',
      'Proceedings handled through intermediaries could expose Kaiser to the case without exposing him to the beast.',
    ),
  ],
  'bw-101-1-claim-control': [
    undecided(
      [375, 400],
      'La bête peut manipuler. Aucun ordre identifiable n’explique les démarches de Kaiser auprès de Melody.',
      'The beast can manipulate. No identifiable command explains Kaiser’s approach to Melody.',
    ).withObjection(
      'Isoler Melody pourrait servir à protéger une source sensible ou à solliciter sa coopération.',
      'Isolating Melody could protect a sensitive source or secure her cooperation.',
    ),
  ],
  'bw-102-1-claim-channel': [
    undecided(
      [380, 392],
      'Wang traite avec les Araignées. Aucun compte rendu à Luzurus n’est établi.',
      'Wang deals with the Spiders. No briefing to Luzurus is established.',
    ).withObjection(
      'Wang pourrait conserver des informations pour préserver sa propre marge de négociation.',
      'Wang could withhold intelligence to preserve bargaining leverage.',
    ),
  ],
  'bw-102-1-claim-pact': [
    undecided(
      [392],
      'Les contacts avec la mafia ne comportent aucune promesse échangée par les deux chefs.',
      'Mafia contacts contain no exchanged pledges from the two leaders.',
    ).withObjection(
      'Des subordonnés peuvent conclure une trêve locale sans engager leurs chefs respectifs.',
      'Subordinates could arrange a local truce without binding their leaders.',
    ),
  ],
  'bw-103-1-claim-motive': [
    undecided(
      [397],
      'La découverte du corps de Sarasa ne rattache aucun ravisseur au quatrième prince.',
      'Discovery of Sarasa’s body links no abductor to the fourth prince.',
    ).withObjection(
      'Des ravisseurs opérant à l’Étoile Filante peuvent fournir plusieurs réseaux sans dépendre de la mafia du prince.',
      'Meteor City abductors could supply several networks without serving the prince’s mafia.',
    ),
  ],
  'bw-103-1-claim-kill': [
    undecided(
      [397],
      'Le serment de vengeance de Chrollo ne désigne pas le prince comme future victime.',
      'Chrollo’s vow does not name the prince as a future victim.',
    ).withObjection(
      'Chrollo pourrait traquer les ravisseurs originels sans viser les acheteurs ultérieurs.',
      'Chrollo could hunt the original abductors without targeting later buyers.',
    ),
    undecided(
      [420],
      'Le prince échappe à Hisoka. Une attaque ultérieure de Chrollo reste possible.',
      'The prince escapes Hisoka. A later attack by Chrollo remains possible.',
    ).withObjection(
      'La prévision offre au prince une possibilité de quitter la trajectoire d’une attaque directe de Chrollo.',
      'Foresight gives the prince a chance to move out of a direct attack by Chrollo.',
    ),
  ],
  'bw-104-1-claim-pact': [
    undecided(
      [377],
      'Le contrat annoncé par Illumi vise Hisoka. Une autre entente contre Chrollo n’est pas montrée.',
      'Illumi’s announced contract targets Hisoka. A separate pact against Chrollo is unshown.',
    ).withObjection(
      'Un contrat qui oppose les deux hommes crée un avantage à trahir une entente de circonstance.',
      'A contract pitting them against each other rewards betraying a temporary pact.',
    ),
  ],
  'bw-104-1-claim-death': [
    undecided(
      [377],
      'La division des équipes de recherche ne montre aucune attaque mortelle du duo.',
      'Search teams split without a lethal attack by the pair.',
    ).withObjection(
      'Deux attaques indépendantes pourraient se succéder sans que les deux soient nécessaires au décès.',
      'Independent attacks could follow each other without both contributing to death.',
    ),
  ],
  'bw-105-1-claim-role': [
    supported(
      [377, 380],
      'Kalluto participe à la chasse et tient un poste avec Illumi. L’usage de papier contre Hisoka reste ouvert.',
      'Kalluto joins the hunt and staffs a post with Illumi. Paper use against Hisoka remains open.',
    ).withObjection(
      'Kalluto pourrait seulement observer pour Illumi. L’activité de repérage ne démontre pas une intervention dans le duel.',
      'Kalluto could merely observe for Illumi. Scouting does not demonstrate intervention in the duel.',
    ),
  ],
  'bw-105-1-claim-death': [
    undecided(
      [357, 377],
      'Hisoka a déjà réanimé son corps à la Tour. La nouvelle chasse reste sans issue connue.',
      'Hisoka already revived at the Arena. The new hunt remains unresolved.',
    ).withObjection(
      'Même une victoire de la Brigade pourrait laisser à Hisoka une nouvelle possibilité de réanimation.',
      'Even a Troupe victory could leave Hisoka another chance at revival.',
    ),
  ],
}
