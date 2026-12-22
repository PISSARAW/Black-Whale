import { supported, undecided, type ReadingIndex } from './model'

export const bw001To015: ReadingIndex = {
  'bw-001-1-claim-knowledge': [
    undecided(
      [369],
      'Shedule enquête sur la marque. Nommer la bête ne date pas son apprentissage.',
      'Shedule investigates the mark. Naming the beast does not date his training.',
    ).withObjection(
      'Shedule peut répéter le jargon du briefing sans savoir utiliser le Nen.',
      'Shedule could repeat briefing jargon without knowing how to use Nen.',
    ),
  ],
  'bw-001-1-claim-angle': [
    undecided(
      [369],
      'La présence des deux gardes au cours ne fixe pas leur angle de vue.',
      'Both guards attend class but their sightlines are unclear.',
    ).withObjection(
      'Un cadrage narratif peut montrer au lecteur ce que Shedule ne voit pas.',
      'A narrative camera can show readers what Shedule cannot see.',
    ),
  ],
  'bw-002-1-claim-feed': [
    undecided(
      [369],
      'Voir la poupée et recevoir les images de ses yeux sont deux facultés distinctes.',
      'Seeing the doll need not mean seeing through its eyes.',
    ).withObjection(
      'Un ordre préprogrammé expliquerait une attaque précise sans retour d’image.',
      'A preset command could explain a precise strike without visual feedback.',
    ),
  ],
  'bw-002-1-claim-remote': [
    undecided(
      [370],
      'Les témoins situent les serpents près de Barrigen, sans localiser Ryoji.',
      'Witnesses locate the snakes near Barrigen but cannot place Ryoji.',
    ).withObjection(
      'Un complice dans la salle pourrait agir pendant que Ryoji reste ailleurs.',
      'An accomplice inside could act while Ryoji stays elsewhere.',
    ),
  ],
  'bw-003-1-claim-guards': [
    supported(
      [359],
      'Woody et quatre autres gardes sont vidés de leur sang. La série frappe bien la protection de la chambre.',
      'Woody and four other guards are drained. The first cluster strikes the room’s security detail.',
    ).withObjection(
      'Si les gardes sont les plus exposés, leur nombre parmi les morts peut refléter l’occasion plutôt que la cible.',
      'If guards are most exposed, their losses could reflect opportunity rather than targeting.',
    ),
  ],
  'bw-003-1-claim-class': [
    supported(
      [370, 376],
      'Après Barrigen puis Myuhan, les élèves réclament l’armée. Le choix des victimes menace directement le cours, sans établir le mobile.',
      'After Barrigen and Myuhan, students demand the army. Targeting pupils directly jeopardizes class, though intent remains unproven.',
    ).withObjection(
      'Le tueur pourrait simplement profiter du rassemblement de novices vulnérables. La panique serait secondaire.',
      'The killer could exploit a gathering of vulnerable beginners. Panic could be incidental.',
    ),
  ],
  'bw-004-1-claim-father': [
    undecided(
      [369],
      'La règle distingue l’hôte et l’opérateur sans nommer le père de Shimano.',
      'The rule distinguishes host and operator without identifying Shimano’s father.',
    ).withObjection(
      'Un opérateur vivant dissimulé rendrait inutile la survie du Nen paternel.',
      'A hidden living operator would make surviving paternal Nen unnecessary.',
    ),
  ],
  'bw-004-1-claim-energy': [
    undecided(
      [370],
      'On voit le sang quitter Barrigen mais aucun gain d’aura chez Shimano.',
      'Barrigen loses blood with no observed aura gain for Shimano.',
    ).withObjection(
      'La ponction pourrait alimenter les serpents eux-mêmes ou ne servir qu’à tuer.',
      'Draining could sustain the snakes themselves or simply kill.',
    ),
  ],
  'bw-005-1-claim-access': [
    undecided(
      [359, 369],
      'Belerainte est envoyé au cours. Son accès aux premières victimes reste à établir.',
      'Belerainte attends class. Access to the earlier victims remains unverified.',
    ).withObjection(
      'Une affectation au cours ne vaut pas autorisation permanente d’entrer en 1014.',
      'A class assignment does not grant standing access to 1014.',
    ),
  ],
  'bw-005-1-claim-only': [
    undecided(
      [369, 370],
      'Plusieurs délégations partagent la salle et le rayon exact manque pour les exclure.',
      'Several delegations share the room and the exact radius needed to exclude them is unknown.',
    ).withObjection(
      'Même un seul autre élève à distance comparable suffirait à rouvrir la liste des suspects.',
      'Even one other pupil at a comparable distance would reopen the suspect list.',
    ),
  ],
  'bw-006-1-claim-order': [
    undecided(
      [369],
      'La présence de domestiques des jumelles n’établit aucun ordre de tuer de Seiko.',
      'The twins’ servants attending does not establish a kill order from Seiko.',
    ).withObjection(
      'Les agents de Seiko pourraient chercher à protéger les jumelles en recueillant des renseignements.',
      'Seiko’s agents could be collecting intelligence to protect the twins.',
    ),
  ],
  'bw-006-1-claim-alone': [
    undecided(
      [369],
      'La règle limite les personnes qui voient la poupée sans exiger d’isolement connu.',
      'The visibility rule restricts viewers without a known solitude requirement.',
    ).withObjection(
      'Une attention partagée permettrait de rester en groupe tout en pilotant la poupée.',
      'Divided attention could allow an operator to stay among others.',
    ),
  ],
  'bw-007-1-claim-voice': [
    undecided(
      [376],
      'La mort de Myuhan confirme la cible. Aucun locuteur n’est identifié par son vocabulaire.',
      'Myuhan’s death identifies the target. No speaker is identified by diction.',
    ).withObjection(
      'Le mépris envers Myuhan pourrait être partagé par plusieurs témoins de son comportement.',
      'Several witnesses could share contempt for Myuhan’s behavior.',
    ),
  ],
  'bw-007-1-claim-duazul': [
    undecided(
      [369],
      'Les missions des délégations ne livrent aucune consigne de Duazul à Slakka sur les serpents.',
      'The delegations’ missions disclose no snake orders from Duazul to Slakka.',
    ).withObjection(
      'Un garde peut servir sa reine officiellement et poursuivre un mobile privé pendant le cours.',
      'A guard could formally serve his queen while pursuing a private motive in class.',
    ),
  ],
  'bw-008-1-claim-aim': [
    undecided(
      [370],
      'Les serpents sont au cou de Barrigen. Leur proximité rend la cible du tir ambiguë.',
      'The snakes are on Barrigen’s neck. Their proximity makes the intended target ambiguous.',
    ).withObjection(
      'À cette distance du cou, tenter de sauver Barrigen expose aussi le garde à un tir accidentel.',
      'So close to the neck, an attempted rescue also risks hitting Barrigen.',
    ),
  ],
  'bw-008-1-claim-timing': [
    undecided(
      [370],
      'Quatre serpents suffisent en onze secondes. Aucun gain de temps dû au tir n’est mesuré.',
      'Four snakes suffice in eleven seconds. No time saved by gunfire is measured.',
    ).withObjection(
      'La rapidité des quatre morsures laisse peu de temps pour juger si le tir a même précédé la mort.',
      'Four rapid bites leave little time to tell whether the shot even preceded death.',
    ),
  ],
  'bw-009-1-claim-view': [
    undecided(
      [369],
      'Le regard de Furykov sur le groupe ne fixe pas celui de l’opérateur derrière lui.',
      'Furykov’s survey of the group does not locate the operator behind him.',
    ).withObjection(
      'Deux observateurs alignés derrière Furykov partageraient presque le même champ visuel.',
      'Two observers lined up behind Furykov would share nearly the same view.',
    ),
  ],
  'bw-009-1-claim-lips': [
    undecided(
      [370],
      'Les bouches servent à la ponction. Leur forme ne donne aucune signature personnelle vérifiée.',
      'The mouths drain blood. Their shape supplies no verified personal signature.',
    ).withObjection(
      'Des lèvres stylisées récurrentes ailleurs dans le dessin affaibliraient la valeur de cette ressemblance.',
      'Similar stylized lips elsewhere in the artwork would weaken the match.',
    ),
  ],
  'bw-010-1-claim-heir': [
    undecided(
      [401],
      'Longhi soupçonne un héritier royal sans montrer Beyond soutenir un candidat précis.',
      'Longhi suspects a royal heir but shows no backing for a particular candidate.',
    ).withObjection(
      'Les enfants maudits pourraient servir à éliminer des obstacles au voyage sans placer de parent sur le trône.',
      'Cursed children could remove obstacles to travel without installing a relative.',
    ),
  ],
  'bw-010-1-claim-control': [
    undecided(
      [401],
      'La filiation supposée par Longhi ne crée aucune obligation connue d’obéissance.',
      'Longhi’s proposed kinship imposes no known duty to obey.',
    ).withObjection(
      'Un héritier ignorant sa filiation aurait peu de raisons de récompenser son père biologique.',
      'An heir unaware of their parentage would have little reason to reward their biological father.',
    ),
  ],
  'bw-010-1-claim-permit': [
    undecided(
      [340, 342],
      'L’intervention des V5 démontre une contrainte diplomatique. Le pouvoir juridique du roi seul reste incertain.',
      'V5 intervention shows diplomatic constraints. The king’s unilateral legal authority remains unclear.',
    ).withObjection(
      'Le compromis international pourrait être la condition indispensable du départ, même avec l’appui du roi.',
      'International agreement could be necessary for departure even with royal backing.',
    ),
  ],
  'bw-011-1-claim-capture': [
    supported(
      [341, 349],
      'Beyond se livre et prévoit que les Zodiaques le libéreront. Sa détention paraît anticipée.',
      'Beyond turns himself in and expects the Zodiacs to free him. Custody appears anticipated.',
    ).withObjection(
      'Beyond a pu improviser une reddition avantageuse en apprenant l’ordre de capture.',
      'Beyond could have improvised a favorable surrender on learning of the capture order.',
    ),
  ],
  'bw-011-1-claim-agents': [
    supported(
      [346, 349],
      'L’enquête de Kurapika identifie un relais probable en Saiyu pendant la détention. Sa mission exacte reste inconnue.',
      'Kurapika identifies Saiyu as a likely insider during detention. His exact assignment remains unknown.',
    ).withObjection(
      'Saiyu pourrait servir Pariston dans un but distinct de la libération de Beyond.',
      'Saiyu might serve Pariston for a purpose unrelated to Beyond’s release.',
    ),
  ],
  'bw-011-1-claim-curses': [
    supported(
      [401, 413, 415],
      'La marque de Furykov et son récit de l’ultimatum appuient la persistance du sort pendant la détention. Le déclenchement reste à observer.',
      'Furykov’s mark and account of the ultimatum support persistence during custody. Activation remains unobserved.',
    ).withObjection(
      'Une marque peut persister après désactivation. L’ultimatum pourrait aussi jouer sur la peur du porteur.',
      'A mark could outlast deactivation. The ultimatum could exploit the bearer’s fear.',
    ),
  ],
  'bw-012-1-claim-father': [
    undecided(
      [401],
      'Longhi ne donne pas le nom de l’enfant royal supposé.',
      'Longhi does not name the suspected royal child.',
    ).withObjection(
      'Le talent exceptionnel du prince peut être individuel, même si Longhi a raison pour un autre enfant.',
      'Exceptional talent could be individual even if Longhi is right about another child.',
    ),
  ],
  'bw-012-1-claim-placement': [
    undecided(
      [349, 401],
      'Le prince accomplit le rite de l’urne sans intervention visible de Beyond.',
      'The prince undergoes the urn ritual without visible intervention by Beyond.',
    ).withObjection(
      'La procédure royale ordinaire explique déjà sa présence devant l’urne.',
      'Ordinary royal procedure already explains his presence at the urn.',
    ),
  ],
  'bw-013-1-claim-father': [
    undecided(
      [401],
      'La liste incomplète des enfants de Beyond ne permet pas d’y inscrire Fugetsu.',
      'The incomplete list of Beyond’s children cannot place Fugetsu among them.',
    ).withObjection(
      'Même une ascendance commune des jumelles ne permettrait pas de choisir Fugetsu comme héritière privilégiée.',
      'Even shared ancestry would not single out Fugetsu as the favored heir.',
    ),
  ],
  'bw-013-1-claim-sister': [
    undecided(
      [412],
      'La visite judiciaire de Cleapatro à Beyond ne renseigne pas sur ses parents.',
      'Cleapatro’s judicial visit to Beyond reveals nothing about her parents.',
    ).withObjection(
      'Les plaintes donnent à une juge sans lien familial une raison professionnelle de voir Beyond.',
      'The lawsuits give an unrelated judge a professional reason to visit Beyond.',
    ),
  ],
  'bw-013-1-claim-kaiser': [
    undecided(
      [411, 412],
      'Kaiser veille sur Fugetsu tandis que Cleapatro visite Beyond. Aucun contrôle ne relie ces actes.',
      'Kaiser watches over Fugetsu while Cleapatro visits Beyond. No compulsion links these acts.',
    ).withObjection(
      'Kaiser peut agir par conviction personnelle pour protéger Fugetsu, y compris au risque de sa carrière.',
      'Kaiser could protect Fugetsu out of personal conviction even at career risk.',
    ),
  ],
  'bw-014-1-claim-line': [
    undecided(
      [412],
      'La sœur d’Oito intervient dans l’échange. Aucun ordre de Beyond à la famille n’est établi.',
      'Oito’s sister takes part in the swap. No orders from Beyond to the family are established.',
    ).withObjection(
      'Un accord entre sœurs pour sauver une enfant explique l’échange sans intervention extérieure.',
      'An agreement between sisters to save a child explains the swap without outside intervention.',
    ),
  ],
  'bw-014-1-claim-swap': [
    supported(
      [412],
      'Oito explique à Kurapika et Bill que le garçon en 1014 est son neveu.',
      'Oito tells Kurapika and Bill the boy in 1014 is her nephew.',
    ).withObjection(
      'Le témoignage d’Oito est direct mais intéressé. Une fausse déclaration pourrait aussi soustraire l’enfant au concours.',
      'Oito is a firsthand but interested witness. A false account could also remove the baby from contention.',
    ),
  ],
  'bw-014-1-claim-benjamin': [
    undecided(
      [412],
      'La parenté maternelle du garçon ne renseigne pas sur un éventuel lien avec Benjamin.',
      'The boy’s maternal relatives reveal no allegiance to Benjamin.',
    ).withObjection(
      'Un nourrisson choisi dans la famille maternelle offre une couverture crédible même sans appui militaire.',
      'A baby from the maternal family offers credible cover without military assistance.',
    ),
  ],
  'bw-015-1-claim-birth': [
    undecided(
      [401, 412],
      'Le récit des naissances planifiées ne date aucune naissance maudite jumelée à celle de Woble.',
      'The planned births account dates no cursed birth alongside Woble’s.',
    ).withObjection(
      'Une naissance proche de celle de Woble peut être la raison pratique du choix du remplaçant.',
      'A birth near Woble’s could be the practical reason for choosing a substitute.',
    ),
  ],
  'bw-015-1-claim-switch': [
    undecided(
      [412],
      'Le remplaçant est le neveu d’Oito. Son statut d’enfant maudit reste inconnu.',
      'The substitute is Oito’s nephew. His status as a cursed child is unknown.',
    ).withObjection(
      'Un neveu du même âge peut être un substitut ordinaire, sans porter de sort.',
      'A nephew of similar age could be an ordinary substitute carrying no curse.',
    ),
  ],
  'bw-015-1-claim-target': [
    undecided(
      [401, 414],
      'Kurapika veut protéger Woble du projet de Beyond. Aucune marque n’identifie sa cible.',
      'Kurapika wants to shield Woble from Beyond’s scheme. No mark identifies its target.',
    ).withObjection(
      'Si la cible dépend de l’étape rituelle accomplie, le garçon pourrait être exposé à la place de Woble.',
      'If targeting depends on the ritual step completed, the boy could be exposed instead.',
    ),
  ],
}
