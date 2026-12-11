import type { Creature } from './creatureProfiles'
import {
  ref,
  officialEpisode,
  chapter,
  cards,
  dodgeball,
  cue,
  actionCue,
} from './creatureReferences'

export const summonedCreatureRecords: Creature[] = [
  {
    id: 'angel',
    name: 'Archange',
    category: 'carte',
    habitat: 'Manifestation du Souffle de l’Archange',
    card: '017',
    personality: 'Calme, direct et entièrement attentif à la personne à soigner.',
    canon:
      'Chaque carte permet à l’Archange d’apparaître une fois pour rendre la santé à une personne. La carte est utilisée après le combat contre Genthru.',
    references: [chapter(182), ref('OAV 91', 'Episode_91_(1999)'), officialEpisode(74), ...cards],
    cues: [
      actionCue(
        'healing-breath',
        'Désigner une personne blessée',
        'Le souffle de l’Archange soigne ses blessures et disparaît.',
        'heal',
        'Respirez doucement. Votre souffle reprend.',
      ),
    ],
  },
  {
    id: 'galgaida',
    name: 'Galgaida',
    category: 'carte',
    habitat: 'Spécialité servie à Antokiba',
    card: '1217',
    personality: 'Poisson discret dans l’eau, avec un air obstiné.',
    canon:
      'L’une des spécialités culinaires de l’île. Sa carte est le prix du défi d’Antokiba. Ses œufs sont réputés prolonger la vie.',
    references: [ref('Récompense d’Antokiba · Ch. 129, OAV 74, ép. 61', 'Cat_Diner_NPC'), ...cards],
    cues: [
      cue('Observer le poisson', 'Aperçu interprété du Galgaida en train de nager.', 'swim'),
      cue('Terminer le défi du restaurant', 'Le cuisinier remet la carte Galgaida.', 'still'),
    ],
  },
  {
    id: 'genie',
    name: 'Génie capricieux',
    category: 'carte',
    habitat: 'Manifestation de la carte 015',
    card: '015',
    personality: 'Volontiers théâtral. Les listes redondantes l’ennuient.',
    canon:
      'Le génie choisit et réalise trois des mille vœux distincts qui lui sont proposés. Les variantes d’un même montant ne comptent pas.',
    references: cards,
    cues: [
      cue(
        'Présenter des variantes du même vœu',
        'Les variantes ne comptent pas comme des vœux distincts.',
        'gesture',
      ),
      cue(
        'Proposer mille vœux distincts',
        'Le génie en choisit trois de son propre chef.',
        'gesture',
        'Mille vœux, enfin. Voyons lesquels me plaisent.',
      ),
    ],
  },
  {
    id: 'fairyKing',
    name: 'Roi des fées',
    category: 'carte',
    habitat: 'Manifestation de la carte 016',
    card: '016',
    personality: 'Pédagogue posé, particulièrement attentif aux hésitations.',
    canon:
      'Le roi des fées donne des conseils précis sur les lacunes du bénéficiaire et peut intervenir spontanément.',
    references: cards,
    cues: [
      cue(
        'Accueillir son intervention',
        'Le roi des fées indique un point précis à travailler.',
        'hover',
        'Reprends ce geste lentement. Tu verras où ton mouvement se brise.',
      ),
    ],
  },
  {
    id: 'imp',
    name: 'Diablotin',
    category: 'carte',
    habitat: 'Manifestation de la carte 018',
    card: '018',
    personality: 'Moqueur et très conscient de l’effet qu’il produit.',
    canon:
      'Le clin d’œil du diablotin provoque une euphorie extrême. L’effet est décrit comme susceptible de créer une dépendance.',
    references: cards,
    cues: [
      actionCue(
        'wink',
        'Croiser son regard',
        'Le diablotin fait un clin d’œil qui déclenche l’euphorie.',
        'gesture',
      ),
    ],
  },
  {
    id: 'mermaid',
    name: 'Sirène miniature',
    category: 'carte',
    habitat: 'Bassin domestique adapté',
    card: '049',
    personality: 'Réservée au début, expressive une fois installée dans son bassin.',
    canon: 'Elle tient dans la main et chante volontiers lorsque le milieu de vie lui convient.',
    references: cards,
    cues: [
      cue('Laisser le bassin sans aménagement', 'La sirène reste discrète.', 'swim'),
      cue('Aménager un bassin qui lui convient', 'La sirène se met à chanter.', 'sing'),
    ],
  },
  {
    id: 'dino',
    name: 'Dinosaure miniature',
    category: 'carte',
    habitat: 'Élevage miniature',
    card: '050',
    personality: 'Curieux, il inspecte chaque surface avant d’avancer.',
    canon:
      'Ce dinosaure tient dans la main. Des espèces différentes apparaissent d’une génération à l’autre.',
    references: cards,
    cues: [
      actionCue(
        'generation-shift',
        'Observer une nouvelle génération',
        'Le nouveau dinosaure présente une morphologie différente.',
        'hop',
      ),
    ],
  },
  {
    id: 'dragon',
    name: 'Dragon miniature',
    category: 'carte',
    habitat: 'Élevage miniature',
    card: '051',
    personality: 'Sociable avec qui lui consacre du temps, fier de ses premiers mots.',
    canon:
      'Ce dragon tient dans la main. Il peut apprendre à obéir et à parler lorsqu’on s’occupe de lui avec attention.',
    references: cards,
    cues: [
      cue(
        'Passer du temps avec le dragon',
        'Le dragon se rapproche et répond à une consigne simple.',
        'flap',
      ),
      cue(
        'Lui parler après son apprentissage',
        'Le dragon répond en quelques mots.',
        'gesture',
        'J’ai compris. On recommence ?',
      ),
    ],
  },
  {
    id: 'locust',
    name: 'Criquet à perle',
    category: 'carte',
    habitat: 'Colonies de criquets de Greed Island',
    card: '052',
    personality: 'Nerveux à l’approche et prompt à bondir avec ses congénères.',
    canon:
      'Chaque criquet porte une perle dans l’abdomen. Les pullulations sont décrites comme revenant environ tous les douze ans.',
    references: cards,
    cues: [
      cue('Approcher un criquet', 'Il bondit. Une perle est visible dans son abdomen.', 'hop'),
    ],
  },
  {
    id: 'butterfly',
    name: 'Papillon millénaire',
    category: 'carte',
    habitat: 'Faune rare de Greed Island',
    card: '054',
    personality: 'Léger, imprévisible et presque silencieux.',
    canon:
      'La famille de la personne qui le capture est censée prospérer pendant plusieurs générations.',
    references: cards,
    cues: [
      cue(
        'Observer avant de le capturer',
        'Le papillon bat des ailes. Sa capture est associée à la prospérité familiale.',
        'flap',
      ),
    ],
  },
  {
    id: 'silverDog',
    name: 'Chien d’argent',
    category: 'carte',
    habitat: 'Compagnon rare de Greed Island',
    card: '098',
    personality: 'Doux, attentif et très attaché à son heure de repas.',
    canon:
      'Ce chien possède un pelage argenté. Cinq grammes d’or mélangés à sa nourriture lui font produire environ un kilo d’argent.',
    references: cards,
    cues: [
      cue(
        'Mélanger 5 g d’or à sa ration',
        'Cette ration lui fait produire environ un kilo d’argent.',
        'gesture',
      ),
    ],
  },
  {
    id: 'panda',
    name: 'Panda domestique',
    category: 'carte',
    habitat: 'Maison et jardin',
    card: '099',
    personality: 'Appliqué, méthodique, et de bonne humeur quand on lui confie une tâche.',
    canon:
      'Cet animal menacé sait cuisiner, s’occuper d’une maison et garder les enfants. Selon l’individu, il peut préférer la couture ou le jardinage.',
    references: cards,
    cues: [
      cue('Lui confier la cuisine', 'Le panda s’occupe de préparer le repas.', 'gesture'),
      cue(
        'Observer son passe-temps',
        'Selon l’individu, le panda coud ou s’occupe du jardin.',
        'gesture',
      ),
    ],
  },
  {
    id: 'exorcismBeast',
    name: 'Bête d’exorcisme d’Abengane',
    category: 'nen',
    habitat: 'Forêt de Greed Island',
    personality: 'Vorace envers le Nen et obstinément collée à l’exorciste.',
    canon:
      'Créée lors du rituel d’Abengane, elle avale la bombe de Nen et s’accroche à lui jusqu’à ce qu’il remplisse la condition qui annule la technique.',
    references: [chapter(147), ref('OAV 80', 'Episode_80_(1999)'), officialEpisode(65)],
    cues: [
      actionCue(
        'exorcise',
        'Observer le rituel',
        'La bête surgit et dévore la bombe de Nen.',
        'lunge',
      ),
      cue('Suivre Abengane après l’exorcisme', 'La bête reste agrippée à lui.', 'still'),
    ],
  },
  {
    id: 'whiteGorilla',
    name: 'Gorille blanc de Goreinu',
    category: 'nen',
    habitat: 'Match de balle au prisonnier · Soufrabi',
    personality: 'Vigilant, toujours prêt à servir de point de repli.',
    canon:
      'White Goreinu permet à Goreinu d’échanger sa propre position avec celle du gorille blanc.',
    references: [ref('Techniques de Goreinu', 'Goreinu'), ...dodgeball],
    cues: [
      actionCue(
        'teleport-self',
        'Déclencher l’échange de Goreinu',
        'Goreinu et son gorille blanc échangent leurs positions.',
        'hide',
      ),
    ],
  },
  {
    id: 'blackGorilla',
    name: 'Gorille noir de Goreinu',
    category: 'nen',
    habitat: 'Match de balle au prisonnier · Soufrabi',
    personality: 'Immobile à l’affût, puis soudain impossible à suivre du regard.',
    canon:
      'Black Goreinu permet à Goreinu d’échanger la position d’une autre cible avec celle du gorille noir.',
    references: [ref('Techniques de Goreinu', 'Goreinu'), ...dodgeball],
    cues: [
      actionCue(
        'teleport-target',
        'Désigner une autre cible',
        'La cible et le gorille noir échangent leurs positions.',
        'hide',
      ),
    ],
  },
  {
    id: 'razorDevils',
    name: 'Diables de Razor',
    category: 'nen',
    habitat: 'Match de balle au prisonnier · Soufrabi',
    personality: 'Coordonnés et disciplinés, avec des déplacements de joueurs entraînés.',
    canon:
      'Razor émet des silhouettes numérotées pour le match. Elles jouent en équipe et peuvent fusionner pour gagner en puissance.',
    references: [...dodgeball, chapter(163)],
    cues: [
      actionCue(
        'dodgeball-throw',
        'Lancer la balle dans leur zone',
        'Les diables se placent pour intercepter la balle.',
        'pack',
      ),
      actionCue(
        'fuse-devils',
        'Observer une fusion',
        'Les diables 6 et 7 fusionnent pour former le 13 et retenir la balle.',
        'gesture',
      ),
    ],
  },
  {
    id: 'cookie',
    name: 'Cookie',
    category: 'nen',
    habitat: 'Camp d’entraînement de Biscuit',
    personality: 'Soigneuse et précise, comme une professionnelle habituée aux sportifs épuisés.',
    canon:
      'Biscuit invoque cette masseuse. Ses massages et sa lotion de Nen réduisent la fatigue et accélèrent la récupération.',
    references: [chapter(171), ref('OAV 87', 'Episode_87_(1999)'), officialEpisode(72)],
    cues: [
      actionCue(
        'massage',
        'Demander une séance de récupération',
        'Cookie commence un massage qui allège la fatigue.',
        'heal',
      ),
    ],
  },
]
