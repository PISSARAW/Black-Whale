import { supported, undecided, type ReadingIndex } from './model'

export const bw106To120: ReadingIndex = {
  'bw-106-1-claim-water': [
    undecided(
      [406],
      'Les Hei-Ly contrôlent le traitement des déchets. L’accès à l’eau potable reste à démontrer.',
      'The Heil-Ly control waste processing. Access to drinking water remains unverified.',
    ),
  ],
  'bw-106-1-claim-effect': [
    undecided(
      [406, 408],
      'Le chaos est compatible avec le projet de Morena. Aucun toxique ni symptôme associé n’est décrit.',
      'Chaos fits Morena’s project. No toxin or related symptom is described.',
    ),
  ],
  'bw-107-1-claim-barrier': [
    undecided(
      [383, 406],
      'La fuite échoue et les trésors encadrent le rite. Aucun objet n’est isolé comme source de la barrière.',
      'Escape fails and regalia govern the rite. No object is isolated as the barrier source.',
    ),
  ],
  'bw-107-1-claim-pact': [
    undecided(
      [344, 406],
      'Les deux quêtes convergent vers le premier étage sans plan de vol partagé.',
      'Both quests lead to Tier 1 without a shared theft plan.',
    ),
  ],
  'bw-107-1-claim-contract': [
    undecided(
      [401],
      'Longhi propose un contrat à Kurapika. Chrollo n’en est pas signataire.',
      'Longhi offers Kurapika a contract. Chrollo is not a signatory.',
    ),
  ],
  'bw-108-1-claim-mizaistom': [
    undecided(
      [349],
      'Mizaistom participe à l’enquête sur l’infiltration. Aucun renseignement livré à l’adversaire n’est identifié.',
      'Mizaistom investigates infiltration. No intelligence he leaked is identified.',
    ),
  ],
  'bw-108-1-claim-saiyu': [
    supported(
      [346, 349],
      'Kurapika et Mizaistom isolent Saiyu comme relais probable de Pariston et préparent son arrestation. Aucun aveu n’est requis pour cet indice.',
      'Kurapika and Mizaistom identify Saiyu as Pariston’s likely insider and plan an arrest. This is investigative evidence.',
    ),
  ],
  'bw-109-1-claim-prevent': [
    undecided(
      [385, 387],
      'Le prince évite le tir de Theta. Une esquive ne démontre pas une immunité absolue.',
      'The prince evades Theta’s shot. Evasion cannot establish absolute immunity.',
    ),
    undecided(
      [418, 420],
      'Le prince modifie son trajet face à une mort prévue. Une vision mortelle ne prouve ni décès réel ni invulnérabilité.',
      'The prince changes course when foreseeing death. A fatal vision establishes neither actual death nor invulnerability.',
    ),
  ],
  'bw-109-1-claim-revive': [
    undecided(
      [385, 387],
      'Le tir perçu par Theta manque le corps réel. Aucune résurrection n’est testée.',
      'The shot Theta perceives misses the real body. No revival is tested.',
    ),
    undecided(
      [418],
      'Le corps écrasé est une prédiction. Le vrai prince ne cesse pas de vivre.',
      'The crushed body is a prediction. The real prince never dies.',
    ),
  ],
  'bw-110-1-claim-mother': [
    undecided(
      [229],
      'Le frère recherché par Kalluto n’est pas nommé. Rien ne rattache Feitan à Kikyo.',
      'Kalluto’s sought brother is unnamed. Nothing connects Feitan to Kikyo.',
    ),
  ],
  'bw-110-1-claim-date': [
    undecided(
      [229],
      'La photo familiale ne date ni la naissance de Feitan ni les noces.',
      'The family photograph dates neither Feitan’s birth nor the wedding.',
    ),
  ],
  'bw-110-1-claim-city': [
    undecided(
      [229],
      'La présence de Feitan dans la ville adulte ne révèle pas comment il y est arrivé enfant.',
      'Adult Feitan’s presence in the city cannot establish his childhood arrival.',
    ),
  ],
  'bw-111-1-claim-father': [
    undecided(
      [229],
      'Le rapprochement de Kalluto et Feitan pendant le combat ne donne aucun père commun.',
      'Kalluto and Feitan sharing a battle scene identifies no common father.',
    ),
  ],
  'bw-111-1-claim-mother': [
    undecided(
      [229],
      'Aucune autre mère de Feitan n’est identifiée dans le souvenir familial.',
      'No alternative mother for Feitan is identified in the family memory.',
    ),
  ],
  'bw-111-1-claim-first': [
    undecided(
      [229],
      'Le rang dans la Brigade ne classe pas les naissances chez les Zoldyck.',
      'Troupe rank does not order Zoldyck births.',
    ),
  ],
  'bw-111-1-claim-city': [
    undecided(
      [229],
      'Le combat dans la ville ne livre aucun souvenir de séparation avec Silva.',
      'The city battle supplies no memory of separation from Silva.',
    ),
  ],
  'bw-112-1-claim-brother': [
    undecided(
      [229],
      'Kalluto pense à son frère pendant le combat de Feitan sans le nommer.',
      'Kalluto thinks of a brother during Feitan’s battle without naming him.',
    ),
  ],
  'bw-112-1-claim-join': [
    supported(
      [229],
      'Kalluto relie sa progression dans la Brigade au retour de son frère. Cela appuie son mobile sans identifier le frère.',
      'Kalluto links rising in the Troupe to bringing a brother back. This supports motive without identifying the brother.',
    ),
  ],
  'bw-113-1-claim-draft': [
    undecided(
      [229],
      'La scène publiée conserve l’anonymat du frère. Aucun brouillon ne s’en déduit.',
      'The published scene leaves the brother unnamed. No draft can be inferred.',
    ),
  ],
  'bw-113-1-claim-rewrite': [
    undecided(
      [229, 321],
      'L’apparition ultérieure d’Alluka ne documente pas une réécriture du rôle initial.',
      'Alluka’s later appearance documents no rewrite of the earlier role.',
    ),
  ],
  'bw-114-1-claim-infection': [
    undecided(
      [341, 344],
      'Zobae est lié à l’expédition. Le malade n’est pas identifié comme Beyond.',
      'Zobae is linked to the expedition. The patient is not identified as Beyond.',
    ),
  ],
  'bw-114-1-claim-mind': [
    undecided(
      [341, 344],
      'Beyond négocie lucidement. Aucune action du Nen sur une infection personnelle n’est constatée.',
      'Beyond negotiates lucidly. No Nen effect on a personal infection is observed.',
    ),
  ],
  'bw-114-1-claim-age': [
    undecided(
      [340, 344],
      'La longue attente de Beyond ne fournit aucune mesure du vieillissement biologique.',
      'Beyond’s long wait gives no measurement of biological aging.',
    ),
  ],
  'bw-115-1-claim-import': [
    undecided(
      [186, 344],
      'La Reine blessée et le retour d’expédition ne sont reliés par aucune chaîne de transport.',
      'No transport history links the wounded Queen to the returning expedition.',
    ),
  ],
  'bw-115-1-claim-plot': [
    undecided(
      [186, 346],
      'Les liens politiques ultérieurs ne documentent aucun accord avant l’arrivée de la Reine.',
      'Later political ties document no agreement before the Queen’s arrival.',
    ),
  ],
  'bw-115-1-claim-isaac': [
    undecided(
      [341],
      'La mort d’Isaac débloque le voyage. Le bénéfice ne démontre pas un ciblage préalable.',
      'Isaac’s death unlocks travel. Benefit does not establish prior targeting.',
    ),
  ],
  'bw-116-1-claim-plan': [
    undecided(
      [340],
      'Nasubi et Beyond annoncent ensemble le voyage. Leur coopération lors de la révolution reste inconnue.',
      'Nasubi and Beyond announce travel together. Cooperation during the revolution remains unknown.',
    ),
  ],
  'bw-116-1-claim-treaties': [
    undecided(
      [340, 342],
      'Kakin invoque son changement politique. Le compromis avec les V5 ne tranche pas seul la validité juridique de l’argument.',
      'Kakin invokes political change. The V5 compromise alone cannot settle the legal argument.',
    ),
  ],
  'bw-117-1-claim-aid': [
    undecided(
      [340, 349],
      'L’alliance actuelle et le rite des princes ne reconstituent pas la victoire passée de Nasubi.',
      'The current alliance and princes’ rite cannot reconstruct Nasubi’s earlier victory.',
    ),
  ],
  'bw-117-1-claim-promise': [
    undecided(
      [340],
      'La réforme est rapportée sans promesse préalable attestée envers Beyond.',
      'The reform is reported without an attested prior promise to Beyond.',
    ),
  ],
  'bw-118-1-claim-challenge': [
    undecided(
      [341],
      'Isaac évoque les pertes pour expliquer l’interdit sans présenter celui-ci comme un défi.',
      'Isaac cites casualties to explain the ban without calling it a challenge.',
    ),
  ],
  'bw-118-1-claim-search': [
    undecided(
      [341],
      'L’interdit lie le voyage à la vie du père sans montrer Beyond recrutant un adversaire.',
      'The ban links travel to the father’s life without showing Beyond recruiting an opponent.',
    ),
  ],
  'bw-119-1-claim-nomination': [
    undecided(
      [319, 331],
      'Isaac a choisi un adjoint qui lui résiste. Aucune recommandation de Beyond n’est documentée.',
      'Isaac chose a deputy who challenges him. No recommendation from Beyond is documented.',
    ),
  ],
  'bw-119-1-claim-delay': [
    undecided(
      [331, 346],
      'La rivalité politique et les alliances ultérieures ne révèlent pas de calendrier convenu.',
      'Political rivalry and later alliances reveal no agreed timetable.',
    ),
  ],
  'bw-120-1-claim-venue': [
    undecided(
      [340, 349],
      'Le roi confie le voyage à Beyond. L’origine du choix du navire pour le rite reste ouverte.',
      'The king entrusts travel to Beyond. Who chose the ship for the rite remains open.',
    ),
  ],
  'bw-120-1-claim-escape': [
    undecided(
      [349],
      'Beyond prévoit sa libération sans détailler une diversion liée aux princes.',
      'Beyond anticipates freedom without specifying a diversion involving the princes.',
    ),
    undecided(
      [412, 413],
      'La visite surveillée précède la loi martiale. Aucune fuite synchronisée n’est établie.',
      'The guarded visit precedes martial law. No synchronized escape is established.',
    ),
  ],
}
