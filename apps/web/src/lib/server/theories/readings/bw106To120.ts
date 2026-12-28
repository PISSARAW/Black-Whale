import { supported, undecided, type ReadingIndex } from './model'

export const bw106To120: ReadingIndex = {
  'bw-106-1-claim-water': [
    undecided(
      [406],
      'Les Hei-Ly contrôlent le traitement des déchets. L’accès à l’eau potable reste à démontrer.',
      'The Heil-Ly control waste processing. Access to drinking water remains unverified.',
    ).withObjection(
      'Le circuit des déchets pourrait être séparé du réseau potable par une isolation physique.',
      'Waste handling could be physically isolated from drinking water.',
    ),
  ],
  'bw-106-1-claim-effect': [
    undecided(
      [406, 408],
      'Le chaos est compatible avec le projet de Morena. Aucun toxique ni symptôme associé n’est décrit.',
      'Chaos fits Morena’s project. No toxin or related symptom is described.',
    ).withObjection(
      'Une panique collective pourrait résulter d’une rumeur de contamination avant toute action du produit.',
      'Mass panic could follow a contamination rumor before any chemical effect.',
    ),
  ],
  'bw-107-1-claim-barrier': [
    undecided(
      [383, 406],
      'La fuite échoue et les trésors encadrent le rite. Aucun objet n’est isolé comme source de la barrière.',
      'Escape fails and regalia govern the rite. No object is isolated as the barrier source.',
    ).withObjection(
      'La frontière peut être ancrée aux participants eux-mêmes et persister après le déplacement des trésors.',
      'The boundary could be bound to participants and survive removal of the regalia.',
    ),
  ],
  'bw-107-1-claim-pact': [
    undecided(
      [344, 406],
      'Les deux quêtes convergent vers le premier étage sans plan de vol partagé.',
      'Both quests lead to Tier 1 without a shared theft plan.',
    ).withObjection(
      'Kurapika pourrait exploiter la diversion d’un vol sans aider Chrollo à l’accomplir.',
      'Kurapika could exploit a theft as cover without helping Chrollo commit it.',
    ),
  ],
  'bw-107-1-claim-contract': [
    undecided(
      [401],
      'Longhi propose un contrat à Kurapika. Chrollo n’en est pas signataire.',
      'Longhi offers Kurapika a contract. Chrollo is not a signatory.',
    ).withObjection(
      'Un contrat volontaire perd sa fonction de garantie si Chrollo refuse d’en accepter les termes.',
      'A voluntary contract offers no guarantee if Chrollo refuses the terms.',
    ),
  ],
  'bw-108-1-claim-mizaistom': [
    undecided(
      [349],
      'Mizaistom participe à l’enquête sur l’infiltration. Aucun renseignement livré à l’adversaire n’est identifié.',
      'Mizaistom investigates infiltration. No intelligence he leaked is identified.',
    ).withObjection(
      'Protéger l’enquête contre les fuites peut expliquer la discrétion de Mizaistom envers ses collègues.',
      'Protecting the investigation against leaks could explain Mizaistom’s secrecy toward colleagues.',
    ),
  ],
  'bw-108-1-claim-saiyu': [
    supported(
      [346, 349],
      'Kurapika et Mizaistom isolent Saiyu comme relais probable de Pariston et préparent son arrestation. Aucun aveu n’est requis pour cet indice.',
      'Kurapika and Mizaistom identify Saiyu as Pariston’s likely insider and plan an arrest. This is investigative evidence.',
    ).withObjection(
      'Un informateur surveillé peut travailler sur deux tableaux. Le soupçon des enquêteurs ne fixe pas l’allégeance finale.',
      'A suspected informant could play both sides. Investigators’ suspicions cannot determine ultimate allegiance.',
    ),
  ],
  'bw-109-1-claim-prevent': [
    undecided(
      [385, 387],
      'Le prince évite le tir de Theta. Une esquive ne démontre pas une immunité absolue.',
      'The prince evades Theta’s shot. Evasion cannot establish absolute immunity.',
    ).withObjection(
      'Une attaque qui couvre toutes les positions accessibles pourrait neutraliser l’avantage de la prévision.',
      'An attack covering all reachable positions could nullify foresight.',
    ),
    undecided(
      [418, 420],
      'Le prince modifie son trajet face à une mort prévue. Une vision mortelle ne prouve ni décès réel ni invulnérabilité.',
      'The prince changes course when foreseeing death. A fatal vision establishes neither actual death nor invulnerability.',
    ).withObjection(
      'Une menace hors du champ initial ou survenant pendant la recharge pourrait toucher le corps réel.',
      'A threat outside the original field or during recharge could hit the actual body.',
    ),
  ],
  'bw-109-1-claim-revive': [
    undecided(
      [385, 387],
      'Le tir perçu par Theta manque le corps réel. Aucune résurrection n’est testée.',
      'The shot Theta perceives misses the real body. No revival is tested.',
    ).withObjection(
      'Une victime apparente qui s’est déplacée n’a pas besoin de renaître.',
      'An apparent victim who moved aside has no need to revive.',
    ),
    undecided(
      [418],
      'Le prince n’est écrasé que dans la vision. Dans la scène réelle, il reste en vie.',
      'The prince is crushed only in the vision. He remains alive throughout the actual scene.',
    ).withObjection(
      'La mise en scène du cercueil explique comment faire croire à un retour à la vie sans décès physique.',
      'The staged coffin could create the impression of revival without physical death.',
    ),
  ],
  'bw-110-1-claim-mother': [
    undecided(
      [229],
      'Le frère recherché par Kalluto n’est pas nommé. Rien ne rattache Feitan à Kikyo.',
      'Kalluto’s sought brother is unnamed. Nothing connects Feitan to Kikyo.',
    ).withObjection(
      'L’âge apparent de Feitan est trop incertain pour reconstituer une maternité antérieure de Kikyo.',
      'Feitan’s apparent age is too uncertain to reconstruct an earlier pregnancy for Kikyo.',
    ),
  ],
  'bw-110-1-claim-date': [
    undecided(
      [229],
      'La photo familiale ne date ni la naissance de Feitan ni les noces.',
      'The family photograph dates neither Feitan’s birth nor the wedding.',
    ).withObjection(
      'Même une demi-fraternité ne fixerait pas la naissance avant les noces.',
      'Even half-sibling status would not date birth before the wedding.',
    ),
  ],
  'bw-110-1-claim-city': [
    undecided(
      [229],
      'La présence de Feitan dans la ville adulte ne révèle pas comment il y est arrivé enfant.',
      'Adult Feitan’s presence in the city cannot establish his childhood arrival.',
    ).withObjection(
      'Une installation plus tardive de Feitan dans la ville expliquerait sa présence sans abandon maternel.',
      'A later move to the city could explain Feitan’s presence without maternal abandonment.',
    ),
  ],
  'bw-111-1-claim-father': [
    undecided(
      [229],
      'Le rapprochement de Kalluto et Feitan pendant le combat ne donne aucun père commun.',
      'Kalluto and Feitan sharing a battle scene identifies no common father.',
    ).withObjection(
      'Une proximité de style avec les Zoldyck peut s’acquérir par entraînement ou imitation.',
      'A style resembling the Zoldycks’ could be acquired through training or imitation.',
    ),
  ],
  'bw-111-1-claim-mother': [
    undecided(
      [229],
      'Aucune autre mère de Feitan n’est identifiée dans le souvenir familial.',
      'No alternative mother for Feitan is identified in the family memory.',
    ).withObjection(
      'Même si Silva était son père, la photo ne permettrait pas d’écarter Kikyo comme mère.',
      'Even if Silva were his father, the photograph could not exclude Kikyo as mother.',
    ),
  ],
  'bw-111-1-claim-first': [
    undecided(
      [229],
      'Le rang dans la Brigade ne classe pas les naissances chez les Zoldyck.',
      'Troupe rank does not order Zoldyck births.',
    ).withObjection(
      'L’ancienneté de Feitan dans la Brigade ne renseigne pas sur son âge relatif à celui d’Illumi.',
      'Feitan’s seniority in the Troupe reveals nothing about age relative to Illumi.',
    ),
  ],
  'bw-111-1-claim-city': [
    undecided(
      [229],
      'Le combat dans la ville ne livre aucun souvenir de séparation avec Silva.',
      'The city battle supplies no memory of separation from Silva.',
    ).withObjection(
      'Feitan pourrait avoir rejoint la ville de son propre chef après avoir quitté sa famille.',
      'Feitan might have moved to the city by choice after leaving his family.',
    ),
  ],
  'bw-112-1-claim-brother': [
    undecided(
      [229],
      'Kalluto pense à son frère pendant le combat de Feitan sans le nommer.',
      'Kalluto thinks of a brother during Feitan’s battle without naming him.',
    ).withObjection(
      'Kalluto peut étudier le niveau de Feitan pour progresser et retrouver un autre frère.',
      'Kalluto could study Feitan’s strength to advance and recover a different brother.',
    ),
  ],
  'bw-112-1-claim-join': [
    supported(
      [229],
      'Kalluto relie sa progression dans la Brigade au retour de son frère. Cela appuie son mobile sans identifier le frère.',
      'Kalluto links rising in the Troupe to bringing a brother back. This supports motive without identifying the brother.',
    ).withObjection(
      'L’objectif exprimé après le recrutement pourrait avoir changé depuis son entrée.',
      'The goal expressed after joining could differ from the original reason for joining.',
    ),
  ],
  'bw-113-1-claim-draft': [
    undecided(
      [229],
      'La scène publiée conserve l’anonymat du frère. Aucun brouillon ne s’en déduit.',
      'The published scene leaves the brother unnamed. No draft can be inferred.',
    ).withObjection(
      'Montrer Feitan pendant cette pensée peut servir à illustrer l’écart de force qui attend Kalluto.',
      'Showing Feitan during that thought could illustrate the power gap Kalluto faces.',
    ),
  ],
  'bw-113-1-claim-rewrite': [
    undecided(
      [229, 321],
      'L’apparition ultérieure d’Alluka ne documente pas une réécriture du rôle initial.',
      'Alluka’s later appearance documents no rewrite of the earlier role.',
    ).withObjection(
      'La révélation tardive d’Alluka serait aussi compatible avec un personnage prévu dès le départ.',
      'Alluka’s late reveal would also fit a character planned from the outset.',
    ),
  ],
  'bw-114-1-claim-infection': [
    undecided(
      [341, 344],
      'Zobae est lié à l’expédition. Le malade n’est pas identifié comme Beyond.',
      'Zobae is linked to the expedition. The patient is not identified as Beyond.',
    ).withObjection(
      'Un autre survivant de l’expédition peut être le malade tandis que Beyond revient indemne.',
      'Another expedition survivor could be the patient while Beyond returns unharmed.',
    ),
  ],
  'bw-114-1-claim-mind': [
    undecided(
      [341, 344],
      'Beyond négocie lucidement. Aucune action du Nen sur une infection personnelle n’est constatée.',
      'Beyond negotiates lucidly. No Nen effect on a personal infection is observed.',
    ).withObjection(
      'Une personnalité intacte s’explique plus simplement si Beyond n’a jamais contracté Zobae.',
      'An intact personality is simpler to explain if Beyond never contracted Zobae.',
    ),
  ],
  'bw-114-1-claim-age': [
    undecided(
      [340, 344],
      'La longue attente de Beyond ne fournit aucune mesure du vieillissement biologique.',
      'Beyond’s long wait gives no measurement of biological aging.',
    ).withObjection(
      'Une longue carrière peut refléter une longévité familiale ou l’entraînement plutôt qu’une maladie.',
      'A long career could reflect family longevity or training rather than illness.',
    ),
  ],
  'bw-115-1-claim-import': [
    undecided(
      [186, 344],
      'La Reine blessée et le retour d’expédition ne sont reliés par aucune chaîne de transport.',
      'No transport history links the wounded Queen to the returning expedition.',
    ).withObjection(
      'Une dérive accidentelle d’une reine blessée expliquerait son arrivée sans transport humain.',
      'A wounded queen drifting accidentally could explain arrival without human transport.',
    ),
  ],
  'bw-115-1-claim-plot': [
    undecided(
      [186, 346],
      'Les liens politiques ultérieurs ne documentent aucun accord avant l’arrivée de la Reine.',
      'Later political ties document no agreement before the Queen’s arrival.',
    ).withObjection(
      'Une alliance opportuniste après la crise produirait des liens semblables entre les deux hommes.',
      'An opportunistic alliance after the crisis could produce similar ties between them.',
    ),
  ],
  'bw-115-1-claim-isaac': [
    undecided(
      [341],
      'La mort d’Isaac débloque le voyage. Le bénéfice ne démontre pas un ciblage préalable.',
      'Isaac’s death unlocks travel. Benefit does not establish prior targeting.',
    ).withObjection(
      'Beyond peut profiter de la fin de l’interdit sans avoir provoqué le combat de son père.',
      'Beyond can benefit from the ban ending without engineering his father’s fight.',
    ),
  ],
  'bw-116-1-claim-plan': [
    undecided(
      [340],
      'Nasubi et Beyond annoncent ensemble le voyage. Leur coopération lors de la révolution reste inconnue.',
      'Nasubi and Beyond announce travel together. Cooperation during the revolution remains unknown.',
    ).withObjection(
      'Le rapprochement des deux dirigeants peut avoir suivi la réforme, une fois le voyage politiquement possible.',
      'The two leaders could have joined forces after reform made travel politically possible.',
    ),
  ],
  'bw-116-1-claim-treaties': [
    undecided(
      [340, 342],
      'Kakin invoque son changement politique. Le compromis avec les V5 ne tranche pas seul la validité juridique de l’argument.',
      'Kakin invokes political change. The V5 compromise alone cannot settle the legal argument.',
    ).withObjection(
      'Une nouvelle appellation peut faciliter une renégociation sans annuler les engagements du pays.',
      'A new name may ease renegotiation without canceling the country’s commitments.',
    ),
  ],
  'bw-117-1-claim-aid': [
    undecided(
      [340, 349],
      'L’alliance actuelle et le rite des princes ne reconstituent pas la victoire passée de Nasubi.',
      'The current alliance and princes’ rite cannot reconstruct Nasubi’s earlier victory.',
    ).withObjection(
      'Un roi déjà installé pouvait librement recruter Beyond pour ses compétences d’explorateur.',
      'An established king could recruit Beyond for his exploration skills.',
    ),
  ],
  'bw-117-1-claim-promise': [
    undecided(
      [340],
      'La réforme est rapportée sans promesse préalable attestée envers Beyond.',
      'The reform is reported without an attested prior promise to Beyond.',
    ).withObjection(
      'Les intérêts propres de Kakin suffisent à motiver une réforme favorable à son expansion.',
      'Kakin’s own interests could motivate reforms favoring expansion.',
    ),
  ],
  'bw-118-1-claim-challenge': [
    undecided(
      [341],
      'Isaac évoque les pertes pour expliquer l’interdit sans présenter celui-ci comme un défi.',
      'Isaac cites casualties to explain the ban without calling it a challenge.',
    ).withObjection(
      'Les pertes de l’expédition fournissent à Isaac un motif de sécurité indépendant de tout défi.',
      'Expedition casualties give Isaac a safety motive independent of any challenge.',
    ),
  ],
  'bw-118-1-claim-search': [
    undecided(
      [341],
      'L’interdit lie le voyage à la vie du père sans montrer Beyond recrutant un adversaire.',
      'The ban links travel to the father’s life without showing Beyond recruiting an opponent.',
    ).withObjection(
      'Attendre la mort naturelle du père aurait évité à Beyond de risquer un affrontement incontrôlable.',
      'Waiting for natural death would spare Beyond the risk of an uncontrollable fight.',
    ),
  ],
  'bw-119-1-claim-nomination': [
    undecided(
      [319, 331],
      'Isaac a choisi un adjoint qui lui résiste. Aucune recommandation de Beyond n’est documentée.',
      'Isaac chose a deputy who challenges him. No recommendation from Beyond is documented.',
    ).withObjection(
      'Le goût d’Isaac pour la contradiction suffit à expliquer un choix personnel de Pariston.',
      'Isaac’s taste for opposition could explain his personal choice of Pariston.',
    ),
  ],
  'bw-119-1-claim-delay': [
    undecided(
      [331, 346],
      'La rivalité politique et les alliances ultérieures ne révèlent pas de calendrier convenu.',
      'Political rivalry and later alliances reveal no agreed timetable.',
    ).withObjection(
      'Pariston pouvait rechercher le plaisir de l’affrontement politique pour lui-même.',
      'Pariston might enjoy the political contest for its own sake.',
    ),
  ],
  'bw-120-1-claim-venue': [
    undecided(
      [340, 349],
      'Le roi confie le voyage à Beyond. L’origine du choix du navire pour le rite reste ouverte.',
      'The king entrusts travel to Beyond. Who chose the ship for the rite remains open.',
    ).withObjection(
      'Pour Nasubi, confiner les princes en mer présente déjà un avantage de surveillance.',
      'For Nasubi, confining princes at sea already offers a surveillance advantage.',
    ),
  ],
  'bw-120-1-claim-escape': [
    undecided(
      [349],
      'Beyond prévoit sa libération sans détailler une diversion liée aux princes.',
      'Beyond anticipates freedom without specifying a diversion involving the princes.',
    ).withObjection(
      'Compter sur une libération décidée par les Zodiaques cadre mal avec la nécessité de s’évader seul.',
      'Expecting release by the Zodiacs weakens the need for an independent escape.',
    ),
    undecided(
      [412, 413],
      'La visite surveillée précède la loi martiale. Aucune fuite synchronisée n’est établie.',
      'The guarded visit precedes martial law. No synchronized escape is established.',
    ).withObjection(
      'Une loi martiale peut renforcer les contrôles autour du détenu au lieu de dégarnir sa garde.',
      'Martial law could tighten security around the prisoner instead of drawing guards away.',
    ),
  ],
}
